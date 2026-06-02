import React, { useState, useEffect } from 'react';
import api from '../api/config';
import { AgentNavbar } from '../components/Navbar';

const BusManagement = () => {
  const [buses, setBuses] = useState([]);
  const [form, setForm] = useState({ plate: '', seats: '', bustype: '' });
  const [editingId, setEditingId] = useState(null);

  const fetchBuses = async () => { const res = await api.get('/buses'); setBuses(res.data); };
  useEffect(() => { 
    fetchBuses(); 
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/buses/${editingId}`, form);
      setEditingId(null);
    } else {
      await api.post('/buses', form);
    }
    setForm({ plate: '', seats: '', bustype: '' });
    fetchBuses();
  };

  const handleEdit = (bus) => {
    setEditingId(bus.BusID);
    setForm({ plate: bus.PlateNumber, seats: bus.TotalSeats, bustype: bus.BusType });
  };

  const handleDelete = async (id) => {
    await api.delete(`/buses/${id}`);
    fetchBuses();
  };

  return (
    <div className="min-h-screen bg-green-50">
      <AgentNavbar />
      <div className="p-8 flex flex-col lg:flex-row gap-8 items-start font-sans">
        
        {/* Form */}
        <div className="bg-white p-6 rounded-xl shadow-md w-full lg:w-96 border border-green-200">
          <h3 className="text-xl font-bold text-green-700 mb-4">{editingId ? 'Update Bus' : 'Add New Bus'}</h3>
          <form onSubmit={handleSubmit} className="flex flex-col">
            <label className="font-semibold mb-1">Plate Number:</label>
            <input type="text" value={form.plate} onChange={(e) => setForm({...form, plate: e.target.value})} className="border border-green-300 p-2 rounded mb-4 outline-none" required />

            <label className="font-semibold mb-1">Total Seats:</label>
            <input type="number" value={form.seats} onChange={(e) => setForm({...form, seats: e.target.value})} className="border border-green-300 p-2 rounded mb-4 outline-none" required />

            <label className="font-semibold mb-1">Bus Type:</label>
                <select 
              value={form.bustype} 
              onChange={(e) => setForm({...form, bustype: e.target.value})} 
              className="border border-green-300 p-2 rounded mb-4 bg-white outline-none" 
              required
            >
              <option value="">-- Choose Bus Type --</option>
              <option value="Minibus">Coach Minibus</option>
              <option value="Coaster">Coaster</option> 
              <option value="Double Decker">Double Decker</option>
            </select>
            <button type="submit" className="bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700">{editingId ? 'Save Updates' : 'Add Bus'}</button>
          </form>
        </div>

        {/* Display Table using .map() */}
        <div className="bg-white p-6 rounded-xl shadow-md flex-1 w-full border border-green-200">
          <h3 className="text-xl font-bold text-green-700 mb-4">Bus Fleet Registry</h3>
          <table className="w-full border-collapse border border-green-200 text-left">
            <thead>
              <tr className="bg-green-100 text-green-800">
                <th className="border border-green-200 p-3">Plate Number</th>
                <th className="border border-green-200 p-3">Total Seats</th>
                <th className="border border-green-200 p-3">Bus Type</th>
                <th className="border border-green-200 p-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {buses.map((bus) => (
                <tr key={bus.BusID} className="hover:bg-green-50 text-gray-700">
                  <td className="border border-green-200 p-3">{bus.PlateNumber}</td>
                  <td className="border border-green-200 p-3">{bus.TotalSeats}</td>
                  <td className="border border-green-200 p-3">{bus.BusType}</td>
                  <td className="border border-green-200 p-3 flex gap-2 justify-center">
                    <button onClick={() => handleEdit(bus)} className="bg-amber-500 text-white px-3 py-1 rounded font-bold hover:bg-amber-600 text-sm">Edit</button>
                    <button onClick={() => handleDelete(bus.BusID)} className="bg-red-500 text-white px-3 py-1 rounded font-bold hover:bg-red-600 text-sm">Delete</button>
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

export default BusManagement;