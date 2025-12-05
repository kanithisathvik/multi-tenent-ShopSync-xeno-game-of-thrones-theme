import React, { useEffect, useState } from 'react';
import client from '../api/client';

export default function CustomersPage({ tenantId }) {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if(!tenantId) return;
    setLoading(true);
    client.get(`/analytics/customers/${tenantId}`)
      .then(res => setCustomers(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [tenantId]);

  if (loading) return <div>Loading customers...</div>;

  return (
    <div className="card">
      <h3>Customer Base</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>City</th>
            <th>Total Spent</th>
          </tr>
        </thead>
        <tbody>
          {customers.map(c => (
            <tr key={c.id}>
              <td>{c.firstName} {c.lastName}</td>
              <td>{c.email}</td>
              <td>{c.defaultAddressCity || '-'}</td>
              <td>{parseFloat(c.totalSpent || 0).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
