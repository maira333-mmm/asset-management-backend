import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store } from './app/store';
import App from './App';
import ThemeProvider from './ThemeProvider';
import { applyTheme } from './theme/applyTheme';
import './index.css';

// Apply the saved colours and fonts before the app draws, so there is no flash of the wrong theme.
applyTheme();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <App />
        {/* Animated notifications (see components/ui/notify.jsx); sits just below the top bar */}
        <Toaster position="top-right" reverseOrder={false} gutter={12} containerStyle={{ top: 82, right: 24 }} />
      </ThemeProvider>
    </Provider>
  </React.StrictMode>
);
