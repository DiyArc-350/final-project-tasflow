import React from 'react';

const Landing_Page = ({ onLoginClick, onAboutClick }) => {
    return (
        <>
            <nav className="navbar">
                <div className="logo">TaskFlow.</div>
                <div>
                    {/* Tombol Sign In */}
                    <button className="btn btn-primary" onClick={onLoginClick}>Sign In</button>
                </div>
            </nav>

            <div className="hero">
                <div className="hero-text">
                    <h1>Manage Your Tasks,<br />Master Your Day.</h1>
                    <p>
                        The simplest way to manage student assignments and work projects.
                        Track deadlines and collaborate seamlessly.
                    </p>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button className="btn btn-primary" onClick={onLoginClick}>Get Started</button>

                        {/* --- UBAH DISINI --- */}
                        <button className="btn btn-outline" onClick={onAboutClick}>About Us</button>
                    </div>
                </div>

                {/* Visual Card Section */}
                <div className="hero-visual">
                    <div className="visual-card">
                        <h3>✅ Today's Tasks</h3>
                        <div className="task-list-container">
                            <div className="task-card-item">
                                <span className="task-icon">📊</span>
                                <div>
                                    <div className="task-info">Final Report</div>
                                    <div className="task-sub">Deadline: Tomorrow</div>
                                </div>
                            </div>
                            <div className="task-card-item">
                                <span className="task-icon">💻</span>
                                <div>
                                    <div className="task-info">React Project Meeting</div>
                                    <div className="task-sub">10:00 AM via Zoom</div>
                                </div>
                            </div>
                            <div className="task-card-item">
                                <span className="task-icon">🛒</span>
                                <div>
                                    <div className="task-info">Monthly Shopping</div>
                                    <div className="task-sub">Priority: Low</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Landing_Page;