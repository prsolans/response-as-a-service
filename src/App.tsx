import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { Layout } from './components/layout/Layout';
import {
  Dashboard,
  Alerts,
  Generator,
  SalesforceAlerts,
  SalesforceSetup,
  Library,
  Analytics,
  Admin,
  Settings,
  KitDetail
} from './pages';
import { SalesforceExternalCallback } from './components/SalesforceExternalCallback';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          {/* Redirect root to dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Main application routes */}
          {/* OAuth callback - outside of Layout */}
          <Route path="/auth/salesforce/callback" element={<SalesforceExternalCallback />} />

          <Route path="/" element={<Layout />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="alerts" element={<Alerts />} />
            <Route path="salesforce-alerts" element={<SalesforceAlerts />} />
            <Route path="salesforce-setup" element={<SalesforceSetup />} />
            <Route path="generator" element={<Generator />} />
            <Route path="library" element={<Library />} />
            <Route path="kit/:id" element={<KitDetail />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="admin" element={<Admin />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
