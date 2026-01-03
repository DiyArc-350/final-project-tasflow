import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';

const Register_Page = ({ onBackToLogin }) => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'user' // Default role
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // --- ICON COMPONENTS (SVG Sederhana) ---
    const EyeIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#64748B" style={{ width: '20px', height: '20px' }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
    );

    const EyeOffIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#64748B" style={{ width: '20px', height: '20px' }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
        </svg>
    );

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match!', { style: { background: '#FEE2E2', color: '#991B1B' } });
            return;
        }

        if (formData.password.length < 6) {
            toast.error('Password must be at least 6 characters.');
            return;
        }

        try {
            await authAPI.register(formData.username, formData.email, formData.password, formData.role);
            toast.success('Registration Successful! Please Login.', { duration: 3000, icon: '🎉' });
            onBackToLogin();
        } catch (error) {
            console.error('Registration failed:', error);
            toast.error(error.message || 'Registration failed. Try again.');
        }
    };

    return (
        <div className="login-container">
            {/* Sisi Kiri */}
            <div className="login-left">
                <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Join TaskFlow.</h2>
                <p>"Start organizing your life today. Create an account and get started."</p>
            </div>

            {/* Sisi Kanan */}
            <div className="login-right">
                <div className="login-box">
                    <h2 style={{ marginBottom: '1.5rem' }}>Create Account</h2>

                    <form onSubmit={handleRegister}>
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Username</label>
                            <input type="text" name="username" className="form-input" placeholder="johndoe" required value={formData.username} onChange={handleChange} />
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Email Address</label>
                            <input type="email" name="email" className="form-input" placeholder="name@example.com" required value={formData.email} onChange={handleChange} />
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Role</label>
                            <select name="role" className="form-input" value={formData.role} onChange={handleChange}>
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>

                        {/* Password Field */}
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Password</label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    className="form-input"
                                    placeholder="Create a password"
                                    required
                                    value={formData.password}
                                    onChange={handleChange}
                                    style={{ paddingRight: '40px' }}
                                />
                                <span
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-40%)',
                                        cursor: 'pointer', userSelect: 'none'
                                    }}
                                >
                                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                                </span>
                            </div>
                        </div>

                        {/* Confirm Password Field */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Confirm Password</label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    name="confirmPassword"
                                    className="form-input"
                                    placeholder="Repeat password"
                                    required
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    style={{ paddingRight: '40px' }}
                                />
                                <span
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    style={{
                                        position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-40%)',
                                        cursor: 'pointer', userSelect: 'none'
                                    }}
                                >
                                    {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                                </span>
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Register</button>
                    </form>

                    <p style={{ textAlign: 'center', marginTop: '1.5rem', color: '#64748B' }}>
                        Already have an account? <br />
                        <span onClick={onBackToLogin} style={{ color: '#4F46E5', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }}>
                            Sign In here
                        </span>
                    </p>
                </div>
            </div >
        </div >
    );
};

export default Register_Page;