import React, { useState, useEffect } from 'react';
import api from '../api/config';
import { CustomerNavbar } from '../components/Navbar';

const CustomerDashboard = () => {
  const [schedules, setSchedules] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState({ scheduleId: '', passengerName: '', gender: 'Male', phone: '', seatNumber: '', paymentStatus: 'Paid' });

  const loadPageData = async () => {
    const sRes = await api.get('/schedules'); setSchedules(sRes.data);
    const bRes = await api.get('/bookings'); setBookings(bRes.data);
  };
  useEffect(() => { loadPageData(); }, []);

  const handleBooking = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/bookings', form);
      alert(res.data.message);
      setForm({ scheduleId: '', passengerName: '', gender: 'Male', phone: '', seatNumber: '', paymentStatus: 'Paid' });
      loadPageData(); 
    } catch (err) {
      alert(err.response.data.message || 'Booking process failed.');
    }
  };

  return (
    <div className="min-h-screen bg-green-50">
      <CustomerNavbar />
      <div className="p-8 flex flex-col lg:flex-row gap-8 items-start font-sans">
        
        {/* Booking Form Layout */}
        <div className="bg-white p-6 rounded-xl shadow-md w-full lg:w-96 border border-emerald-200">
          <h3 className="text-xl font-bold text-emerald-700 mb-4">Book Bus Ticket</h3>
          <form onSubmit={handleBooking} className="flex flex-col text-sm">
            <label className="font-semibold mb-1">Select Active Schedule Route:</label>
            <select value={form.scheduleId} onChange={(e) => setForm({...form, scheduleId: e.target.value})} className="border border-emerald-300 p-2 rounded mb-4 bg-white" required>
              <option value="">-- Choose Route --</option>
              {schedules.filter(s => s.ScheduleStatus === 'Active').map(s => (
                <option key={s.ScheduleID} value={s.ScheduleID}>{s.RouteName} ({s.TicketPrice})</option>
              ))}
            </select>

            <label className="font-semibold mb-1">Passenger Full Name:</label>
            <input type="text" value={form.passengerName} onChange={(e) => setForm({...form, passengerName: e.target.value})} className="border border-emerald-300 p-2 rounded mb-4" required />

            <label className="font-semibold mb-1">Gender:</label>
            <select value={form.gender} onChange={(e) => setForm({...form, gender: e.target.value})} className="border border-emerald-300 p-2 rounded mb-4 bg-white">
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>

            <label className="font-semibold mb-1">Phone Number:</label>
            <input type="text" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="border border-emerald-300 p-2 rounded mb-4" required />

            <label className="font-semibold mb-1">Preferred Seat Number:</label>
            <input type="number" value={form.seatNumber} onChange={(e) => setForm({...form, seatNumber: e.target.value})} className="border border-emerald-300 p-2 rounded mb-6" required />

            <button type="submit" className="bg-emerald-600 text-white py-2 rounded font-bold hover:bg-emerald-700">Confirm Booking</button>
          </form>
        </div>

        {/* Existing Bookings Display Table */}
        <div className="bg-white p-6 rounded-xl shadow-md flex-1 w-full border border-emerald-200">
          <h3 className="text-xl font-bold text-emerald-700 mb-4">Passenger Booking</h3>
          <table className="w-full border-collapse border border-emerald-200 text-left text-xs">
            <thead>
              <tr className="bg-emerald-100 text-emerald-800">
                <th className="border border-emerald-200 p-3">Passenger</th>
                <th className="border border-emerald-200 p-3">Seat</th>
                <th className="border border-emerald-200 p-3">Payment</th>
                <th className="border border-emerald-200 p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.BookingID} className="hover:bg-emerald-50 text-gray-700">
                  <td className="border border-emerald-200 p-3 font-semibold">{b.PassengerName} ({b.PassengerGender})</td>
                  <td className="border border-emerald-200 p-3">No. {b.SeatNumber}</td>
                  <td className="border border-emerald-200 p-3 text-emerald-600 font-bold">{b.PaymentStatus}</td>
                  <td className="border border-emerald-200 p-3 text-center">
                    <button onClick={async () => { await api.delete(`/bookings/${b.BookingID}`); loadPageData(); }} className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">Cancel</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

export default CustomerDashboard;