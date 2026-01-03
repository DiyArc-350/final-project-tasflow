import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';

// Tambahkan props 'onRegisterClick'
const Login_Page = ({ onBackClick, onLoginSuccess, onRegisterClick }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            // Call backend login API (email variable can contain username or email)
            await authAPI.login(email, password);

            // Get user info
            const userInfo = await authAPI.me();

            // Store user info
            localStorage.setItem('user_info', JSON.stringify(userInfo));

            console.log('User info received:', userInfo);

            // Show success message
            toast.success(`Welcome back, ${userInfo.username}!`);

            // Navigate to dashboard with role
            onLoginSuccess(userInfo.role);
        } catch (error) {
            console.error('Login error:', error);
            toast.error(error.message || 'Login failed. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-left">
                <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>TaskFlow.</h2>
                <p>"Focus on being productive instead of busy."</p>
            </div>

            <div className="login-right">
                <div className="login-box">
                    <h2 style={{ marginBottom: '1.5rem' }}>Welcome Back</h2>

                    <form onSubmit={handleSubmit}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Username or Email</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="username or email@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            disabled={isLoading}
                        />

                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', marginTop: '1rem' }}>Password</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            disabled={isLoading}
                        />

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%', marginTop: '1.5rem' }}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>

                    {/* --- BAGIAN BARU: TOMBOL REGISTER --- */}
                    <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                        <p style={{ color: '#64748B', marginBottom: '0.5rem' }}>Don't have an account?</p>
                        <button
                            className="btn btn-outline"
                            style={{ width: '100%', padding: '0.5rem' }}
                            onClick={onRegisterClick}
                            disabled={isLoading}
                        >
                            Create New Account
                        </button>
                    </div>
                    {/* ----------------------------------- */}

                    <p style={{ textAlign: 'center', marginTop: '1.5rem', cursor: 'pointer', color: '#64748B', fontSize: '0.9rem' }} onClick={onBackClick}>
                        &larr; Back to Home
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login_Page;