const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 5000;

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

app.use(session({
    secret: 'secret_key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, httpOnly: true, maxAge: 1000 * 60 * 60 * 24, sameSite: 'lax' }
}));

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'y_bus_booking' 
});

db.connect((err) => {
    if (err) {
        console.error('❌ Database offline:', err.message);
    }else{
        console.log('✅ Database connected.');
    }
});

// ==========================================
// BACKGROUND AUTOMATION: EXPIRED SCHEDULES
// ==========================================
const checkExpiredSchedules = () => {
    const query = 'UPDATE yk_schedules SET ScheduleStatus = "Inactive" WHERE DepartureTime = NOW() AND ScheduleStatus = "Active"';
    db.query(query);
};
setInterval(checkExpiredSchedules, 60000); // Automatically runs every 60 seconds

// ==========================================
// AUTHENTICATION ENDPOINTS
// ==========================================
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    const query = 'SELECT * FROM yk_users WHERE UserName = ?';
    db.query(query, [username], async (err, results) => {
        if (err || results.length === 0) return res.status(401).json({ message: 'User not found.' });
        const user = results[0];
        const match = await bcrypt.compare(password, user.Password);
        if (!match) return res.status(401).json({ message: 'Invalid credentials.' });

        req.session.user = { id: user.UserID, username: user.UserName, role: user.UserRole };
        res.json({ success: true, message: 'Login successful.', role: user.UserRole });
    });
});

// ==========================================
// USER LOGOUT PORTAL GATEWAY
// ==========================================
app.post('/logout', (req, res) => {
    // Check if a session exists before trying to destroy it
    if (req.session) {
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({ 
                    success: false, 
                    message: 'Error closing session registry.' 
                });
            }
            
            // Clear the browser cookie completely
            res.clearCookie('connect.sid', {
                path: '/',
                httpOnly: true,
                sameSite: 'lax',
                secure: false // Set to true if using production HTTPS
            });

            return res.json({ 
                success: true, 
                message: 'Logged out successfully.' 
            });
        });
    } else {
        res.json({ success: true, message: 'No active session found.' });
    }
});

