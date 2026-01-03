import React from 'react';

const TaskDetailModal = ({ isOpen, onClose, task }) => {
    if (!isOpen || !task) return null;

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        // Handle both camelCase and snake_case backend responses
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getPriorityColor = (p) => {
        if (p === 'High') return '#EF4444';
        if (p === 'Medium') return '#F59E0B';
        return '#10B981';
    };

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
        }} onClick={onClose}>
            <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                padding: '0',
                maxWidth: '600px',
                width: '90%',
                maxHeight: '90vh',
                overflowY: 'auto',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                overflow: 'hidden',
                position: 'relative'
            }} onClick={e => e.stopPropagation()}>

                {/* Header */}
                <div style={{
                    padding: '1.5rem',
                    borderBottom: '1px solid #E2E8F0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: '#F8FAFC'
                }}>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#1E293B', fontWeight: '700' }}>Task Details</h3>
                    <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748B' }}>&times;</button>
                </div>

                {/* Content */}
                <div style={{ padding: '2rem' }}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <span style={{
                            background: getPriorityColor(task.priority),
                            color: 'white',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                        }}>
                            {task.priority || 'Medium'} Priority
                        </span>
                        <span style={{
                            marginLeft: '0.5rem',
                            background: '#E2E8F0',
                            color: '#475569',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                        }}>
                            {task.category || 'General'}
                        </span>
                    </div>

                    <h2 style={{
                        fontSize: '1.5rem',
                        fontWeight: '700',
                        marginBottom: '1rem',
                        color: '#0F172A',
                        lineHeight: '1.3',
                        wordWrap: 'break-word',
                        wordBreak: 'break-word',
                        overflowWrap: 'break-word',
                        hyphens: 'auto'
                    }}>
                        {task.title}
                    </h2>

                    <div style={{
                        background: '#F8FAFC',
                        padding: '1.25rem',
                        borderRadius: '8px',
                        border: '1px solid #E2E8F0',
                        marginBottom: '1.5rem',
                        color: '#334155',
                        lineHeight: '1.6',
                        whiteSpace: 'pre-wrap'
                    }}>
                        {task.description || "No description provided."}
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: window.innerWidth > 600 ? '1fr 1fr' : '1fr',
                        gap: '1.5rem'
                    }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', color: '#64748B', fontWeight: 'bold', marginBottom: '0.25rem' }}>ASSIGNED TO</label>
                            <div style={{ color: '#1E293B', fontWeight: '600' }}>{task.assignee || 'Unassigned'}</div>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', color: '#64748B', fontWeight: 'bold', marginBottom: '0.25rem' }}>STATUS</label>
                            <div style={{ color: task.status === 'Done' ? '#166534' : '#CA8A04', fontWeight: '600' }}>
                                {task.status || 'Todo'}
                            </div>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', color: '#64748B', fontWeight: 'bold', marginBottom: '0.25rem' }}>CREATED AT</label>
                            <div style={{ color: '#1E293B' }}>{formatDate(task.createdAt || task.created_at)}</div>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', color: '#64748B', fontWeight: 'bold', marginBottom: '0.25rem' }}>DUE DATE</label>
                            <div style={{ color: '#DC2626', fontWeight: '600' }}>{formatDate(task.deadline)}</div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div style={{
                    padding: '1.25rem',
                    borderTop: '1px solid #E2E8F0',
                    background: '#F8FAFC',
                    textAlign: 'right'
                }}>
                    <button
                        onClick={onClose}
                        style={{
                            padding: '0.75rem 1.5rem',
                            background: '#3B82F6',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.5)'
                        }}
                    >
                        Close
                    </button>
                </div>

            </div>
        </div>
    );
};

export default TaskDetailModal;
