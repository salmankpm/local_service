import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#0d0b08', color: '#f5f0e8', fontFamily: 'DM Sans', fontSize: '14px' },
          success: { iconTheme: { primary: '#c8471a', secondary: '#f5f0e8' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);