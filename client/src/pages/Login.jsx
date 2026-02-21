import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import emailjs from '@emailjs/browser';

emailjs.init('q8zptR-gO4iph1wW2');

export default function Login() {
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('manager');

  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [resetting, setResetting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const existing = localStorage.getItem('demoUsers');
    if (!existing) {
      localStorage.setItem('demoUsers', JSON.stringify([
        { email:'manager@fleet.com', password:'admin123', role:'manager', name:'Fleet Manager' },
        { email:'dispatcher@fleet.com', password:'admin123', role:'dispatcher', name:'Dispatcher' },
        { email:'safety@fleet.com', password:'admin123', role:'safety', name:'Safety Officer' },
        { email:'finance@fleet.com', password:'admin123', role:'financial', name:'Financial Analyst' },
      ]));
    }
  }, []);

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setRole('manager');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email || !password || !role) {
      toast.error('Please fill all fields');
      return;
    }

    setLoading(true);

    const demoUsers = JSON.parse(localStorage.getItem('demoUsers') || '[]');
    const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const allUsers = [...demoUsers, ...registeredUsers];

    const user = allUsers.find(
      (u) => u.email === email && u.password === password && u.role === role
    );

    if (user) {
      localStorage.setItem('token', 'demo-token-123');
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('fleet_users', JSON.stringify(allUsers));
      toast.success('Welcome, ' + user.name + '!');
      navigate('/dashboard');
    } else {
      toast.error('Invalid credentials');
    }

    // TODO: Replace with real API call:
    // const res = await api.post('/auth/login', { email, password, role })
    // localStorage.setItem('token', res.data.token)
    // localStorage.setItem('user', JSON.stringify(res.data.user))
    setLoading(false);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword || !role) {
      toast.error('Please fill all fields');
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }

    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    if (users.find((u) => u.email === email)) {
      toast.error('Email already registered!');
      return;
    }

    users.push({ name, email, password, role });
    localStorage.setItem('registeredUsers', JSON.stringify(users));
    const demoUsers = JSON.parse(localStorage.getItem('demoUsers') || '[]');
    localStorage.setItem('fleet_users', JSON.stringify([...demoUsers, ...users]));
    toast.success('Account created! Please login.');
    setMode('login');
    setPassword('');
    setConfirmPassword('');

    // TODO: Replace with API call
    // POST /api/auth/register
    // { name, email, password, role }
  };

  const handleForgotPassword = async () => {
    if (!resetEmail) {
      toast.error('Enter your email');
      return;
    }
    setResetting(true);
    try {
      await emailjs.send(
        'fleetflow',
        'template_khmtx8r',
        { email: resetEmail,
          link: 'http://localhost:5173/reset' },
        'q8zptR-gO4iph1wW2'
      );
      toast.success('Reset link sent!');
      setMode('login');
    } catch (err) {
      toast.error('Failed. Check console.');
      console.error(err);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-blue-700 text-center">
          {mode === 'login' && 'FleetFlow Login'}
          {mode === 'register' && 'Create Account'}
          {mode === 'forgot' && 'Reset Password'}
        </h2>

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-1">Email</label>
              <input
                type="email"
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1">Password</label>
              <input
                type="password"
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1">Role</label>
              <select
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="manager">Manager</option>
                <option value="dispatcher">Dispatcher</option>
                <option value="safety">Safety Officer</option>
                <option value="financial">Financial Analyst</option>
              </select>
            </div>
            <div className="text-right">
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="text-sm text-blue-600 hover:underline"
              >
                Forgot Password?
              </button>
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-200"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1">Email</label>
              <input
                type="email"
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-200"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1">Password</label>
              <input
                type="password"
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-200"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1">Confirm Password</label>
              <input
                type="password"
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-200"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1">Role</label>
              <select
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-200"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="manager">Manager</option>
                <option value="dispatcher">Dispatcher</option>
                <option value="safety">Safety Officer</option>
                <option value="financial">Financial Analyst</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition"
            >
              Register
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-800">Reset Password</h2>
            <p className="text-sm text-gray-500">Enter your email to receive a reset link</p>
            <input
              type="email"
              placeholder="Enter your email"
              value={resetEmail}
              onChange={e => setResetEmail(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
            <button
              onClick={handleForgotPassword}
              disabled={resetting}
              className="w-full bg-blue-500 text-white py-2 rounded-lg disabled:opacity-50"
            >
              {resetting ? 'Sending...' : 'Send Reset Link'}
            </button>
            <button
              onClick={() => setMode('login')}
              className="w-full text-sm text-gray-500 underline"
            >
              Back to Login
            </button>
          </div>
        )}

        <div className="mt-5 text-center text-sm">
          {mode === 'login' && (
            <button
              type="button"
              onClick={() => {
                setMode('register');
                resetForm();
              }}
              className="text-blue-600 hover:underline"
            >
              Don&apos;t have an account? Register
            </button>
          )}
          {mode === 'register' && (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setPassword('');
                setConfirmPassword('');
              }}
              className="text-blue-600 hover:underline"
            >
              Already have an account? Login
            </button>
          )}
          {mode === 'forgot' && null}
        </div>
      </div>
    </div>
  );
}
