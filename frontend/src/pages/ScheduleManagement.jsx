import React, { useState, useEffect } from 'react';
import api from '../api/config';
import { AgentNavbar } from '../components/Navbar';

const ScheduleManagement = () => {
  const [schedules, setSchedules] = useState([]);
  const [buses, setBuses] = useState([]); // Added state to hold our fleet list
  const [form, setForm] = useState({ busId: '', route: '', departure: '', destination: '', depTime: '', arrTime: '', price: '', status: 'Active' });
  const [editingId, setEditingId] = useState(null);

  const fetchData = async () => { 
    const resSched = await api.get('/schedules'); 
    setSchedules(resSched.data);
    const resBuses = await api.get('/buses'); 
    setBuses(resBuses.data); // Fetch buses so we can map them in the form
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/schedules/${editingId}`, form);
      setEditingId(null);
    } else {
      await api.post('/schedules', form);
    }
    setForm({ busId: '', route: '', departure: '', destination: '', depTime: '', arrTime: '', price: '', status: 'Active' });
    fetchData();
  };

  return (
    <div className="min-h-screen bg-green-50">
      <AgentNavbar />
      <div className="p-6 flex flex-col xl:flex-row gap-6 font-sans">
        
        {/* Form Container */}
        <div className="bg-white p-6 rounded-xl shadow-md w-full xl:w-96 border border-green-200">
          <h3 className="text-xl font-bold text-green-700 mb-4">{editingId ? 'Edit Schedule' : 'Create Schedule'}</h3>
          <form onSubmit={handleSubmit} className="flex flex-col text-sm">
            
            {/* NEW: Dropdown selector mapping our buses dynamically */}
            <label className="font-semibold mb-1">Select Bus Assignment:</label>
            <select 
              value={form.busId} 
              onChange={(e) => setForm({...form, busId: e.target.value})} 
              className="border border-green-300 p-2 rounded mb-4 bg-white outline-none" 
              required
            >
              <option value="">-- Choose Bus (Plate Number) --</option>
              {buses.map((bus) => (
                <option key={bus.BusID} value={bus.BusID}>
                  {bus.PlateNumber} ({bus.BusType})
                </option>
              ))}
            </select>

            <label className="font-semibold mb-0.5">Route Name:</label>
            <input type="text" placeholder="Kigali - Musanze" value={form.route} onChange={(e) => setForm({...form, route: e.target.value})} className="border border-green-300 p-1.5 rounded mb-3 " required />

            <label className="font-semibold mb-0.5">Departure Point:</label>
            <input type="text" value={form.departure} onChange={(e) => setForm({...form, departure: e.target.value})} className="border border-green-300 p-1.5 rounded mb-3 outline-none" required />

            <label className="font-semibold mb-0.5">Destination Terminus:</label>
            <input type="text" value={form.destination} onChange={(e) => setForm({...form, destination: e.target.value})} className="border border-green-300 p-1.5 rounded mb-3 outline-none" required />

            <label className="font-semibold mb-0.5">Departure Time:</label>
            <input type="datetime-local" value={form.depTime} onChange={(e) => setForm({...form, depTime: e.target.value})} className="border border-green-300 p-1.5 rounded mb-3 outline-none" required />

            <label className="font-semibold mb-0.5">Arrival Time:</label>
            <input type="datetime-local" value={form.arrTime} onChange={(e) => setForm({...form, arrTime: e.target.value})} className="border border-green-300 p-1.5 rounded mb-3 outline-none" required />

            <label className="font-semibold mb-0.5">Ticket Price:</label>
            <input type="number" value={form.price} onChange={(e) => setForm({...form, price: e.target.value})} className="border border-green-300 p-1.5 rounded mb-3 outline-none" required />

            <label className="font-semibold mb-0.5">Status:</label>
            <select value={form.status} onChange={(e) => setForm({...form, status: e.target.value})} className="border border-green-300 p-1.5 rounded mb-4 outline-none">
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <button type="submit" className="bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700">{editingId ? 'Update' : 'Post Schedule'}</button>
          </form>
        </div>

        {/* Display Table */}
        <div className="bg-white p-6 rounded-xl shadow-md flex-1 overflow-x-auto border border-green-200">
          <h3 className="text-xl font-bold text-green-700 mb-4">Master Route Schedules</h3>
          <table className="w-full border-collapse border border-green-200 text-left text-xs">
            <thead>
              <tr className="bg-green-100 text-green-800">
                <th className="border border-green-200 p-2">Route</th>
                <th className="border border-green-200 p-2">From / To</th>
                <th className="border border-green-200 p-2">Departure</th>
                <th className="border border-green-200 p-2">Price</th>
                <th className="border border-green-200 p-2">Status</th>
                <th className="border border-green-200 p-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((sc) => (
                <tr key={sc.ScheduleID} className="hover:bg-green-50 text-gray-700">
                  <td className="border border-green-200 p-2 font-bold">{sc.RouteName}</td>
                  <td className="border border-green-200 p-2">{sc.DeparturePoint} → {sc.Destination}</td>
                  <td className="border border-green-200 p-2">{sc.DepartureTime}</td>
                  <td className="border border-green-200 p-2">{sc.TicketPrice}</td>
                  <td className={`border border-green-200 p-2 font-bold ${sc.ScheduleStatus === 'Active' ? 'text-green-600' : 'text-red-500'}`}>{sc.ScheduleStatus}</td>
                  <td className="border border-green-200 p-2 flex gap-1 justify-center">
                    <button onClick={() => { setEditingId(sc.ScheduleID); setForm({ busId: sc.BusID, route: sc.RouteName, departure: sc.DeparturePoint, destination: sc.Destination, depTime: sc.DepartureTime, arrTime: sc.EstimatedArrivalTime, price: sc.TicketPrice, status: sc.ScheduleStatus }); }} className="bg-amber-500 text-white px-2 py-0.5 rounded font-bold hover:bg-amber-600">Edit</button>
                    <button onClick={async () => { await api.delete(`/schedules/${sc.ScheduleID}`); fetchData(); }} className="bg-red-500 text-white px-2 py-0.5 rounded font-bold hover:bg-red-600">Delete</button>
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

export default ScheduleManagement;