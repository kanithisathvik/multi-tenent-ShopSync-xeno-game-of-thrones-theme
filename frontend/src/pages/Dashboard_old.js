import React, { useEffect, useState } from 'react';
import client from '../api/client';
import TrendChart from '../components/TrendChart';
import TrafficChart from '../components/TrafficChart';
import TopCustomersTable from '../components/TopCustomersTable';
import { formatISO, subDays } from 'date-fns';

export default function DashboardPage(){
  const [summary,setSummary] = useState(null);
  const [trend,setTrend] = useState([]);
  const [traffic,setTraffic] = useState([]);
  const [topCustomers,setTopCustomers] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [range,setRange] = useState({ start: formatISO(subDays(new Date(), 30), { representation: 'date' }), end: formatISO(new Date(), { representation: 'date' }) });
  const [loading,setLoading] = useState(false);
  const [theme, setTheme] = useState('stark');

  // Initialize tenantId state once at the top level
  const [tenantId] = useState(() => {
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

  async function fetchAll() {
    setLoading(true);
    try {
      const [s, t, tr, top, recent, prods] = await Promise.all([
        client.get(`/analytics/summary/${tenantId}`),
        client.get(`/analytics/orders-by-date/${tenantId}`, { params: { startDate: range.start, endDate: range.end } }),
        client.get(`/analytics/traffic/${tenantId}`),
        client.get(`/analytics/top-customers/${tenantId}`),
        client.get(`/analytics/recent-orders/${tenantId}`),
        client.get(`/analytics/products/${tenantId}`)
      ]);
      setSummary(s.data);
      setTrend(t.data);
      setTraffic(tr.data);
      setTopCustomers(top.data);
      setRecentOrders(recent.data);
      setProducts(prods.data);
    } catch (err) {
      console.error("Failed to fetch dashboard data", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(()=>{ fetchAll(); }, []); // initial load

  async function onApplyRange() { await fetchAll(); }

  // Simple analysis logic
  const totalStockValue = products.reduce((acc, p) => acc + (parseFloat(p.price) || 0), 0); // Assuming 1 unit stock for demo
  const avgProductPrice = products.length ? (totalStockValue / products.length).toFixed(2) : 0;
  const premiumProducts = products.filter(p => parseFloat(p.price) > 100).length;
  const budgetProducts = products.length - premiumProducts;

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
              {theme === 'stark' ? 'The North Remembers' : theme === 'targaryen' ? 'Fire and Blood' : 'Sword in the Darkness'} • Analytics
            </p>
          </div>
        </div>
        <div className="header-right">
          <div className="controls">
            <select className="filter" value={theme} onChange={e => setTheme(e.target.value)}>
              <option value="stark">House Stark</option>
              <option value="targaryen">House Targaryen</option>
              <option value="nights-watch">The Night's Watch</option>
            </select>
            <input className="filter" type="date" value={range.start} onChange={e=>setRange(r=>({...r,start:e.target.value}))} />
            <input className="filter" type="date" value={range.end} onChange={e=>setRange(r=>({...r,end:e.target.value}))} />
            <button className="btn" onClick={onApplyRange}>Update View</button>
            <button className="btn secondary" onClick={() => { localStorage.removeItem('mvp_token'); window.location.href='/login'; }}>Sign out</button>
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="card kpi">
          <div className="label">Total Revenue</div>
          <div className="value">${summary ? summary.revenue : '--'}</div>
          <div style={{fontSize:12, color:'var(--accent)', marginTop:4}}>+12% vs last moon</div>
        </div>
        <div className="card kpi">
          <div className="label">Total Orders</div>
          <div className="value">{summary ? summary.ordersCount : '--'}</div>
          <div style={{fontSize:12, color:'var(--accent)', marginTop:4}}>+5% vs last moon</div>
        </div>
        <div className="card kpi">
          <div className="label">Avg Order Value</div>
          <div className="value">${summary ? summary.avgOrderValue : '--'}</div>
          <div style={{fontSize:12, color:'var(--secondary)', marginTop:4}}>Stable</div>
        </div>
        <div className="card kpi">
          <div className="label">Conversion Rate</div>
          <div className="value">{summary ? summary.conversionRate : '--'}%</div>
          <div style={{fontSize:12, color:'var(--accent)', marginTop:4}}>Top 10% of stores</div>
        </div>
      </div>

      <div className="grid">
        <div className="card full-width">
          <h3>Revenue & Orders Trend</h3>
          <TrendChart data={trend} />
        </div>

        <div className="card full-width">
          <h3>Online Store Sessions</h3>
          <TrafficChart data={traffic} />
        </div>
        
        <div className="card">
          <h3>Top Customers (The Loyal)</h3>
          <TopCustomersTable rows={topCustomers} />
        </div>

        <div className="card">
          <h3>Recent Orders (The Watch)</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(o => (
                <tr key={o.id}>
                  <td>{o.orderNumber}</td>
                  <td>{o.customer}</td>
                  <td>${o.total}</td>
                  <td>{new Date(o.date).toLocaleDateString()}</td>
                </tr>
              ))}
              {recentOrders.length === 0 && <tr><td colSpan="4">No recent orders</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3>Armory Inventory</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>SKU</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {products.slice(0, 5).map(p => (
                <tr key={p.id}>
                  <td>{p.title}</td>
                  <td>{p.sku || '-'}</td>
                  <td>${p.price}</td>
                </tr>
              ))}
              {products.length === 0 && <tr><td colSpan="3">Empty armory</td></tr>}
            </tbody>
          </table>
          {products.length > 5 && <div style={{textAlign:'center', padding:10, fontSize:12, color:'var(--secondary)'}}>+ {products.length - 5} more items</div>}
        </div>

        <div className="card">
          <h3>Inventory Analysis</h3>
          <div style={{padding: '10px 0'}}>
            <div className="analysis-row">
              <span className="analysis-label">Total Asset Value</span>
              <span className="analysis-value">${totalStockValue.toFixed(2)}</span>
            </div>
            <div className="progress-bar"><div className="progress-fill" style={{width: '100%'}}></div></div>

            <div className="analysis-row">
              <span className="analysis-label">Avg Item Price</span>
              <span className="analysis-value">${avgProductPrice}</span>
            </div>
            
            <div className="analysis-row" style={{marginTop: 20}}>
              <span className="analysis-label">Premium Items ({'>'}$100)</span>
              <span className="analysis-value">{premiumProducts}</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{width: `${(premiumProducts / (products.length || 1)) * 100}%`}}></div>
            </div>

            <div className="analysis-row">
              <span className="analysis-label">Standard Items</span>
              <span className="analysis-value">{budgetProducts}</span>
            </div>
             <div className="progress-bar">
              <div className="progress-fill" style={{width: `${(budgetProducts / (products.length || 1)) * 100}%`, background: 'var(--secondary)'}}></div>
            </div>
          </div>
        </div>
      </div>
      
      <div style={{marginTop: 24, textAlign: 'center', color: 'var(--secondary)', fontSize: 12}}>
        Tenant ID: {tenantId} | Status: {loading ? 'Syncing with Ravens...' : 'Connected'} | <span style={{cursor:'pointer', textDecoration:'underline'}} onClick={async ()=>{ setLoading(true); await client.post(`/shopify/sync-now/${tenantId}`); await fetchAll(); }}>Send Raven (Sync)</span>
      </div>
    </div>
  );
}
