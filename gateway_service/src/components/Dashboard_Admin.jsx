import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';
import ConfirmModal from './ConfirmModal';
import TaskDetailModal from './TaskDetailModal';
import UserSearchSelect from './UserSearchSelect';
import Pagination from './Pagination';

const Dashboard_Admin = ({ tasks, currentUserName, currentUserId, onAddTask, onUpdateTask, onDeleteTask, onLogout }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', assignee: '', deadline: '', description: '', priority: 'Medium' });

  // STATE BARU: Untuk menyimpan nama orang yang sedang dipilih (diklik)
  const [selectedAssignee, setSelectedAssignee] = useState(null);

  // STATE List Users (untuk dropdown)
  const [users, setUsers] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, taskId: null });
  const [viewTask, setViewTask] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const isAddingRef = React.useRef(false);

  // Pagination States
  const [pageOverdue, setPageOverdue] = useState(1);
  const [pagePending, setPagePending] = useState(1);
  const [pageDone, setPageDone] = useState(1);
  const itemsPerPage = 5;

  // Reset pagination when changing user
  React.useEffect(() => {
    setPageOverdue(1);
    setPagePending(1);
    setPageDone(1);
  }, [selectedAssignee]);

  // EFFECT: Fetch Users saat komponen load
  React.useEffect(() => {
    const fetchUsers = async () => {
      try {
        console.log('[Dashboard_Admin] Fetching users...');
        const data = await authAPI.getUsers();
        console.log('[Dashboard_Admin] Users fetched:', data);
        setUsers(data);
      } catch (e) {
        console.error('[Dashboard_Admin] Failed to fetch users:', e);
      }
    };
    fetchUsers();
  }, []);

  // State Search
  const [searchQuery, setSearchQuery] = useState('');

  // --- HELPER: Hitung Durasi ---
  const calculateDuration = (start, end) => {
    if (!start || !end) return "-";
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = endDate - startDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} Days`;
  };

  // --- HELPER: Cek Apakah Overdue ---
  const isOverdue = (deadlineStr) => {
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

  // --- LOGIC PENGELOMPOKAN DATA ---
  // Mengelompokkan semua tasks berdasarkan nama Assignee secara otomatis
  const groupedAssignees = useMemo(() => {
    // 1. Ambil semua nama unik dari tasks
    const allNames = [...new Set(tasks.map(t => t.assignee))];

    console.log('[Dashboard_Admin] Tasks data sample:', tasks[0]); // Debug log

    // 2. Filter nama berdasarkan search query
    const filteredNames = allNames.filter(name =>
      name && name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // 3. Buat object statistik untuk setiap nama
    return filteredNames.map(name => {
      const userTasks = tasks.filter(t => t.assignee === name);
      const pending = userTasks.filter(t => t.status !== 'Done' && !isOverdue(t.deadline)).length;
      const overdue = userTasks.filter(t => t.status !== 'Done' && isOverdue(t.deadline)).length;
      const done = userTasks.filter(t => t.status === 'Done').length;
      return { name, pending, overdue, done, total: userTasks.length };
    });
  }, [tasks, searchQuery]);


  // --- HANDLERS ---
  // --- HANDLERS ---
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isEditing) {
      isAddingRef.current = true;
    }
    if (isEditing) {
      console.log('[Dashboard_Admin] Updating task:', newTask);
      onUpdateTask(newTask);
      toast.success('Task updated successfully!');
    } else {
      console.log('[Dashboard_Admin] Creating task:', { ...newTask, user_id: currentUserId });
      onAddTask({
        ...newTask,
        description: newTask.description || 'Task from Admin',
        user_id: currentUserId,
        assignee: newTask.assignee,
        created_at: new Date().toISOString()
      });
      toast.success('Task assigned successfully!');
    }
    setIsModalOpen(false);
    setIsEditing(false);
    setNewTask({ title: '', assignee: '', deadline: '', description: '', priority: 'Medium' });
  };

  const openEditModal = (task) => {
    setNewTask({
      id: task.id, // Important for update
      title: task.title,
      assignee: task.assignee,
      deadline: task.deadline ? task.deadline.split('T')[0] : '',
      description: task.description || '',
      priority: task.priority || 'Medium',
      status: task.status,
      created_at: task.created_at // Keep original creation date
    });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    setConfirmDelete({ isOpen: true, taskId: id });
  };

  const confirmDeleteTask = () => {
    console.log('[Dashboard_Admin] Deleting task:', confirmDelete.taskId);
    onDeleteTask(confirmDelete.taskId);
    toast.error('Task deleted', { icon: '🗑️' });
    setConfirmDelete({ isOpen: false, taskId: null });
  };

  const toggleStatus = (task) => {
    console.log('[Dashboard_Admin] Toggling task status:', task.id, task.status);
    if (task.status === 'Done') {
      onUpdateTask({ ...task, status: 'Todo' });
      toast('Status reverted to Todo', { icon: '↩️', style: { background: '#F3F4F6', color: '#1E293B' } });
    } else {
      onUpdateTask({ ...task, status: 'Done' });
      toast.success('Task marked as Done!', { style: { background: '#DCFCE7', color: '#166534' } });
    }
  };

  // --- DETAIL VIEW LOGIC (Saat satu orang dipilih) ---
  const getSelectedUserTasks = () => {
    if (!selectedAssignee) return { overdue: [], pending: [], done: [] };

    const userTasks = tasks.filter(t => t.assignee === selectedAssignee);

    return {
      overdue: userTasks.filter(t => t.status !== 'Done' && isOverdue(t.deadline)),
      pending: userTasks.filter(t => t.status !== 'Done' && !isOverdue(t.deadline)),
      done: userTasks.filter(t => t.status === 'Done')
    };
  };

  const { overdue: userOverdue, pending: userPending, done: userDone } = getSelectedUserTasks();

  // Auto-switch to last page when adding new task
  React.useEffect(() => {
    if (isAddingRef.current && userPending.length > 0) {
      const lastPage = Math.ceil(userPending.length / itemsPerPage);
      if (lastPage > 0) setPagePending(lastPage);
      isAddingRef.current = false;
    }
  }, [userPending.length, itemsPerPage]);


  return (
    <div style={{ minHeight: '100vh', paddingBottom: '3rem', backgroundColor: '#F8FAFC' }}>
      <nav className="navbar">
        <div className="logo">TaskFlow <small>(Hi, {currentUserName})</small></div>
        <button className="btn btn-outline" onClick={onLogout}>Logout</button>
      </nav>

      <div style={{ maxWidth: '1100px', margin: '3rem auto', padding: '0 5%' }}>

        {/* HEADER & CONTROLS */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            {selectedAssignee ? (
              <button
                onClick={() => setSelectedAssignee(null)}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '1rem', padding: 0 }}
              >
                ← Back to All Users
              </button>
            ) : (
              <h2 style={{ margin: 0 }}>Team Overview</h2>
            )}
            {selectedAssignee && <h2 style={{ margin: '0.5rem 0 0 0' }}>Tasks for: <span style={{ color: '#4F46E5' }}>{selectedAssignee}</span></h2>}
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            {!selectedAssignee && (
              <input
                type="text"
                placeholder="Search user name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="form-input"
                style={{ width: '250px', margin: 0 }}
              />
            )}
            <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>+ Assign New Task</button>
          </div>
        </div>

        {/* === TAMPILAN 1: GRID USER (KOTAK-KOTAK) === */}
        {/* === TAMPILAN 1: LIST USER (TABLE) === */}
        {!selectedAssignee && (
          <div className="table-container">
            {groupedAssignees.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#94A3B8', padding: '3rem' }}>
                No users found. Try assigning a task to someone new.
              </div>
            ) : (
              <table className="custom-table" style={{ minWidth: '800px' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #E2E8F0' }}>
                    <th style={{ width: '30%', paddingLeft: '2rem' }}>Team Member</th>
                    <th style={{ textAlign: 'center', width: '15%' }}>⏳ Pending</th>
                    <th style={{ textAlign: 'center', width: '15%' }}>🚨 Overdue</th>
                    <th style={{ textAlign: 'center', width: '15%' }}>✅ Done</th>
                    <th style={{ textAlign: 'center', width: '25%' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {groupedAssignees.map((user) => (
                    <tr
                      key={user.name}
                      onClick={() => setSelectedAssignee(user.name)}
                      style={{ cursor: 'pointer', transition: 'background 0.2s' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = '#F8FAFC'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ paddingLeft: '2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <div style={{ background: '#EEF2FF', color: '#4F46E5', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.1rem' }}>
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: '600', color: '#1E293B', fontSize: '1.05rem' }}>{user.name}</div>
                            <div style={{ fontSize: '0.85rem', color: '#64748B' }}>{user.total} Total Tasks</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{ background: '#FFF7ED', color: '#D97706', padding: '6px 16px', borderRadius: '20px', fontWeight: '700', fontSize: '0.9rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                          {user.pending}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{
                          background: user.overdue > 0 ? '#FEF2F2' : '#F1F5F9',
                          color: user.overdue > 0 ? '#DC2626' : '#94A3B8',
                          padding: '6px 16px', borderRadius: '20px', fontWeight: '700', fontSize: '0.9rem',
                          boxShadow: user.overdue > 0 ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'
                        }}>
                          {user.overdue}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{ background: '#F0FDF4', color: '#166534', padding: '6px 16px', borderRadius: '20px', fontWeight: '700', fontSize: '0.9rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                          {user.done}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button style={{
                          background: 'white', border: '1px solid #E2E8F0', color: '#4F46E5',
                          padding: '0.5rem 1.2rem', borderRadius: '8px', fontWeight: '600', cursor: 'pointer',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                        }}>
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* === TAMPILAN 2: DETAIL TASKS PER USER === */}
        {selectedAssignee && (
          <div className="fade-in-animation">

            {/* 1. OVERDUE SECTION */}
            {userOverdue.length > 0 && (
              <div style={{ marginBottom: '3rem' }}>
                <h3 style={{ marginBottom: '1rem', color: '#DC2626', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  🚨 Overdue ({userOverdue.length})
                </h3>
                <div className="table-container" style={{ border: '1px solid #FECaca' }}>
                  <table className="custom-table">
                    <thead>
                      <tr style={{ background: '#FEF2F2' }}>
                        <th>Task</th>
                        <th>Deadline</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {userOverdue.slice((pageOverdue - 1) * itemsPerPage, pageOverdue * itemsPerPage).map(task => (
                        <tr key={task.id}>
                          <td>
                            <div style={{ fontWeight: '600' }} title={task.title}>{truncateText(task.title)}</div>
                            <small style={{ color: '#EF4444' }}>Late by {calculateDuration(task.deadline, new Date().toISOString())}</small>
                          </td>
                          <td style={{ fontWeight: 'bold', color: '#DC2626' }}>{formatDate(task.deadline)}</td>
                          <td><span style={{ background: '#FEE2E2', color: '#991B1B', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700' }}>Late</span></td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                              <button onClick={() => setViewTask(task)} style={{ border: 'none', background: '#EFF6FF', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} title="View Details">👁️</button>
                              <button onClick={() => openEditModal(task)} style={{ border: 'none', background: '#F0F9FF', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} title="Edit">✏️</button>
                              <button onClick={() => handleDelete(task.id)} style={{ border: 'none', background: '#FEF2F2', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} title="Delete">🗑️</button>
                              <button onClick={() => toggleStatus(task)} style={{ border: 'none', background: '#DCFCE7', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} title={task.status === 'Done' ? "Mark as Undone" : "Mark as Done"}>✅</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <Pagination
                    currentPage={pageOverdue}
                    totalItems={userOverdue.length}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setPageOverdue}
                    uniqueId="overdue"
                  />
                </div>
              </div>
            )}

            {/* 2. PENDING SECTION */}
            <h3 style={{ marginBottom: '1rem', color: '#D97706', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              ⏳ Ongoing / Pending ({userPending.length})
            </h3>
            <div className="table-container" style={{ marginBottom: '3rem' }}>
              <table className="custom-table">
                <thead>
                  <tr style={{ background: '#FFF7ED' }}>
                    <th>Task</th>

                    <th>Deadline</th>
                    <th>Duration</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {userPending.length > 0 ? userPending.slice((pagePending - 1) * itemsPerPage, pagePending * itemsPerPage).map(task => (
                    <tr key={task.id}>
                      <td>
                        <div style={{ fontWeight: '600' }} title={task.title}>{truncateText(task.title)}</div>

                      </td>

                      <td>{formatDate(task.deadline)}</td>
                      <td><span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#4F46E5', background: '#EEF2FF', padding: '4px 8px', borderRadius: '6px' }}>⏱ {calculateDuration(task.createdAt || task.created_at, task.deadline)}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <button onClick={() => setViewTask(task)} style={{ border: 'none', background: '#EFF6FF', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} title="View Details">👁️</button>
                          <button onClick={() => openEditModal(task)} style={{ border: 'none', background: '#F0F9FF', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} title="Edit">✏️</button>
                          <button onClick={() => handleDelete(task.id)} style={{ border: 'none', background: '#FEF2F2', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} title="Delete">🗑️</button>
                          <button onClick={() => toggleStatus(task)} style={{ border: 'none', background: '#DCFCE7', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} title={task.status === 'Done' ? "Mark as Undone" : "Mark as Done"}>✅</button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan="4" style={{ textAlign: 'center', padding: '1.5rem', color: '#94A3B8' }}>No pending tasks. Great job!</td></tr>
                  )}
                </tbody>
              </table>
              <Pagination
                currentPage={pagePending}
                totalItems={userPending.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setPagePending}
                uniqueId="pending"
              />
            </div>

            {/* 3. DONE SECTION */}
            <h3 style={{ marginBottom: '1rem', color: '#166534', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              ✅ History / Done ({userDone.length})
            </h3>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr style={{ background: '#F0FDF4' }}>
                    <th>Task</th>
                    <th>Deadline</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {userDone.length > 0 ? userDone.slice((pageDone - 1) * itemsPerPage, pageDone * itemsPerPage).map(task => (
                    <tr key={task.id} style={{ opacity: 0.6 }}>
                      <td style={{ textDecoration: 'line-through' }} title={task.title}>{truncateText(task.title)}</td>
                      <td>{formatDate(task.deadline)}</td>
                      <td><span className="badge badge-done">Done</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <button onClick={() => setViewTask(task)} style={{ border: 'none', background: '#EFF6FF', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} title="View Details">👁️</button>
                          <button onClick={() => openEditModal(task)} style={{ border: 'none', background: '#F0F9FF', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} title="Edit">✏️</button>
                          <button onClick={() => handleDelete(task.id)} style={{ border: 'none', background: '#FEF2F2', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} title="Delete">🗑️</button>
                          <button onClick={() => toggleStatus(task)} style={{ border: 'none', background: '#DCFCE7', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} title={task.status === 'Done' ? "Mark as Undone" : "Mark as Done"}>✅</button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan="4" style={{ textAlign: 'center', padding: '1.5rem', color: '#94A3B8' }}>No history yet.</td></tr>
                  )}
                </tbody>
              </table>
              <Pagination
                currentPage={pageDone}
                totalItems={userDone.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setPageDone}
                uniqueId="done"
              />
            </div>

          </div>
        )}
      </div>

      {/* MODAL (TIDAK BERUBAH) */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div style={{ background: 'white', padding: '2rem', borderRadius: '16px', width: '90%', maxWidth: '500px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>{isEditing ? 'Edit Task' : 'Assign New Task'}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>Task Title</label>
                <input className="form-input" required value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} placeholder="e.g. Fix Server Bug" />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>Assign To (Name)</label>
                <UserSearchSelect
                  users={users}
                  value={newTask.assignee}
                  onChange={(val) => setNewTask({ ...newTask, assignee: val })}
                  placeholder="Select or search a user..."
                />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>Deadline</label>
                <input type="date" className="form-input" required value={newTask.deadline} onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })} />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>Priority</label>
                <select
                  className="form-input"
                  value={newTask.priority}
                  onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                  style={{
                    borderLeft: `5px solid ${newTask.priority === 'High' ? '#EF4444' : newTask.priority === 'Medium' ? '#F59E0B' : '#10B981'}`,
                    fontWeight: '600',
                    color: '#334155'
                  }}
                >
                  <option value="Low" style={{ color: '#166534', fontWeight: 'bold' }}>🟢 Low</option>
                  <option value="Medium" style={{ color: '#B45309', fontWeight: 'bold' }}>🟠 Medium</option>
                  <option value="High" style={{ color: '#991B1B', fontWeight: 'bold' }}>🔴 High</option>
                </select>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>Description (Optional)</label>
                <textarea className="form-input" rows="2" value={newTask.description} onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}></textarea>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Assign Task</button>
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
        message="Are you sure you want to permanently delete this task? This action cannot be undone."
      />

      {/* Detail Modal */}
      <TaskDetailModal
        isOpen={!!viewTask}
        onClose={() => setViewTask(null)}
        task={viewTask}
      />
    </div>
  );
};

export default Dashboard_Admin;