import React from 'react';
export default function KPI({ label, value, small }) {
  return (
    <div>
      <div style={{fontSize:12,color:'#6b7280'}}>{label}</div>
      <div style={{fontSize:20,fontWeight:700}}>{value}</div>
    </div>
  );
}