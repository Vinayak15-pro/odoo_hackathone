import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import ErrorBoundary from './components/ErrorBoundary';
import { Toaster } from 'react-hot-toast';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { background: '#1e2a3a', color: '#fff', fontWeight: 500 },
            success: { icon: '✅', style: { background: '#1e2a3a', color: '#22c55e' } },
            error: { icon: '⛔', style: { background: '#1e2a3a', color: '#ef4444' } },
          }}
        />
        <App />
      </>
    </ErrorBoundary>
  </React.StrictMode>
);
