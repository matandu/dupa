import React, { useState, useEffect } from 'react';
import { AppProvider } from './context/AppContext';
import { useApp } from './context/AppContext';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import VehicleOperations from './components/VehicleOperations';
import TowTruckOperations from './components/TowTruckOperations';
import ExpenseManagement from './components/ExpenseManagement';
import Reports from './components/Reports';
import Settings from './components/Settings';
import Calculator from './components/Calculator';
import Reminders from './components/Reminders';
import { User } from './types';

function AppContent() {
  const { currentUser, setCurrentUser } = useApp();
  const [currentPage, setCurrentPage] = useState('dashboard');

  const handleLogin = () => {
    // User is automatically set by useAuth hook
  };

  const handleLogout = async () => {
    setCurrentUser(null);
    setCurrentPage('dashboard');
  };

  // If no user is logged in, show login page
  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  const renderPage = () => {
    // Employee restrictions
    if (currentUser.role === 'employee') {
      if (currentPage === 'settings' || currentPage === 'reports') {
        setCurrentPage('dashboard');
        return <Dashboard onNavigate={setCurrentPage} />;
      }
    }

    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentPage} />;
      case 'vehicle-operations':
        return <VehicleOperations onNavigate={setCurrentPage} />;
      case 'tow-truck-operations':
        return <TowTruckOperations onNavigate={setCurrentPage} />;
      case 'expense-management':
        return <ExpenseManagement onNavigate={setCurrentPage} />;
      case 'reports':
        return currentUser.role === 'admin' ? <Reports onNavigate={setCurrentPage} /> : <Dashboard onNavigate={setCurrentPage} />;
      case 'settings':
        return currentUser.role === 'admin' ? <Settings onNavigate={setCurrentPage} /> : <Dashboard onNavigate={setCurrentPage} />;
      case 'calculator':
        return <Calculator onNavigate={setCurrentPage} />;
      case 'reminders':
        return <Reminders onNavigate={setCurrentPage} />;
      default:
        return <Dashboard onNavigate={setCurrentPage} />;
    }
  };

  return (
    <Layout onLogout={handleLogout}>
      {renderPage()}
    </Layout>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;