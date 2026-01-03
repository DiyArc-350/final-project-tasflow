import React, { useState, useEffect } from 'react';
import './App.css';
import { Toaster } from 'react-hot-toast';

// 1. Import komponen Routing
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';

// Import komponen halaman
import Landing_Page from './components/Landing_Page';
import Login_Page from './components/Login_Page';
import Register_Page from './components/Register_Page';
import Dashboard_Admin from './components/Dashboard_Admin';
import Dashboard_User from './components/Dashboard_User';
import Dashboard_SuperAdmin from './components/Dashboard_SuperAdmin';
import About_Page from './components/About_Page';
import { projectAPI, authAPI } from './services/api'; // Import API Service

function App() {
  const navigate = useNavigate(); // Hook untuk pindah halaman via kodingan

  // State Data (User & Tasks)
  const [userRole, setUserRole] = useState(null);
  const [currentUserName, setCurrentUserName] = useState('');
  const [isLoading, setIsLoading] = useState(true); // Loading state for auth check

  // STATE Tasks (kosongkan default, kita ambil dari API)
  const [tasks, setTasks] = useState([]);

  // FUNCTION: Ambil data tasks dari Backend
  const fetchTasks = async () => {
    try {
      console.log('[App] Fetching tasks from API...');
      const data = await projectAPI.getTasks();
      console.log('[App] Tasks fetched:', data.length, 'tasks');
      setTasks(data);
    } catch (error) {
      console.error('[App] Failed to fetch tasks:', error);
      // toast.error('Failed to load tasks'); // Optional
    }
  };

  // EFFECT: Fetch tasks saat app load / user login
  useEffect(() => {
    if (userRole) {
      fetchTasks();
    }
  }, [userRole]);

  // EFFECT: Check if user is already logged in (Persistence)
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('access_token');
      const userInfoStr = localStorage.getItem('user_info');

      if (token) {
        try {
          // Verify token validity with backend
          console.log('[App] Verifying session with backend...');
          const userInfo = await authAPI.me();
          console.log('[App] Session verified:', userInfo);
          setUserRole(userInfo.role);
          setCurrentUserName(userInfo.username);

          // Update local storage with fresh info
          localStorage.setItem('user_info', JSON.stringify(userInfo));
        } catch (e) {
          console.error('[App] Session verification failed:', e);
          // If verification fails (e.g. 401), handleResponse in api.js will handle redirect
          // But we should also clear state here just in case
          setUserRole(null);
          setCurrentUserName('');
          localStorage.removeItem('access_token');
          localStorage.removeItem('user_info');
        }
      }
      setIsLoading(false); // Auth check complete
    };
    checkAuth();
  }, []);

  // --- CRUD FUNCTIONS (Connected to API) ---
  const handleAddTask = async (newTask) => {
    try {
      console.log('[App] Adding new task:', newTask);
      const createdTask = await projectAPI.createTask(newTask);
      console.log('[App] Task created successfully:', createdTask);
      setTasks([...tasks, createdTask]);
      return createdTask;
    } catch (error) {
      console.error('[App] Failed to add task:', error);
      throw error;
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await projectAPI.deleteTask(id);
      setTasks(tasks.filter(t => t.id !== id));
    } catch (error) {
      console.error("Failed to delete task:", error);
      throw error;
    }
  };

  const handleUpdateTask = async (updatedTask) => {
    try {
      console.log('[App] Updating task:', updatedTask.id, updatedTask);
      const result = await projectAPI.updateTask(updatedTask.id, updatedTask);
      console.log('[App] Task updated successfully:', result);
      setTasks(tasks.map(t => t.id === updatedTask.id ? result : t));
    } catch (error) {
      console.error('[App] Failed to update task:', error);
      throw error;
    }
  };

  // --- NAVIGASI BARU (Pake navigate) ---
  const handleLoginSuccess = (role) => {
    console.log('Login successful! Role:', role);
    setUserRole(role);
    const userInfo = JSON.parse(localStorage.getItem('user_info') || '{}');
    setCurrentUserName(userInfo.username);

    if (role === 'superadmin') {
      navigate('/superadmin'); // Pindah ke URL /superadmin
    } else if (role === 'user') {
      navigate('/user'); // Pindah ke URL /user
    } else {
      navigate('/admin'); // Pindah ke URL /admin
    }
  };

  const handleLogout = () => {
    console.log('[App] Logging out...');
    // Clear localStorage
    authAPI.logout();
    // Clear state
    setUserRole(null);
    setCurrentUserName('');
    setTasks([]);
    // Navigate to login
    navigate('/login');
  };

  // --- PROTECTED ROUTE WRAPPER ---
  // Agar user gak bisa nembak langsung ke /admin kalau belum login
  const ProtectedRoute = ({ children, allowedRole }) => {
    if (!userRole) return <Navigate to="/login" />;
    if (allowedRole && userRole !== allowedRole) return <Navigate to="/" />;
    return children;
  };

  // Show loading screen while checking authentication
  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <h2>Loading...</h2>
          <p>Please wait</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Toaster position="top-center" reverseOrder={false} />

      {/* DEFINISI URL / ENDPOINTS DISINI */}
      <Routes>

        {/* 1. Landing Page (http://localhost:5173/) */}
        <Route path="/" element={
          <Landing_Page
            onLoginClick={() => navigate('/login')}
            onAboutClick={() => navigate('/about')}
          />
        } />

        {/* 2. About Page (http://localhost:5173/about) */}
        <Route path="/about" element={
          <About_Page onBackClick={() => navigate('/')} />
        } />

        {/* 3. Login Page (http://localhost:5173/login) */}
        <Route path="/login" element={
          userRole ? (
            <Navigate to={userRole === 'superadmin' ? '/superadmin' : userRole === 'admin' ? '/admin' : '/user'} />
          ) : (
            <Login_Page
              onBackClick={() => navigate('/')}
              onLoginSuccess={handleLoginSuccess}
              onRegisterClick={() => navigate('/register')}
            />
          )
        } />

        {/* 4. Register Page (http://localhost:5173/register) */}
        <Route path="/register" element={
          userRole ? (
            <Navigate to={userRole === 'superadmin' ? '/superadmin' : userRole === 'admin' ? '/admin' : '/user'} />
          ) : (
            <Register_Page
              onBackToLogin={() => navigate('/login')}
            />
          )
        } />

        {/* 5. Dashboard SuperAdmin (http://localhost:5173/superadmin) */}
        <Route path="/superadmin" element={
          <ProtectedRoute allowedRole="superadmin">
            <Dashboard_SuperAdmin
              currentUserName={currentUserName}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        } />

        {/* 6. Dashboard Admin (http://localhost:5173/admin) */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRole="admin">
            <Dashboard_Admin
              tasks={tasks}
              currentUserName={currentUserName}
              currentUserId={userRole && localStorage.getItem('user_info') ? JSON.parse(localStorage.getItem('user_info')).id : null}
              onAddTask={handleAddTask}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        } />

        {/* 7. Dashboard User (http://localhost:5173/user) */}
        <Route path="/user" element={
          <ProtectedRoute allowedRole="user">
            <Dashboard_User
              tasks={tasks}
              currentUserName={currentUserName}
              currentUserId={userRole && localStorage.getItem('user_info') ? JSON.parse(localStorage.getItem('user_info')).id : null}
              onAddTask={handleAddTask}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        } />

        {/* Fallback: Kalau ngetik url ngawur, balikin ke home */}
        <Route path="*" element={<Navigate to="/" />} />

      </Routes>
    </div>
  );
}

export default App;