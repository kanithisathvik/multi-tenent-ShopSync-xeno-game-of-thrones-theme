import React from 'react';

export default function TopCustomersTable({ rows = [] }) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Customer</th>
          <th>Orders</th>
          <th>Total Spent</th>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && <tr><td colSpan="3" style={{color:'#6b7280'}}>No customers yet</td></tr>}
        {rows.map(r => (
          <tr key={r.customerId}>
            <td>{r.name || r.email || '—'}</td>
            <td>{r.ordersCount}</td>
            <td>${(r.totalSpent || 0).toFixed(2)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}