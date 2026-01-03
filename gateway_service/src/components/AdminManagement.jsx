import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';
import ConfirmModal from './ConfirmModal';

const AdminManagement = () => {
    const [users, setUsers] = useState([]);
    const [admins, setAdmins] = useState([]);
    const [regularUsers, setRegularUsers] = useState([]);
    const [searchAdmins, setSearchAdmins] = useState('');
    const [searchUsers, setSearchUsers] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [confirmAction, setConfirmAction] = useState({ isOpen: false, user: null, action: null });
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: ''
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        // Separate users into admins and regular users (exclude superadmins)
        const adminList = users.filter(u => u.role === 'admin');
        const userList = users.filter(u => u.role === 'user');
        setAdmins(adminList);
        setRegularUsers(userList);
    }, [users]);

    const fetchUsers = async () => {
        try {
            const data = await authAPI.getAllUsers();
            setUsers(data);
        } catch (error) {
            toast.error('Failed to load users');
        }
    };

    const openCreateModal = () => {
        setFormData({ username: '', email: '', password: '' });
        setIsModalOpen(true);
    };

    const handleCreateAdmin = async (e) => {
        e.preventDefault();
        try {
            await authAPI.createUser({ ...formData, role: 'admin' });
            toast.success('Admin created successfully!');
            setIsModalOpen(false);
            fetchUsers();
        } catch (error) {
            toast.error(error.message || 'Failed to create admin');
        }
    };

    const handlePromoteToAdmin = (user) => {
        setConfirmAction({ isOpen: true, user, action: 'promote' });
    };

    const handleDemoteToUser = (user) => {
        setConfirmAction({ isOpen: true, user, action: 'demote' });
    };

    const handleDeleteAdmin = (user) => {
        setConfirmAction({ isOpen: true, user, action: 'delete' });
    };

    const confirmActionHandler = async () => {
        const { user, action } = confirmAction;

        try {
            if (action === 'promote') {
                await authAPI.updateUser(user.id, { role: 'admin' });
                toast.success(`${user.username} promoted to Admin!`);
            } else if (action === 'demote') {
                await authAPI.updateUser(user.id, { role: 'user' });
                toast.success(`${user.username} demoted to User`);
            } else if (action === 'delete') {
                await authAPI.deleteUser(user.id);
                toast.success('Admin deleted successfully');
            }
            setConfirmAction({ isOpen: false, user: null, action: null });
            fetchUsers();
        } catch (error) {
            toast.error(error.message || 'Action failed');
        }
    };

    const getConfirmMessage = () => {
        const { user, action } = confirmAction;
        if (!user) return '';

        if (action === 'promote') {
            return `Are you sure you want to promote ${user.username} to Admin? They will gain administrative privileges.`;
        } else if (action === 'demote') {
            return `Are you sure you want to demote ${user.username} to User? They will lose administrative privileges.`;
        } else if (action === 'delete') {
            return `Are you sure you want to delete admin ${user.username}? This action cannot be undone.`;
        }
        return '';
    };

    const filteredAdmins = admins.filter(admin =>
        admin.username.toLowerCase().includes(searchAdmins.toLowerCase()) ||
        admin.email.toLowerCase().includes(searchAdmins.toLowerCase())
    );

    const filteredUsers = regularUsers.filter(user =>
        user.username.toLowerCase().includes(searchUsers.toLowerCase()) ||
        user.email.toLowerCase().includes(searchUsers.toLowerCase())
    );

    return (
        <div>
            {/* Current Admins Section */}
            <div style={{ marginBottom: '3rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h2 style={{ margin: 0 }}>Current Admins</h2>
                        <p style={{ color: '#64748B', fontSize: '0.9rem', margin: '0.25rem 0 0 0' }}>
                            Manage existing administrators
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <input
                            type="text"
                            placeholder="🔍 Search admins..."
                            value={searchAdmins}
                            onChange={(e) => setSearchAdmins(e.target.value)}
                            className="form-input"
                            style={{ width: '250px', margin: 0 }}
                        />
                        <button className="btn btn-primary" onClick={openCreateModal}>
                            + Create Admin
                        </button>
                    </div>
                </div>

                <div className="table-container">
                    <table className="custom-table">
                        <thead>
                            <tr style={{ background: '#EEF2FF' }}>
                                <th style={{ width: '30%' }}>Username</th>
                                <th style={{ width: '35%' }}>Email</th>
                                <th style={{ width: '20%' }}>Created</th>
                                <th style={{ width: '15%', textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAdmins.length > 0 ? filteredAdmins.map(admin => (
                                <tr key={admin.id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div style={{
                                                width: '32px',
                                                height: '32px',
                                                borderRadius: '50%',
                                                background: '#DBEAFE',
                                                color: '#1E40AF',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontWeight: 'bold'
                                            }}>
                                                {admin.username.charAt(0).toUpperCase()}
                                            </div>
                                            <span style={{ fontWeight: '600' }}>{admin.username}</span>
                                        </div>
                                    </td>
                                    <td style={{ color: '#64748B' }}>{admin.email}</td>
                                    <td style={{ fontSize: '0.85rem', color: '#64748B' }}>
                                        {new Date(admin.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                            <button
                                                onClick={() => handleDemoteToUser(admin)}
                                                style={{
                                                    border: '1px solid #E2E8F0',
                                                    background: 'white',
                                                    padding: '6px 12px',
                                                    borderRadius: '8px',
                                                    cursor: 'pointer',
                                                    fontSize: '0.8rem',
                                                    fontWeight: '600',
                                                    color: '#64748B'
                                                }}
                                                title="Demote to User"
                                            >
                                                ⬇️ Demote
                                            </button>
                                            <button
                                                onClick={() => handleDeleteAdmin(admin)}
                                                style={{
                                                    border: 'none',
                                                    background: '#FEF2F2',
                                                    padding: '6px 10px',
                                                    borderRadius: '8px',
                                                    cursor: 'pointer'
                                                }}
                                                title="Delete"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="4" style={{ textAlign: 'center', padding: '3rem', color: '#94A3B8' }}>
                                        {searchAdmins ? 'No admins found matching your search' : 'No admins in the system'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Promote Users Section */}
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <div>
                        <h2 style={{ margin: 0 }}>Regular Users</h2>
                        <p style={{ color: '#64748B', fontSize: '0.9rem', margin: '0.25rem 0 0 0' }}>
                            Promote users to admin role
                        </p>
                    </div>
                    <input
                        type="text"
                        placeholder="🔍 Search users..."
                        value={searchUsers}
                        onChange={(e) => setSearchUsers(e.target.value)}
                        className="form-input"
                        style={{ width: '250px', margin: 0 }}
                    />
                </div>

                <div className="table-container">
                    <table className="custom-table">
                        <thead>
                            <tr style={{ background: '#F0FDF4' }}>
                                <th style={{ width: '30%' }}>Username</th>
                                <th style={{ width: '35%' }}>Email</th>
                                <th style={{ width: '20%' }}>Created</th>
                                <th style={{ width: '15%', textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.length > 0 ? filteredUsers.map(user => (
                                <tr key={user.id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div style={{
                                                width: '32px',
                                                height: '32px',
                                                borderRadius: '50%',
                                                background: '#F0FDF4',
                                                color: '#166534',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontWeight: 'bold'
                                            }}>
                                                {user.username.charAt(0).toUpperCase()}
                                            </div>
                                            <span style={{ fontWeight: '600' }}>{user.username}</span>
                                        </div>
                                    </td>
                                    <td style={{ color: '#64748B' }}>{user.email}</td>
                                    <td style={{ fontSize: '0.85rem', color: '#64748B' }}>
                                        {new Date(user.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                    </td>
                                    <td style={{ textAlign: 'center' }}>
                                        <button
                                            onClick={() => handlePromoteToAdmin(user)}
                                            style={{
                                                border: '1px solid #DBEAFE',
                                                background: '#EFF6FF',
                                                padding: '6px 12px',
                                                borderRadius: '8px',
                                                cursor: 'pointer',
                                                fontSize: '0.8rem',
                                                fontWeight: '600',
                                                color: '#1E40AF'
                                            }}
                                            title="Promote to Admin"
                                        >
                                            ⬆️ Promote to Admin
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="4" style={{ textAlign: 'center', padding: '3rem', color: '#94A3B8' }}>
                                        {searchUsers ? 'No users found matching your search' : 'No regular users in the system'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create Admin Modal */}
            {isModalOpen && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        background: 'white',
                        padding: '2rem',
                        borderRadius: '16px',
                        width: '90%',
                        maxWidth: '500px',
                        boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
                    }}>
                        <h3 style={{ marginBottom: '1.5rem' }}>Create New Admin</h3>
                        <form onSubmit={handleCreateAdmin}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>
                                    Username
                                </label>
                                <input
                                    className="form-input"
                                    required
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    placeholder="Enter admin username"
                                />
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>
                                    Email
                                </label>
                                <input
                                    type="email"
                                    className="form-input"
                                    required
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="Enter admin email"
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>
                                    Password
                                </label>
                                <input
                                    type="password"
                                    className="form-input"
                                    required
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    placeholder="Enter admin password"
                                />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                <button
                                    type="button"
                                    className="btn btn-outline"
                                    onClick={() => setIsModalOpen(false)}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Create Admin
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Confirm Action Modal */}
            <ConfirmModal
                isOpen={confirmAction.isOpen}
                onClose={() => setConfirmAction({ isOpen: false, user: null, action: null })}
                onConfirm={confirmActionHandler}
                title={confirmAction.action === 'delete' ? 'Delete Admin' : confirmAction.action === 'promote' ? 'Promote to Admin' : 'Demote to User'}
                message={getConfirmMessage()}
            />
        </div>
    );
};

export default AdminManagement;