app.post('/register-customer', async (req, res) => {
    const { username, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const query = 'INSERT INTO yk_users (UserName, Password, UserRole) VALUES (?, ?, "customer")';
    db.query(query, [username, hashedPassword], (err) => {
        if (err) return res.status(500).json({ message: 'Failed to create customer.' });
        res.status(201).json({ message: 'Customer registered successfully.' });
    });
});

app.get('/get-customers', (req, res) => {
    db.query('SELECT UserID, UserName, UserRole FROM yk_users WHERE UserRole = "customer"', (err, results) => {
        res.json(results);
    });
});

app.post('/logout', (req, res) => {
    req.session.destroy(() => { res.clearCookie('connect.sid').json({ message: 'Logged out.' }); });
});

// ==========================================
// BUS MANAGEMENT ENDPOINTS (yk_buses)
// ==========================================
app.get('/buses', (req, res) => {
    db.query('SELECT * FROM yk_buses', (err, results) => res.json(results));
});

app.post('/buses', (req, res) => {
    const { plate, seats, bustype } = req.body;
    db.query('INSERT INTO yk_buses (PlateNumber, TotalSeats, BusType) VALUES (?, ?, ?)', [plate, seats, bustype], () => res.json({ message: 'Bus added.' }));
});

app.put('/buses/:id', (req, res) => {
    const { plate, seats, bustype } = req.body;
    db.query('UPDATE yk_buses SET PlateNumber = ?, TotalSeats = ?, BusType = ? WHERE BusID = ?', [plate, seats, bustype, req.params.id], () => res.json({ message: 'Bus updated.' }));
});

app.delete('/buses/:id', (req, res) => {
    db.query('DELETE FROM yk_buses WHERE BusID = ?', [req.params.id], () => res.json({ message: 'Bus deleted.' }));
});

// ==========================================
// SCHEDULE MANAGEMENT ENDPOINTS (yk_schedules)
// ==========================================
app.get('/schedules', (req, res) => {
    db.query('SELECT * FROM yk_schedules', (err, results) => res.json(results));
});

app.post('/schedules', (req, res) => {
    const { busId, route, departure, destination, depTime, arrTime, price, status } = req.body;
    const query = 'INSERT INTO yk_schedules (BusID, RouteName, DeparturePoint, Destination, DepartureTime, EstimatedArrivalTime, TicketPrice, ScheduleStatus) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    db.query(query, [busId, route, departure, destination, depTime, arrTime, price, status], () => res.json({ message: 'Schedule added.' }));
});

app.put('/schedules/:id', (req, res) => {
    const { busId, route, departure, destination, depTime, arrTime, price, status } = req.body;
    const query = 'UPDATE yk_schedules SET BusID = ?, RouteName = ?, DeparturePoint = ?, Destination = ?, DepartureTime = ?, EstimatedArrivalTime = ?, TicketPrice = ?, ScheduleStatus = ? WHERE ScheduleID = ?';
    db.query(query, [busId, route, departure, destination, depTime, arrTime, price, status, req.params.id], () => res.json({ message: 'Schedule updated.' }));
});

app.delete('/schedules/:id', (req, res) => {
    db.query('DELETE FROM yk_schedules WHERE ScheduleID = ?', [req.params.id], () => res.json({ message: 'Schedule deleted.' }));
});

// ==========================================
// BOOKING MANAGEMENT ENGINE (yk_bookings) WITH SEAT REDUCTION RULES
// ==========================================
app.get('/bookings', (req, res) => {
    db.query('SELECT * FROM yk_bookings', (err, results) => res.json(results));
});

// ==========================================
// BOOKING MANAGEMENT ENGINE WITH SEAT BLOCKING
// ==========================================
app.post('/bookings', (req, res) => {
    const { scheduleId, passengerName, gender, phone, seatNumber, paymentStatus } = req.body;
    const userId = req.session.user ? req.session.user.id : 1; 

    // RULE STEP 1: Check if this specific seat number is already reserved for this trip schedule
    const checkSeatQuery = 'SELECT * FROM yk_bookings WHERE ScheduleID = ? AND SeatNumber = ?';
    
    db.query(checkSeatQuery, [scheduleId, seatNumber], (err, seatCheckResults) => {
        if (err) return res.status(500).json({ message: 'Database query error.' });
        
        // If a matching row is found, stop execution immediately!
        if (seatCheckResults.length > 0) {
            return res.status(400).json({ message: `Seat number ${seatNumber} has already been reserved by another passenger. Please pick a different seat.` });
        }

        // RULE STEP 2: Find the bus mapped to this schedule to check overall seating capacity
        db.query('SELECT BusID FROM yk_schedules WHERE ScheduleID = ?', [scheduleId], (err, schedRes) => {
            if (schedRes.length === 0) return res.status(404).json({ message: 'Schedule not found.' });
            const busId = schedRes[0].BusID;

            db.query('SELECT TotalSeats FROM yk_buses WHERE BusID = ?', [busId], (err, busRes) => {
                const currentSeats = busRes[0].TotalSeats;

                if (currentSeats <= 0) {
                    return res.status(400).json({ message: 'This bus is completely full!' });
                }

                // RULE STEP 3: Write the booking entry since the seat is safe and open
                const bookQuery = 'INSERT INTO yk_bookings (ScheduleID, UserID, PassengerName, PassengerGender, PassengerPhone, SeatNumber, PaymentStatus, BookingDate) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())';
                db.query(bookQuery, [scheduleId, userId, passengerName, gender, phone, seatNumber, paymentStatus], () => {
                    
                    const newSeats = currentSeats - 1;

                    if (newSeats === 0) {
                        // Bus full? Delete the schedule immediately!
                        db.query('DELETE FROM yk_schedules WHERE ScheduleID = ?', [scheduleId], () => {
                            res.json({ message: `Booking successful! Seat ${seatNumber} is yours. This bus is now full; schedule removed.` });
                        });
                    } else {
                        // Reduce seat count by 1
                        db.query('UPDATE yk_buses SET TotalSeats = ? WHERE BusID = ?', [newSeats, busId], () => {
                            res.json({ message: `Booking successful! Seat ${seatNumber} has been reserved.` });
                        });
                    }
                });
            });
        });
    });
});

app.delete('/bookings/:id', (req, res) => {
    db.query('DELETE FROM yk_bookings WHERE BookingID = ?', [req.params.id], () => res.json({ message: 'Booking deleted.' }));
});

// ==========================================
// REPORT SYSTEM GENERATOR DATA VECTORS
// ==========================================
app.get('/report/agent', (req, res) => {
    const query = `
        SELECT s.ScheduleID, s.RouteName, s.DepartureTime, s.TicketPrice, b.PlateNumber,
        (SELECT COUNT(*) FROM yk_bookings WHERE ScheduleID = s.ScheduleID) as TotalBookings
        FROM yk_schedules s
        JOIN yk_buses b ON s.BusID = b.BusID`;
    db.query(query, (err, results) => res.json(results));
});

app.get('/report/customer', (req, res) => {
    // We remove the UserID check entirely so it pulls every row in the table
    const query = `
        SELECT bk.BookingID, bk.PassengerName, bk.SeatNumber, bk.PaymentStatus, sch.RouteName, sch.DepartureTime, sch.TicketPrice
        FROM yk_bookings bk
        JOIN yk_schedules sch ON bk.ScheduleID = sch.ScheduleID`;
        
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ message: 'Error generating report.' });
        res.json(results);
    });
});

app.listen(PORT, () => {console.log(`Active server execution node on port ${PORT}`)});
