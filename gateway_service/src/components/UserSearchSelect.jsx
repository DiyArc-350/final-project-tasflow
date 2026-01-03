import React, { useState, useEffect, useRef } from 'react';

const UserSearchSelect = ({ users, value, onChange, placeholder = "Select a user..." }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const wrapperRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef]);

    // Filter users based on search
    const filteredUsers = users.filter(u =>
        u.username.toLowerCase().includes(search.toLowerCase())
    );

    const handleSelect = (username) => {
        onChange(username);
        setIsOpen(false);
        setSearch('');
    };

    return (
        <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
            {/* Trigger Button */}
            <div
                onClick={() => setIsOpen(!isOpen)}
                className="form-input"
                style={{
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'white',
                    color: value ? '#1E293B' : '#94A3B8'
                }}
            >
                <span>{value || placeholder}</span>
                <span style={{ fontSize: '0.8rem', color: '#64748B' }}>▼</span>
            </div>

            {/* Dropdown Content */}
            {isOpen && (
                <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    background: 'white',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    marginTop: '4px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                    zIndex: 50,
                    overflow: 'hidden'
                }}>
                    {/* Search Bar */}
                    <div style={{ padding: '0.5rem', borderBottom: '1px solid #F1F5F9' }}>
                        <input
                            type="text"
                            placeholder="🔍 Search user..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            autoFocus
                            style={{
                                width: '100%',
                                padding: '0.5rem',
                                border: '1px solid #CBD5E1',
                                borderRadius: '6px',
                                fontSize: '0.9rem',
                                outline: 'none'
                            }}
                        />
                    </div>

                    {/* User List - Max Height for ~7 items */}
                    <div style={{
                        maxHeight: '250px', // Aproximately 7 items (35px each)
                        overflowY: 'auto'
                    }}>
                        {filteredUsers.length > 0 ? (
                            filteredUsers.map(u => (
                                <div
                                    key={u.id}
                                    onClick={() => handleSelect(u.username)}
                                    style={{
                                        padding: '0.75rem 1rem',
                                        cursor: 'pointer',
                                        fontSize: '0.9rem',
                                        color: '#334155',
                                        background: value === u.username ? '#F1F5F9' : 'transparent',
                                        borderBottom: '1px solid #F8FAFC'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.background = '#F8FAFC'}
                                    onMouseOut={(e) => e.currentTarget.style.background = value === u.username ? '#F1F5F9' : 'transparent'}
                                >
                                    {u.username}
                                </div>
                            ))
                        ) : (
                            <div style={{ padding: '1rem', textAlign: 'center', color: '#94A3B8', fontSize: '0.9rem' }}>
                                No users found.
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserSearchSelect;
