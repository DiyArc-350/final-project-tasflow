import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';
import ConfirmModal from './ConfirmModal';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, userId: null });
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        role: 'user'
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        // Filter users based on search query and exclude superadmins
        const filtered = users.filter(user => {
            const matchesSearch =
                user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
                user.email.toLowerCase().includes(searchQuery.toLowerCase());
            const isNotSuperadmin = user.role !== 'superadmin';
            return matchesSearch && isNotSuperadmin;
        });
        setFilteredUsers(filtered);
    }, [searchQuery, users]);

    const fetchUsers = async () => {
        try {
            const data = await authAPI.getAllUsers();
            setUsers(data);
        } catch (error) {
            toast.error('Failed to load users');
        }
    };

    const openCreateModal = () => {
        setFormData({ username: '', email: '', password: '', role: 'user' });
        setIsEditing(false);
        setCurrentUser(null);
        setIsModalOpen(true);
    };

    const openEditModal = (user) => {
        setFormData({
            username: user.username,
            email: user.email,
            password: '',
            role: user.role
        });
        setIsEditing(true);
        setCurrentUser(user);
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (isEditing) {
                const updates = {
                    username: formData.username,
                    email: formData.email,
                    role: formData.role
                };
                if (formData.password) {
                    updates.password = formData.password;
                }
                await authAPI.updateUser(currentUser.id, updates);
                toast.success('User updated successfully!');
            } else {
                await authAPI.createUser(formData);
                toast.success('User created successfully!');
            }
            setIsModalOpen(false);
            fetchUsers();
        } catch (error) {
            toast.error(error.message || 'Operation failed');
        }
    };

    const handleDelete = (userId) => {
        setConfirmDelete({ isOpen: true, userId });
    };

    const confirmDeleteUser = async () => {
        try {
            await authAPI.deleteUser(confirmDelete.userId);
            toast.success('User deleted successfully');
            setConfirmDelete({ isOpen: false, userId: null });
            fetchUsers();
        } catch (error) {
            toast.error(error.message || 'Failed to delete user');
        }
    };

    const getRoleBadge = (role) => {
        const styles = {
            admin: { background: '#DBEAFE', color: '#1E40AF', text: 'Admin' },
            user: { background: '#F0FDF4', color: '#166534', text: 'User' }
        };
        const style = styles[role] || styles.user;
        return (
            <span style={{
                padding: '4px 12px',
                borderRadius: '12px',
                fontSize: '0.75rem',
                fontWeight: '700',
                background: style.background,
                color: style.color
            }}>
                {style.text}
            </span>
        );
    };

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h2 style={{ margin: 0 }}>User Management</h2>
                    <p style={{ color: '#64748B', fontSize: '0.9rem', margin: '0.25rem 0 0 0' }}>
                        Manage all users in the system
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <input
                        type="text"
                        placeholder="🔍 Search by name or email..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="form-input"
                        style={{ width: '300px', margin: 0 }}
                    />
                    <button className="btn btn-primary" onClick={openCreateModal}>
                        + Add User
                    </button>
                </div>
            </div>

            {/* Users Table */}
            <div className="table-container">
                <table className="custom-table">
                    <thead>
                        <tr style={{ background: '#F8FAFC' }}>
                            <th style={{ width: '25%' }}>Username</th>
                            <th style={{ width: '30%' }}>Email</th>
                            <th style={{ width: '15%', textAlign: 'center' }}>Role</th>
                            <th style={{ width: '15%' }}>Created</th>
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
                                            background: '#EEF2FF',
                                            color: '#4F46E5',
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
                                <td style={{ textAlign: 'center' }}>{getRoleBadge(user.role)}</td>
                                <td style={{ fontSize: '0.85rem', color: '#64748B' }}>
                                    {new Date(user.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                        <button
                                            onClick={() => openEditModal(user)}
                                            style={{
                                                border: 'none',
                                                background: '#F0F9FF',
                                                padding: '6px 10px',
                                                borderRadius: '8px',
                                                cursor: 'pointer',
                                                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                                            }}
                                            title="Edit"
                                        >
                                            ✏️
                                        </button>
                                        <button
                                            onClick={() => handleDelete(user.id)}
                                            style={{
                                                border: 'none',
                                                background: '#FEF2F2',
                                                padding: '6px 10px',
                                                borderRadius: '8px',
                                                cursor: 'pointer',
                                                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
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
                                <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: '#94A3B8' }}>
                                    {searchQuery ? 'No users found matching your search' : 'No users in the system'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Create/Edit Modal */}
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
                        <h3 style={{ marginBottom: '1.5rem' }}>{isEditing ? 'Edit User' : 'Create New User'}</h3>
                        <form onSubmit={handleSubmit}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>
                                    Username
                                </label>
                                <input
                                    className="form-input"
                                    required
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    placeholder="Enter username"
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
                                    placeholder="Enter email"
                                />
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>
                                    Password {isEditing && '(leave blank to keep current)'}
                                </label>
                                <input
                                    type="password"
                                    className="form-input"
                                    required={!isEditing}
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    placeholder={isEditing ? "Enter new password (optional)" : "Enter password"}
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>
                                    Role
                                </label>
                                <select
                                    className="form-input"
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </select>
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
                                    {isEditing ? 'Update' : 'Create'} User
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Confirm Delete Modal */}
            <ConfirmModal
                isOpen={confirmDelete.isOpen}
                onClose={() => setConfirmDelete({ isOpen: false, userId: null })}
                onConfirm={confirmDeleteUser}
                title="Delete User"
                message="Are you sure you want to delete this user? This action cannot be undone."
            />
        </div>
    );
};

export default UserManagement;
