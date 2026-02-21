import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function ResetPassword() {
  const [resetEmail, setResetEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    const allUsers = [
      ...JSON.parse(localStorage.getItem('demoUsers') || '[]'),
      ...JSON.parse(localStorage.getItem('registeredUsers') || '[]')
    ];

    const userExists = allUsers.find((u) => u.email === resetEmail);
    if (!userExists) {
      toast.error('Email not found in system');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    const registered = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const updatedRegistered = registered.map((u) =>
      u.email === resetEmail ? { ...u, password: password } : u
    );
    localStorage.setItem('registeredUsers', JSON.stringify(updatedRegistered));

    const demo = JSON.parse(localStorage.getItem('demoUsers') || '[]');
    const updatedDemo = demo.map((u) =>
      u.email === resetEmail ? { ...u, password: password } : u
    );
    localStorage.setItem('demoUsers', JSON.stringify(updatedDemo));
    localStorage.setItem('fleet_users', JSON.stringify([...updatedDemo, ...updatedRegistered]));

    setSuccess(true);
    toast.success('Password updated! Please login.');
    setTimeout(() => navigate('/login'), 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <div className="text-center mb-6">
          <div className="text-3xl mb-2">🚚</div>
          <h1 className="text-2xl font-bold text-blue-700">FleetFlow</h1>
        </div>

        {success ? (
          <div className="text-center py-4">
            <div className="text-5xl text-green-500 mb-3">✅</div>
            <h2 className="text-xl font-bold text-green-700 mb-2">Password Updated</h2>
            <p className="text-sm text-gray-600">Redirecting to login...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-xl font-bold text-gray-800 text-center">Reset Password</h2>
            <div>
              <label className="block text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1">New Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-500 text-white py-2 rounded-lg text-sm font-semibold hover:bg-blue-600 transition"
            >
              Update Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
