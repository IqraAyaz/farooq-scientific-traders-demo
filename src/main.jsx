import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App.jsx';
import { QuoteProvider } from './context/QuoteContext.jsx';
import { startLiveUpdates } from './services/live.js';
import './index.css';

startLiveUpdates();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <QuoteProvider>
          <App />
        </QuoteProvider>
      </MotionConfig>
    </BrowserRouter>
  </React.StrictMode>
);
