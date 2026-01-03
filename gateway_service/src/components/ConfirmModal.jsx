import React from 'react';

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message }) => {
    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999
        }}>
            <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '2rem',
                maxWidth: '400px',
                width: '90%',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
            }}>
                <h3 style={{
                    fontSize: '1.25rem',
                    fontWeight: '600',
                    marginBottom: '1rem',
                    color: '#1E293B'
                }}>
                    {title || 'Confirm Action'}
                </h3>
                <p style={{
                    fontSize: '0.95rem',
                    color: '#64748B',
                    marginBottom: '1.5rem',
                    lineHeight: '1.5'
                }}>
                    {message || 'Are you sure you want to proceed?'}
                </p>
                <div style={{
                    display: 'flex',
                    gap: '0.75rem',
                    justifyContent: 'flex-end'
                }}>
                    <button
                        onClick={onClose}
                        style={{
                            padding: '0.6rem 1.25rem',
                            borderRadius: '8px',
                            border: '1px solid #E2E8F0',
                            background: 'white',
                            color: '#475569',
                            fontWeight: '500',
                            cursor: 'pointer',
                            fontSize: '0.9rem'
                        }}
                        onMouseOver={(e) => e.target.style.background = '#F8FAFC'}
                        onMouseOut={(e) => e.target.style.background = 'white'}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                        style={{
                            padding: '0.6rem 1.25rem',
                            borderRadius: '8px',
                            border: 'none',
                            background: '#EF4444',
                            color: 'white',
                            fontWeight: '500',
                            cursor: 'pointer',
                            fontSize: '0.9rem'
                        }}
                        onMouseOver={(e) => e.target.style.background = '#DC2626'}
                        onMouseOut={(e) => e.target.style.background = '#EF4444'}
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;
