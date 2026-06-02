import React, { useState, useEffect } from 'react';
import api from '../api/config';
import { AgentNavbar } from '../components/Navbar';

const AgentReport = () => {
  const [reportData, setReportData] = useState([]);
  useEffect(() => {
    api.get('/report/agent').then(res => setReportData(res.data));
  }, []);

  return (
    <div className="min-h-screen bg-green-50">
      <AgentNavbar />
      <div className="p-8 font-sans">
        <div className="bg-white p-6 rounded-xl shadow-md border border-green-200">
          <h2 className="text-2xl font-bold text-green-800 mb-6">Report</h2>
            </div>
            <button onClick={() => window.print()} className="bg-green-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-green-700 print:hidden shadow">Print Report</button>
          </div>
          <table className="w-full border-collapse border border-green-200 text-left">
            <thead>
              <tr className="bg-green-100 text-green-800">
                <th className="border border-green-200 p-3">Route Name</th>
                <th className="border border-green-200 p-3">Assigned Bus Plate</th>
                <th className="border border-green-200 p-3">Departure Date/Time</th>
                <th className="border border-green-200 p-3">Ticket Base Fare</th>
                <th className="border border-green-200 p-3">Total Sold Tickets</th>
              </tr>
            </thead>
            <tbody>
              {reportData.map((row, index) => (
                <tr key={index} className="hover:bg-green-50 text-gray-700">
                  <td className="border border-green-200 p-3 font-semibold">{row.RouteName}</td>
                  <td className="border border-green-200 p-3">{row.PlateNumber}</td>
                  <td className="border border-green-200 p-3">{row.DepartureTime}</td>
                  <td className="border border-green-200 p-3 text-green-600 font-bold">{row.TicketPrice}</td>
                  <td className="border border-green-200 p-3 font-bold text-center bg-green-50/50">{row.TotalBookings} seats</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
  );
};

export default AgentReport;