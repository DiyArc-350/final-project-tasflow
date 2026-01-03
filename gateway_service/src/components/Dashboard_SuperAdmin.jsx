import React, { useState } from 'react';
import UserManagement from './UserManagement';
import AdminManagement from './AdminManagement';
import ChangePassword from './ChangePassword';

const Dashboard_SuperAdmin = ({ currentUserName, onLogout }) => {
    const [activeTab, setActiveTab] = useState('users');

    const tabs = [
        { id: 'users', label: '👥 User Management', icon: '👥' },
        { id: 'admins', label: '🛡️ Admin Management', icon: '🛡️' },
        { id: 'password', label: '🔐 Change Password', icon: '🔐' }
    ];

    return (
        <div style={{ minHeight: '100vh', paddingBottom: '3rem', backgroundColor: '#F8FAFC' }}>
            {/* Navbar */}
            <nav className="navbar">
                <div className="logo">
                    TaskFlow <small>({currentUserName})</small>
                </div>
                <button className="btn btn-outline" onClick={onLogout}>Logout</button>
            </nav>

            <div style={{ maxWidth: '1200px', margin: '3rem auto', padding: '0 5%' }}>
                {/* Header */}
                <div style={{ marginBottom: '2rem' }}>
                    <h1 style={{ margin: 0, fontSize: '2rem', color: '#1E293B' }}>Superadmin Dashboard</h1>
                    <p style={{ color: '#64748B', margin: '0.5rem 0 0 0' }}>
                        Manage users, administrators, and system settings
                    </p>
                </div>

                {/* Tabs */}
                <div style={{
                    display: 'flex',
                    gap: '1rem',
                    marginBottom: '2rem',
                    borderBottom: '2px solid #E2E8F0',
                    flexWrap: 'wrap'
                }}>
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                padding: '1rem 1.5rem',
                                border: 'none',
                                background: 'none',
                                cursor: 'pointer',
                                fontWeight: '600',
                                fontSize: '1rem',
                                color: activeTab === tab.id ? '#4F46E5' : '#64748B',
                                borderBottom: activeTab === tab.id ? '3px solid #4F46E5' : '3px solid transparent',
                                marginBottom: '-2px',
                                transition: 'all 0.2s',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                            }}
                        >
                            <span style={{ fontSize: '1.2rem' }}>{tab.icon}</span>
                            <span>{tab.label.replace(/^[^\s]+\s/, '')}</span>
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div style={{
                    background: 'white',
                    borderRadius: '16px',
                    padding: '2rem',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                    {activeTab === 'users' && <UserManagement />}
                    {activeTab === 'admins' && <AdminManagement />}
                    {activeTab === 'password' && <ChangePassword />}
                </div>

                {/* Stats Cards (Optional Enhancement) */}
                {activeTab === 'users' && (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                        gap: '1.5rem',
                        marginTop: '2rem'
                    }}>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard_SuperAdmin;
