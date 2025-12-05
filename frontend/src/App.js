import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardPage from './pages/Dashboard';
import OrdersPage from './pages/Orders';
import ProductsPage from './pages/Products';
import CustomersPage from './pages/Customers';
import LoginPage from './pages/Login';
import Layout from './components/Layout';
import { formatISO, subDays } from 'date-fns';

function App() {
  const [theme, setTheme] = useState('stark');
  const [range, setRange] = useState({ start: formatISO(subDays(new Date(), 30), { representation: 'date' }), end: formatISO(new Date(), { representation: 'date' }) });
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Initialize tenantId state once at the top level
  const [tenantId, setTenantId] = useState(() => {
    const url = new URL(window.location.href);
    const fromQuery = url.searchParams.get('tenantId');
    const fromEnv = process.env.REACT_APP_TENANT_ID;
    const fromStorage = localStorage.getItem('tenantId');
    const tid = fromQuery || fromEnv || fromStorage || '1';
    localStorage.setItem('tenantId', tid);
    return tid;
  });

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  // Listen for storage changes (e.g. login)
  useEffect(() => {
      const handleStorage = () => {
          const tid = localStorage.getItem('tenantId');
          if(tid && tid !== tenantId) setTenantId(tid);
      }
      window.addEventListener('storage', handleStorage);
      return () => window.removeEventListener('storage', handleStorage);
  }, [tenantId]);

  const onApplyRange = () => {
      setRefreshTrigger(t => t + 1);
  };

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={
          <Layout theme={theme} setTheme={setTheme} range={range} setRange={setRange} onApplyRange={onApplyRange}>
            <DashboardPage tenantId={tenantId} range={range} refreshTrigger={refreshTrigger} />
          </Layout>
      } />
      <Route path="/orders" element={
          <Layout theme={theme} setTheme={setTheme}>
            <OrdersPage tenantId={tenantId} />
          </Layout>
      } />
      <Route path="/products" element={
          <Layout theme={theme} setTheme={setTheme}>
            <ProductsPage tenantId={tenantId} />
          </Layout>
      } />
      <Route path="/customers" element={
          <Layout theme={theme} setTheme={setTheme}>
            <CustomersPage tenantId={tenantId} />
          </Layout>
      } />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
export default App;
