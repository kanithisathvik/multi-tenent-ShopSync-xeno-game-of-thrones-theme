import React, { useEffect, useState } from 'react';
import client from '../api/client';

export default function OrdersPage({ tenantId }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if(!tenantId) return;
    setLoading(true);
    client.get(`/analytics/orders/${tenantId}`)
      .then(res => setOrders(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [tenantId]);

  if (loading) return <div>Loading orders...</div>;

  return (
    <div className="card">
      <h3>All Orders</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Order #</th>
            <th>Date</th>
            <th>Customer</th>
            <th>Total</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(o => (
            <tr key={o.id}>
              <td>{o.orderNumber}</td>
              <td>{new Date(o.createdAtShopify).toLocaleDateString()}</td>
              <td>{o.Customer ? `${o.Customer.firstName} ${o.Customer.lastName}` : 'Guest'}</td>
              <td>{parseFloat(o.totalPrice).toFixed(2)}</td>
              <td><span className="badge success">Paid</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
