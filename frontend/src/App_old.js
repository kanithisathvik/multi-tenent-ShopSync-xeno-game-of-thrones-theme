import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardPage from './pages/Dashboard';

function App() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage/>} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
export default App;