import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/config';

const Login = () => {
  const [data, setData] = useState({ username: '', password: '' });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });  
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/login', data);
      
      if (response.data.message === 'Login successful.') {
        alert(`Logged in as ${response.data.role}`);
        if (response.data.role === 'agent') navigate('/agent');
        else navigate('/customer');
      } else {
        alert(response.data.message || 'Invalid credentials');
      }
    } catch (error) {
      alert('Failed');
    }
  };

  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow-md w-96 border border-green-200">
        <h1 className="text-3xl font-bold text-center text-green-700 mb-6">Sign In</h1>
        
        <form onSubmit={handleSubmit} className="flex flex-col">
          <label className="font-semibold mb-1 text-green-900">Username:</label>
          <input type="text" name="username" placeholder="Username..." onChange={handleChange} className="border border-green-300 p-2 rounded mb-4 outline-none" required />

          <label className="font-semibold mb-1 text-green-900">Password:</label>
          <input type="password" name="password" placeholder="Password..." onChange={handleChange} className="border border-green-300 p-2 rounded mb-6 outline-none" required />

          <button type="submit" className="bg-green-600 text-white py-2 px-4 rounded font-bold hover:bg-green-700 transition">Log In</button>
        </form>
      </div>
    </div>
  );
};

export default Login;