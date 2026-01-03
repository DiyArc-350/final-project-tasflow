import React, { useState } from 'react';
import toast from 'react-hot-toast';
import ConfirmModal from './ConfirmModal';
import Pagination from './Pagination';

const Dashboard_User = ({ tasks, currentUserName, currentUserId, onAddTask, onUpdateTask, onDeleteTask, onLogout }) => {
    // 1. Filter hanya tugas milik user ini (Filter by Assignee Name for now, ideally by ID in future if backend supports filtering)
    // Note: Project Service currently returns all tasks. We filter client side.
    // For proper ID filtering, backend should implement /tasks?user_id=...
    const myTasks = tasks.filter(t => t.assignee === currentUserName || t.user_id === currentUserId);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, taskId: null });

    const [formData, setFormData] = useState({
        id: null,
        title: '',
        deadline: '',
        description: '',
        status: 'Todo',
        category: 'Work',
        priority: 'Medium'
    });

    // Pagination States
    const [pageOverdue, setPageOverdue] = useState(1);
    const [pagePending, setPagePending] = useState(1);
    const [pageDone, setPageDone] = useState(1);
    const itemsPerPage = 6; // Grid view, maybe 6 is better logic

    // --- HELPER: Hitung Durasi & Cek Overdue ---
    const calculateDuration = (start, end) => {
        if (!start || !end) return "-";
        const startDate = new Date(start);
        const endDate = new Date(end);
        const diffTime = endDate - startDate;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return `${diffDays} Days`;
    };

    const isOverdue = (deadlineStr) => {
        if (!deadlineStr) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const deadline = new Date(deadlineStr);
        return deadline < today;
    };

    // Helper to format dates nicely
    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const truncateText = (text, limit = 40) => {
        if (!text) return '';
        return text.length > limit ? text.substring(0, limit) + '...' : text;
    };

    // --- FILTERING LOGIC ---
    const overdueTasks = myTasks.filter(t => t.status !== 'Done' && isOverdue(t.deadline));
    const pendingTasks = myTasks.filter(t => t.status !== 'Done' && !isOverdue(t.deadline));
    const doneTasks = myTasks.filter(t => t.status === 'Done');

    // --- HANDLERS ---
    const openAddModal = () => {
        setIsEditing(false);
        setFormData({
            id: null,
            title: '',
            deadline: '',
            description: '',
            status: 'Todo',
            category: 'Work',
            priority: 'Medium'
        });
        setIsModalOpen(true);
    };

    const openEditModal = (task) => {
        setIsEditing(true);
        setFormData(task);
        setIsModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const taskPayload = {
            ...formData,
            user_id: currentUserId,
            assignee: currentUserName,
            created_at: isEditing ? formData.created_at : new Date().toISOString()
        };

        console.log('[Dashboard_User] Submitting task:', taskPayload, 'isEditing:', isEditing);

        if (isEditing) {
            onUpdateTask(taskPayload);
            toast.success('Task updated successfully!');
        } else {
            onAddTask(taskPayload);
            toast.success('New task created!');
        }
        setIsModalOpen(false);
    };

    const handleDeleteClick = (id) => {
        setConfirmDelete({ isOpen: true, taskId: id });
    };

    const confirmDeleteTask = () => {
        onDeleteTask(confirmDelete.taskId);
        toast.error('Task deleted', { icon: '🗑️' });
        setConfirmDelete({ isOpen: false, taskId: null });
    };

    const handleMarkDone = (task) => {
        console.log('[Dashboard_User] Marking task as done:', task.id);
        onUpdateTask({ ...task, status: 'Done' });
        toast.success('Great job! Task completed.', {
            style: { border: '1px solid #166534', padding: '16px', color: '#166534', background: '#DCFCE7' },
            iconTheme: { primary: '#166534', secondary: '#FFFAEE' },
        });
    };

    const handleUndoFinish = (task) => {
        onUpdateTask({ ...task, status: 'Todo' });
        toast('Status reverted to Todo', { icon: '↩️', style: { background: '#F3F4F6', color: '#1E293B' } });
    };

    const getPriorityColor = (p) => {
        if (p === 'High') return '#EF4444';
        if (p === 'Medium') return '#F59E0B';
        return '#10B981';
    };

    return (
        <div style={{ minHeight: '100vh', paddingBottom: '3rem' }}>
            <nav className="navbar">
                <div className="logo">TaskFlow <small>(Hi, {currentUserName})</small></div>
                <button className="btn btn-outline" onClick={onLogout}>Logout</button>
            </nav>

            <div style={{ maxWidth: '1000px', margin: '3rem auto', padding: '0 5%' }}>

                {/* Header Section */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <div>
                        <h2 style={{ fontSize: '1.8rem' }}>My Personal Tasks</h2>
                        <p style={{ color: '#64748B' }}>Manage your daily work efficiently.</p>
                    </div>
                    <button className="btn btn-primary" onClick={openAddModal}>+ Add New Task</button>
                </div>

                {/* --- BAGIAN 1: OVERDUE  --- */}
                {overdueTasks.length > 0 && (
                    <div style={{ marginBottom: '3rem' }}>
                        <h3 style={{ marginBottom: '1rem', color: '#DC2626', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            🚨 Overdue / Terlambat ({overdueTasks.length})
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                            {overdueTasks.slice((pageOverdue - 1) * itemsPerPage, pageOverdue * itemsPerPage).map((task) => (
                                <div key={task.id} className="visual-card" style={{ padding: '1.5rem', border: '1px solid #FECaca', background: '#FEF2F2' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <input type="checkbox" checked={task.status === 'Done'} onChange={() => handleMarkDone(task)} style={{ width: '20px', height: '20px', cursor: 'pointer' }} title="Mark as complete" />
                                            <span style={{ background: '#FEE2E2', color: '#991B1B', padding: '4px 10px', borderRadius: '8px', fontWeight: 'bold', fontSize: '0.8rem' }}>LATE</span>
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button onClick={() => openEditModal(task)} style={{ border: 'none', background: '#F0F9FF', padding: '8px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} title="Edit">✏️</button>
                                            <button onClick={() => handleDeleteClick(task.id)} style={{ border: 'none', background: '#FEF2F2', padding: '8px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} title="Delete">🗑️</button>
                                        </div>
                                    </div>
                                    <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: '#1E293B' }} title={task.title}>{truncateText(task.title)}</h3>
                                    <p style={{ fontSize: '0.9rem', color: '#64748B', marginBottom: '1rem' }}>{task.description || "No description."}</p>

                                    <div style={{ borderTop: '1px solid #FECaca', paddingTop: '1rem', fontSize: '0.85rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ color: '#64748B' }}>Created: {formatDate(task.createdAt || task.created_at)}</span>
                                            <span style={{ color: '#DC2626', fontWeight: 'bold' }}>Due: {formatDate(task.deadline)}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Pagination
                            currentPage={pageOverdue}
                            totalItems={overdueTasks.length}
                            itemsPerPage={itemsPerPage}
                            onPageChange={setPageOverdue}
                            uniqueId="overdue"
                        />
                    </div>
                )}

                {/* --- BAGIAN 2: PENDING  --- */}
                <div style={{ marginBottom: '3rem' }}>
                    <h3 style={{ marginBottom: '1rem', color: '#D97706', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        ⏳ Ongoing / Pending ({pendingTasks.length})
                    </h3>
                    {pendingTasks.length > 0 ? (
                        <>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                                {pendingTasks.slice((pagePending - 1) * itemsPerPage, pagePending * itemsPerPage).map((task) => (
                                    <div key={task.id} className="visual-card" style={{ padding: '1.5rem', border: '1px solid #E2E8F0', background: 'white', position: 'relative' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <input type="checkbox" checked={task.status === 'Done'} onChange={() => handleMarkDone(task)} style={{ width: '20px', height: '20px', cursor: 'pointer' }} title="Mark as complete" />
                                                <span style={{
                                                    background: getPriorityColor(task.priority),
                                                    color: 'white',
                                                    padding: '4px 10px',
                                                    borderRadius: '12px',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 'bold'
                                                }}>
                                                    {task.priority || 'Medium'}
                                                </span>
                                            </div>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button onClick={() => openEditModal(task)} style={{ border: 'none', background: '#F0F9FF', padding: '8px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} title="Edit">✏️</button>
                                                <button onClick={() => handleDeleteClick(task.id)} style={{ border: 'none', background: '#FEF2F2', padding: '8px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} title="Delete">🗑️</button>
                                            </div>
                                        </div>

                                        <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{task.category || 'General'}</div>
                                        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: '#1E293B' }} title={task.title}>{truncateText(task.title)}</h3>
                                        <p style={{ fontSize: '0.9rem', color: '#64748B', marginBottom: '1rem' }}>{task.description || "No description."}</p>

                                        <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '1rem', fontSize: '0.85rem' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontWeight: '600' }}>Due: {formatDate(task.deadline) || 'No Deadline'}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Pagination
                                currentPage={pagePending}
                                totalItems={pendingTasks.length}
                                itemsPerPage={itemsPerPage}
                                onPageChange={setPagePending}
                                uniqueId="pending"
                            />
                        </>
                    ) : (
                        <p style={{ color: '#94A3B8', fontStyle: 'italic' }}>No pending tasks. You are free!</p>
                    )}
                </div>

                {/* --- BAGIAN 3: COMPLETED  --- */}
                <div>
                    <h3 style={{ marginBottom: '1rem', color: '#166534', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        ✅ Completed Tasks ({doneTasks.length})
                    </h3>
                    {doneTasks.length > 0 ? (
                        <>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                                {doneTasks.slice((pageDone - 1) * itemsPerPage, pageDone * itemsPerPage).map((task) => (
                                    <div key={task.id} className="visual-card" style={{ padding: '1.5rem', border: '1px solid #DCFCE7', background: '#F0FDF4', opacity: 0.8 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                            <span style={{ background: '#DCFCE7', color: '#166534', padding: '6px 10px', borderRadius: '8px', fontSize: '1.2rem' }}>✅</span>
                                            <button onClick={() => handleDeleteClick(task.id)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}>🗑️</button>
                                        </div>
                                        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: '#94A3B8', textDecoration: 'line-through' }} title={task.title}>{truncateText(task.title)}</h3>
                                        <p style={{ fontSize: '0.9rem', color: '#94A3B8', marginBottom: '1rem' }}>{task.description || "No description."}</p>

                                        <div style={{ borderTop: '1px solid #DCFCE7', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.8rem', color: '#94A3B8' }}>Finished</span>
                                            <button className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', background: '#FEE2E2', color: '#991B1B' }} onClick={() => handleUndoFinish(task)}>Undo</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Pagination
                                currentPage={pageDone}
                                totalItems={doneTasks.length}
                                itemsPerPage={itemsPerPage}
                                onPageChange={setPageDone}
                                uniqueId="done"
                            />
                        </>
                    ) : (
                        <p style={{ color: '#94A3B8', fontStyle: 'italic' }}>No completed tasks yet.</p>
                    )}
                </div>

            </div>

            {/* MODAL FORM */}
            {isModalOpen && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }}>
                    <div style={{ background: 'white', padding: '2rem', borderRadius: '16px', width: '90%', maxWidth: '500px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
                        <h3 style={{ marginBottom: '1.5rem' }}>{isEditing ? 'Edit Task' : 'Create New Task'}</h3>
                        <form onSubmit={handleSubmit}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>Title</label>
                                <input type="text" className="form-input" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>Category</label>
                                    <select className="form-input" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                                        <option value="Work">Work</option>
                                        <option value="Personal">Personal</option>
                                        <option value="Study">Study</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>Priority</label>
                                    <select
                                        className="form-input"
                                        value={formData.priority}
                                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                        style={{
                                            borderLeft: `5px solid ${getPriorityColor(formData.priority)}`,
                                            fontWeight: '600',
                                            color: '#334155'
                                        }}
                                    >
                                        <option value="Low" style={{ color: '#166534', fontWeight: 'bold' }}>🟢 Low</option>
                                        <option value="Medium" style={{ color: '#B45309', fontWeight: 'bold' }}>🟠 Medium</option>
                                        <option value="High" style={{ color: '#991B1B', fontWeight: 'bold' }}>🔴 High</option>
                                    </select>
                                </div>
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>Deadline</label>
                                <input type="date" className="form-input" value={formData.deadline ? formData.deadline.split('T')[0] : ''} onChange={(e) => setFormData({ ...formData, deadline: e.target.value })} />
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>Description</label>
                                <textarea className="form-input" rows="3" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}></textarea>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">{isEditing ? 'Save Changes' : 'Create Task'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Confirm Delete Modal */}
            <ConfirmModal
                isOpen={confirmDelete.isOpen}
                onClose={() => setConfirmDelete({ isOpen: false, taskId: null })}
                onConfirm={confirmDeleteTask}
                title="Delete Task"
                message="Are you sure you want to delete this task? This action cannot be undone."
            />
        </div>
    );
};

export default Dashboard_User;