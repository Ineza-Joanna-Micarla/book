import React, { useState, useEffect } from 'react';
import api from '../api/config';
import { AgentNavbar } from '../components/Navbar'; // Added the shared navbar link

const AgentDashboard = () => {
  const [customerData, setCustomerData] = useState({ username: '', password: '' });
  const [userList, setUserList] = useState([]); 

  // Fetch all registered customers from the database
  const fetchCustomers = async () => {
    try {
      const response = await api.get('/get-customers');
      setUserList(response.data);
    } catch (error) {
      console.error('Failed to load user data');
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleInputChange = (e) => {
    setCustomerData({ ...customerData, [e.target.name]: e.target.value });
  };

  const handleRegisterCustomer = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/register-customer', customerData);
      if (response.data.message === 'Customer registered successfully.') {
        alert('Customer Created Successfully!');
        setCustomerData({ username: '', password: '' });
        fetchCustomers(); // Automatically loop and update the table using .map()
      }
    } catch (error) {
      alert('Failed to register customer.');
    }
  };

  return (
    <div className="min-h-screen bg-green-50">
      {/* Universal Top Navigation Header Bar */}
      <AgentNavbar />

      {/* Main Form and Table Split Layout Screen Area */}
      <div className="p-8 flex flex-col lg:flex-row gap-8 items-start font-sans">
        
        {/* LEFT CARD: Registration Form Inputs */}
        <div className="bg-white p-6 rounded-xl shadow-md w-full lg:w-96 border border-green-200">
          <h3 className="text-xl font-bold text-green-700 mb-4">Register New Customer</h3>
          <form onSubmit={handleRegisterCustomer} className="flex flex-col">
            <label className="font-semibold mb-1 text-green-900">Username:</label>
            <input 
              type="text" 
              name="username" 
              value={customerData.username} 
              onChange={handleInputChange} 
              className="border border-green-300 p-2 rounded mb-4 outline-none" 
              required 
            />

            <label className="font-semibold mb-1 text-green-900">Password:</label>
            <input 
              type="password" 
              name="password" 
              value={customerData.password} 
              onChange={handleInputChange} 
              className="border border-green-300 p-2 rounded mb-6 outline-none" 
              required 
            />

            <button type="submit" className="bg-green-600 text-white py-2 px-4 rounded font-bold hover:bg-green-700 transition">
              Add Account
            </button>
          </form>
        </div>

        {/* RIGHT CARD: Live Customer Database Row View using .map() */}
        <div className="bg-white p-6 rounded-xl shadow-md flex-1 w-full border border-green-200">
          <h3 className="text-xl font-bold text-green-700 mb-4">Registered Customers</h3>
          <table className="w-full border-collapse border border-green-200 text-left">
            <thead>
              <tr className="bg-green-100 text-green-800">
                <th className="border border-green-200 p-3">Username</th>
                <th className="border border-green-200 p-3">User Role</th>
              </tr>
            </thead>
            <tbody>
              {userList.map((user, index) => (
                <tr key={index} className="hover:bg-green-50 transition text-emerald-700">
                  <td className="border border-green-200 p-3">{user.UserName}</td>
                  <td className="border border-green-200 p-3 text-green-600 font-semibold">{user.UserRole}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;