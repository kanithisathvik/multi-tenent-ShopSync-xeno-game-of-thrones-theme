import React, { useState } from 'react';
import client from '../api/client';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [tenantId,setTenantId] = useState('');
  const [error,setError] = useState(null);
  const navigate = useNavigate();

  async function onLogin(e) {
    e.preventDefault();
    try {
      const body = tenantId ? { email, password, tenantId } : { email, password };
      const resp = await client.post('/auth/login', body);
      const { token, tenantId: returnedTenantId } = resp.data;
      localStorage.setItem('mvp_token', token);
      if (returnedTenantId) localStorage.setItem('tenantId', returnedTenantId);
      window.dispatchEvent(new Event('storage'));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  }

  return (
    <div className="loginWrap">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">S</div>
          <h2>Sign in</h2>
          <p style={{color:'var(--text-secondary)', fontSize:'0.875rem'}}>Enter your workspace (tenant) and credentials</p>
        </div>
        <form onSubmit={onLogin}>
          <div className="input-group">
            <label>Email</label>
            <input className="input" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@company.com" />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input type="password" className="input" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <div className="input-group">
            <label>Tenant ID (optional)</label>
            <input className="input" value={tenantId} onChange={e=>setTenantId(e.target.value)} placeholder="e.g. 1, 2, or 3" />
          </div>
          
          {error && <div style={{color:'var(--danger)', marginBottom:'1rem', fontSize:'0.875rem'}}>{error}</div>}
          
          <button className="btn" type="submit" style={{width:'100%'}}>Sign in</button>
        </form>
        <div style={{marginTop:'1.5rem', fontSize:'0.75rem', color:'var(--text-secondary)', textAlign:'center'}}>
          For a new tenant use backend /api/auth/register to create tenant and admin user.
        </div>
      </div>
    </div>
  );
}
