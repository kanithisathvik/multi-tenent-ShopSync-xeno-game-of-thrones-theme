import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export default function Layout({ children, theme, setTheme, range, setRange, onApplyRange }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = () => {
    localStorage.removeItem('mvp_token');
    localStorage.removeItem('tenantId'); 
    navigate('/login');
  };

  return (
    <div className="container">
      <div className="header">
        <div className="brand">
          <div className="logo">
            {theme === 'stark' ? 'W' : theme === 'targaryen' ? 'D' : 'N'}
          </div>
          <div className="brand-text">
            <h1>
              {theme === 'stark' ? 'Winterfell Outfitters' : theme === 'targaryen' ? 'Dragonstone Imports' : 'Castle Black Supply'}
            </h1>
            <p>
              {theme === 'stark' ? 'The North Remembers' : theme === 'targaryen' ? 'Fire and Blood' : 'Sword in the Darkness'}
            </p>
          </div>
        </div>
        <div className="header-right">
          <nav className="nav-links">
             <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Dashboard</Link>
             <Link to="/orders" className={`nav-link ${location.pathname === '/orders' ? 'active' : ''}`}>Orders</Link>
             <Link to="/products" className={`nav-link ${location.pathname === '/products' ? 'active' : ''}`}>Products</Link>
             <Link to="/customers" className={`nav-link ${location.pathname === '/customers' ? 'active' : ''}`}>Customers</Link>
          </nav>
          <div className="controls">
            <select className="filter" value={theme} onChange={e => setTheme(e.target.value)}>
              <option value="stark">House Stark</option>
              <option value="targaryen">House Targaryen</option>
              <option value="nights-watch">The Night's Watch</option>
            </select>
            {range && setRange && (
                <>
                    <input className="filter" type="date" value={range.start} onChange={e=>setRange(r=>({...r,start:e.target.value}))} />
                    <input className="filter" type="date" value={range.end} onChange={e=>setRange(r=>({...r,end:e.target.value}))} />
                    <button className="btn" onClick={onApplyRange}>Update View</button>
                </>
            )}
            <button className="btn secondary" onClick={handleSignOut}>Sign out</button>
          </div>
        </div>
      </div>
      <div className="content">
        {children}
      </div>
    </div>
  );
}
