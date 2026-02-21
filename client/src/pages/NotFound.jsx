import React from 'react';

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
    <div className="text-7xl font-bold text-blue-500 mb-4">404</div>
    <h1 className="text-2xl font-bold mb-2">Page Not Found</h1>
    <p className="text-gray-500 mb-6">Sorry, the page you are looking for does not exist.</p>
    <a href="/" className="bg-blue-500 text-white px-6 py-2 rounded-lg">Go to Dashboard</a>
  </div>
);

export default NotFound;
