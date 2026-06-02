import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/config';

export function AgentNavbar() {
  const navigate = useNavigate();
  const logout = async () => { 
    await api.post('/logout'); navigate('/login'); 
  };
  return (
    <nav className="bg-green-600 p-4 text-white flex justify-between items-center shadow-md font-sans mb-6">
      <span className="font-bold text-xl">Agent</span>
      <div className="flex gap-6 items-center">
        <Link to="/agent" className="hover:underline font-medium">Customers</Link>
        <Link to="/manage-buses" className="hover:underline font-medium">Buses</Link>
        <Link to="/manage-schedules" className="hover:underline font-medium">Schedules</Link>
        <Link to="/agent-report" className="hover:underline font-medium">Reports</Link>
        <button onClick={logout} className="bg-red-500 px-3 py-1.5 rounded font-bold hover:bg-red-600 transition">Logout</button>
      </div>
    </nav>
  );
}

export function CustomerNavbar() {
  const navigate = useNavigate();
  const logout = async () => { await api.post('/logout'); navigate('/login'); };
  return (
    <nav className="bg-emerald-600 p-4 text-white flex justify-between items-center shadow-md font-sans mb-6">
      <span className="font-bold text-xl">Passenger</span>
      <div className="flex gap-6 items-center">
        <Link to="/customer" className="hover:underline font-medium">Book Tickets</Link>
        <Link to="/customer-report" className="hover:underline font-medium">Tickets Report</Link>
        <button onClick={logout} className="bg-red-500 px-3 py-1.5 rounded font-bold hover:bg-red-600 transition">Logout</button>
      </div>
    </nav>
  );
}