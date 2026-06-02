import React, { useState, useEffect } from 'react';
import api from '../api/config';
import { CustomerNavbar } from '../components/Navbar';

const CustomerReport = () => {
  const [tickets, setTickets] = useState([]);
  useEffect(() => {
    api.get('/report/customer').then(res => setTickets(res.data));
  }, []);

  return (
    <div className="min-h-screen bg-green-50">
      <CustomerNavbar />
      <div className="p-8 font-sans">
        <div className="bg-white p-6 rounded-xl shadow-md border border-emerald-200">
          <h2 className="text-2xl font-bold text-emerald-800 mb-6">My Personal Boarding Manifest</h2>
            </div>
            <button onClick={() => window.print()} className="bg-green-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-green-700 print:hidden shadow">Print Report</button>
          </div>
          <table className="w-full border-collapse border border-emerald-200 text-left">
            <thead>
              <tr className="bg-emerald-100 text-emerald-800">
                <th className="border border-emerald-200 p-3">Passenger Name</th>
                <th className="border border-emerald-200 p-3">Route Destination</th>
                <th className="border border-emerald-200 p-3">Departure Time</th>
                <th className="border border-emerald-200 p-3">Assigned Seat</th>
                <th className="border border-emerald-200 p-3">Payment Status</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.BookingID} className="hover:bg-emerald-50 text-gray-700">
                      <td className="border border-emerald-200 p-3 font-semibold">{t.PassengerName}</td>
                  <td className="border border-emerald-200 p-3">{t.RouteName}</td>
                  <td className="border border-emerald-200 p-3 text-sm">{t.DepartureTime}</td>
                  <td className="border border-emerald-200 p-3 font-bold">Seat {t.SeatNumber}</td>
                  <td className="border border-emerald-200 p-3"><span className="bg-emerald-200 text-emerald-800 font-bold px-2 py-1 rounded text-xs">{t.PaymentStatus}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
  );
};

export default CustomerReport;