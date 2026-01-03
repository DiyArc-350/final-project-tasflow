// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const PROJECT_API_URL = import.meta.env.VITE_PROJECT_API_URL || '/api';

// Helper function to get token from localStorage
const getToken = () => localStorage.getItem('access_token');

// Helper function to handle API errors
const handleResponse = async (response) => {
    if (!response.ok) {
        if (response.status === 401) {
            // Auto-logout on 401 Unauthorized
            console.warn('[API] 401 Unauthorized - Logging out...');
            localStorage.removeItem('access_token');
            localStorage.removeItem('user_info');
            window.location.href = '/login';
            throw new Error('Session expired. Please login again.');
        }

        const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
        throw new Error(error.detail || 'Request failed');
    }
    return response.json();
};

// Auth API
export const authAPI = {
    // Register new user
    register: async (username, email, password, role = 'user') => {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password, role })
        });
        return handleResponse(response);
    },

    // Login
    login: async (email, password) => {
        const formData = new URLSearchParams();
        formData.append('username', email);
        formData.append('password', password);

        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: formData
        });
        const data = await handleResponse(response);

        // Store token
        localStorage.setItem('access_token', data.access_token);
        return data;
    },

    // Get current user info
    me: async () => {
        const token = getToken();
        if (!token) throw new Error('No token found');

        const response = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return handleResponse(response);
    },

    // Logout
    logout: async () => {
        const token = getToken();
        if (token) {
            try {
                await fetch(`${API_BASE_URL}/auth/logout`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
            } catch (error) {
                console.error("Logout failed:", error);
            }
        }
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_info');
    },

    // Get all users (for Admin dropdown)
    getUsers: async () => {
        const token = getToken();
        const response = await fetch(`${API_BASE_URL}/auth/users`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return handleResponse(response);
    },

    // --- SUPERADMIN ENDPOINTS ---

    // Get all users including admins (superadmin only)
    getAllUsers: async () => {
        const token = getToken();
        const response = await fetch(`${API_BASE_URL}/auth/all-users`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return handleResponse(response);
    },

    // Create new user or admin (superadmin only)
    createUser: async (userData) => {
        const token = getToken();
        const response = await fetch(`${API_BASE_URL}/auth/admin/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(userData)
        });
        return handleResponse(response);
    },

    // Update user (superadmin only)
    updateUser: async (userId, updates) => {
        const token = getToken();
        const response = await fetch(`${API_BASE_URL}/auth/admin/users/${userId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(updates)
        });
        return handleResponse(response);
    },

    // Delete user (superadmin only)
    deleteUser: async (userId) => {
        const token = getToken();
        const response = await fetch(`${API_BASE_URL}/auth/admin/users/${userId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return handleResponse(response);
    },

    // Update password (all authenticated users)
    updatePassword: async (currentPassword, newPassword) => {
        const token = getToken();
        const response = await fetch(`${API_BASE_URL}/auth/password`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                current_password: currentPassword,
                new_password: newPassword
            })
        });
        return handleResponse(response);
    }
};

// Project/Task API
export const projectAPI = {
    // Get all tasks
    getTasks: async () => {
        const token = getToken();
        const response = await fetch(`${PROJECT_API_URL}/tasks`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return handleResponse(response);
    },

    // Create task
    createTask: async (task) => {
        const token = getToken();
        const response = await fetch(`${PROJECT_API_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(task)
        });
        return handleResponse(response);
    },

    // Update task
    updateTask: async (taskId, updates) => {
        const token = getToken();
        const response = await fetch(`${PROJECT_API_URL}/tasks/${taskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(updates)
        });
        return handleResponse(response);
    },

    // Delete task
    deleteTask: async (taskId) => {
        const token = getToken();
        const response = await fetch(`${PROJECT_API_URL}/tasks/${taskId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return handleResponse(response);
    }
};
