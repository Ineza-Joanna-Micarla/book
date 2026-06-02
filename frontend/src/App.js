import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import AgentDashboard from './pages/AgentDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import BusManagement from './pages/BusManagement';
import ScheduleManagement from './pages/ScheduleManagement';
import AgentReport from './pages/AgentReport';
import CustomerReport from './pages/CustomerReport';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/agent" element={<AgentDashboard />} />
        <Route path="/customer" element={<CustomerDashboard />} />
        <Route path="/manage-buses" element={<BusManagement />} />
        <Route path="/manage-schedules" element={<ScheduleManagement />} />
        <Route path="/agent-report" element={<AgentReport />} />
        <Route path="/customer-report" element={<CustomerReport />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}