import React from 'react';
import Sidebar from '../components/Sidebar';
import './MainLayout.css';

export default function MainLayout({ children, onAiAction, loading }) {
  return (
    <div className="main-layout">
      <Sidebar onAiAction={onAiAction} loading={loading} />
      <div className="layout-content">
        {children}
      </div>
    </div>
  );
}
