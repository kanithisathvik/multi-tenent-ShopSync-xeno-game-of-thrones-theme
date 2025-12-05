import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Bar } from 'recharts';

// data: [{date: '2025-11-01', revenue: 123.45, orders: 3}, ...]
export default function TrendChart({ data }) {
  // Map dates to formatted labels
  const chartData = data.map(d => ({ date: d.date, revenue: +d.revenue, orders: +d.orders }));
  return (
    <div style={{width:'100%',height:300}}>
      <ResponsiveContainer>
        <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" tick={{fontSize:12}} />
          <YAxis yAxisId="left" orientation="left" />
          <YAxis yAxisId="right" orientation="right" />
          <Tooltip />
          <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#0b3d91" strokeWidth={2} dot={false} />
          <Line yAxisId="right" type="monotone" dataKey="orders" stroke="#1a54c8" strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}