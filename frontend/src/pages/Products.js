import React, { useEffect, useState } from 'react';
import client from '../api/client';

export default function ProductsPage({ tenantId }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if(!tenantId) return;
    setLoading(true);
    client.get(`/analytics/products-list/${tenantId}`)
      .then(res => setProducts(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [tenantId]);

  if (loading) return <div>Loading products...</div>;

  return (
    <div className="card">
      <h3>Products Catalog</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Vendor</th>
            <th>Type</th>
            <th>Price</th>
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id}>
              <td>{p.title}</td>
              <td>{p.vendor}</td>
              <td>{p.productType}</td>
              <td>{parseFloat(p.price).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
