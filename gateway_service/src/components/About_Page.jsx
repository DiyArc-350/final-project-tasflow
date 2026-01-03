import React from 'react';

const About_Page = ({ onBackClick }) => {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Navbar */}
            <nav className="navbar">
                <div className="logo">TaskFlow.</div>
                <button className="btn btn-outline" onClick={onBackClick}>Back to Home</button>
            </nav>

            {/* Main Content */}
            <div className="hero" style={{ justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
                <div className="visual-card" style={{ maxWidth: '600px', padding: '3rem', textAlign: 'center' }}>

                    <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#4F46E5', fontWeight: '800' }}>
                        About Us
                    </h1>

                    <p style={{ color: '#64748B', marginBottom: '2.5rem', lineHeight: '1.6', fontSize: '1.05rem' }}>
                        This application was developed to fulfill the Cloud Computing Course Final Project.
                        We aim to provide a simple yet powerful task management solution.
                    </p>

                    <div style={{ textAlign: 'left', background: '#F8FAFC', padding: '1.5rem', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                        <h3 style={{ marginBottom: '1rem', color: '#1E293B', textAlign: 'center' }}>👥 Our Team</h3>
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            <li style={{ padding: '0.8rem', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ fontSize: '1.2rem' }}>👩‍💻</span>
                                <span style={{ fontWeight: '600', color: '#334155' }}>Nahda Nabila</span>
                            </li>
                            <li style={{ padding: '0.8rem', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ fontSize: '1.2rem' }}>👩‍💻</span>
                                <span style={{ fontWeight: '600', color: '#334155' }}>Dhiya Isnavisa</span>
                            </li>
                            <li style={{ padding: '0.8rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ fontSize: '1.2rem' }}>👩‍💻</span>
                                <span style={{ fontWeight: '600', color: '#334155' }}>Dinda Mashalita Putri</span>
                            </li>
                        </ul>
                    </div>

                    <button className="btn btn-primary" style={{ marginTop: '2.5rem', width: '100%' }} onClick={onBackClick}>
                        &larr; Back to Landing Page
                    </button>
                </div>
            </div>
        </div>
    );
};

export default About_Page;