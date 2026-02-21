import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import NotFound from './pages/NotFound';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import VehicleRegistry from './pages/VehicleRegistry';
import TripDispatcher from './pages/TripDispatcher';
import MaintenanceLogs from './pages/MaintenanceLogs';
import ExpenseFuelLogs from './pages/ExpenseFuelLogs';
import DriverProfiles from './pages/DriverProfiles';
import Analytics from './pages/Analytics';
import Layout from './components/Layout';
import ResetPassword from './pages/ResetPassword';

const allowedRoutes = {
  manager: ['/dashboard', '/vehicles', '/trips', '/maintenance', '/expenses', '/drivers', '/analytics'],
  dispatcher: ['/dashboard', '/vehicles', '/trips'],
  safety: ['/dashboard', '/maintenance', '/drivers'],
  financial: ['/dashboard', '/expenses', '/analytics'],
};

const RoleRoute = ({ children, path }) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  const allowed = allowedRoutes[user.role] || [];
  if (!allowed.includes(path)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/reset" element={<ResetPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route
          path="/dashboard"
          element={
            <RoleRoute path="/dashboard">
              <Layout>
                <Dashboard />
              </Layout>
            </RoleRoute>
          }
        />
        <Route
          path="/vehicles"
          element={
            <RoleRoute path="/vehicles">
              <Layout>
                <VehicleRegistry />
              </Layout>
            </RoleRoute>
          }
        />
        <Route
          path="/drivers"
          element={
            <RoleRoute path="/drivers">
              <Layout>
                <DriverProfiles />
              </Layout>
            </RoleRoute>
          }
        />
        <Route
          path="/trips"
          element={
            <RoleRoute path="/trips">
              <Layout>
                <TripDispatcher />
              </Layout>
            </RoleRoute>
          }
        />
        <Route
          path="/maintenance"
          element={
            <RoleRoute path="/maintenance">
              <Layout>
                <MaintenanceLogs />
              </Layout>
            </RoleRoute>
          }
        />
        <Route
          path="/expenses"
          element={
            <RoleRoute path="/expenses">
              <Layout>
                <ExpenseFuelLogs />
              </Layout>
            </RoleRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <RoleRoute path="/analytics">
              <Layout>
                <Analytics />
              </Layout>
            </RoleRoute>
          }
        />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;
