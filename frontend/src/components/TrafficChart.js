import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function TrafficChart({ data }) {
  return (
    <div style={{width:'100%',height:300}}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tick={{fontSize:12}} />
          <YAxis />
          <Tooltip cursor={{fill: 'transparent'}} />
          <Bar dataKey="sessions" fill="var(--primary)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="visitors" fill="var(--accent)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
