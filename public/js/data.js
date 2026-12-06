/**
 * API Handler (Replaces direct mock data)
 */
const API_BASE = '/api';

class ApiClient {
    async request(endpoint, options = {}) {
        const headers = new Headers(options.headers || {});
        const token = localStorage.getItem('pc_auth_token');
        if (token && !headers.has('Authorization')) {
            headers.set('Authorization', `Bearer ${token}`);
        }
        if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
            headers.set('Content-Type', 'application/json');
        }

        const res = await fetch(`${API_BASE}${endpoint}`, {
            ...options,
            headers
        });

        let data = null;
        try {
            data = await res.json();
        } catch {
            data = null;
        }

        if (res.status === 403 && data && data.banned && endpoint !== '/login' && endpoint !== '/auth/google') {
            localStorage.removeItem('pc_current_user');
            localStorage.removeItem('pc_auth_token');
            fetch(`${API_BASE}/logout`, { method: 'POST' }).catch(() => {});
            alert(data.message || 'Your account has been banned.');
            window.location.href = 'login.html';
        } else if (res.status === 401 && endpoint !== '/login' && endpoint !== '/auth/google' && localStorage.getItem('pc_current_user')) {
            localStorage.removeItem('pc_current_user');
            localStorage.removeItem('pc_auth_token');
            alert('Session expired. Please login again.');
            window.location.href = 'login.html';
        }

        return { res, data };
    }

    async login(username, password) {
        try {
            const { data } = await this.request('/login', {
                method: 'POST',
                body: JSON.stringify({ username, password })
            });
            return data || { success: false, message: 'Server error' };
        } catch (e) {
            console.error(e);
            return { success: false, message: 'Server error' };
        }
    }

    async googleAuth(userData) {
        try {
            const { data } = await this.request('/auth/google', {
                method: 'POST',
                body: JSON.stringify(userData)
            });
            return data || { success: false, message: 'Server error' };
        } catch (e) {
            console.error(e);
            return { success: false, message: 'Server error' };
        }
    }

    async register(username, password, name) {
        try {
            const { data } = await this.request('/register', {
                method: 'POST',
                body: JSON.stringify({ username, password, name })
            });
            return data || { success: false, message: 'Server error' };
        } catch (e) {
            console.error(e);
            return { success: false, message: 'Server error' };
        }
    }

    async getPhotos(username) {
        let url = '/photos';
        if (username) url += `?username=${encodeURIComponent(username)}`;
        const { data } = await this.request(url);
        return data;
    }

    async likePhoto(id, username) {
        const { data } = await this.request(`/photos/${encodeURIComponent(id)}/like`, {
            method: 'POST',
            body: JSON.stringify({ username })
        });
        return data;
    }

    async getTopics(username) {
        let url = '/topics';
        if (username) {
            url += `?username=${encodeURIComponent(username)}`;
        }
        const { data } = await this.request(url);
        return data;
    }

    async getAdminStats() {
        const { res, data } = await this.request('/admin/stats');
        if (!res.ok) throw new Error((data && data.message) || 'Failed to load admin stats');
        return data;
    }

    async getUsers() {
        const { res, data } = await this.request('/users');
        if (!res.ok) throw new Error((data && data.message) || 'Failed to load users');
        return data;
    }

    async getUserProfile(username) {
        const { res, data } = await this.request(`/users/${encodeURIComponent(username)}`);
        if (res.status === 404) return null;
        if (!res.ok) throw new Error((data && data.message) || 'Failed to load user profile');
        return data;
    }

    async getPhotoById(id) {
        const { res, data } = await this.request(`/photos/${encodeURIComponent(id)}`);
        if (!res.ok) return null;
        return data;
    }

    async addComment(photoId, text, username, parentId = null) {
        const { data } = await this.request(`/photos/${encodeURIComponent(photoId)}/comments`, {
            method: 'POST',
            body: JSON.stringify({ text, user: username, parentId })
        });
        return data;
    }

    // Upload with File (FormData)
    async uploadPhotoFile(formData) {
        const { data } = await this.request('/photos', {
            method: 'POST',
            body: formData
        });
        return data;
    }

    async deletePhoto(id, username) {
        const { data } = await this.request(`/photos/${encodeURIComponent(id)}`, {
            method: 'DELETE',
            body: JSON.stringify({ username })
        });
        return data;
    }

    async deleteTopic(id, username) {
        const { data } = await this.request(`/topics/${encodeURIComponent(id)}`, {
            method: 'DELETE',
            body: JSON.stringify({ username })
        });
        return data;
    }

    async updatePhoto(id, caption, username) {
        const { data } = await this.request(`/photos/${encodeURIComponent(id)}`, {
            method: 'PUT',
            body: JSON.stringify({ caption, username })
        });
        return data;
    }

    async updateTopic(id, title, username) {
        const { data } = await this.request(`/topics/${encodeURIComponent(id)}`, {
            method: 'PUT',
            body: JSON.stringify({ title, username })
        });
        return data;
    }

    async createTopic(title, category, username) {
        const { data } = await this.request('/topics', {
            method: 'POST',
            body: JSON.stringify({ title, category, username })
        });
        return data;
    }

    async getTopicById(id) {
        const { res, data } = await this.request(`/topics/${encodeURIComponent(id)}`);
        if (!res.ok) return null;
        return data;
    }

    async getTopicComments(id) {
        const { data } = await this.request(`/topics/${encodeURIComponent(id)}/comments`);
        return data;
    }

    async addTopicComment(id, text, username) {
        const { data } = await this.request(`/topics/${encodeURIComponent(id)}/comments`, {
            method: 'POST',
            body: JSON.stringify({ text, username })
        });
        return data;
    }
    async updateComment(id, text, username) {
        const { data } = await this.request(`/comments/${encodeURIComponent(id)}`, {
            method: 'PUT',
            body: JSON.stringify({ text, username })
        });
        return data;
    }

    async updateTopicComment(id, text, username) {
        const { data } = await this.request(`/topic-comments/${encodeURIComponent(id)}`, {
            method: 'PUT',
            body: JSON.stringify({ text, username })
        });
        return data;
    }
    async updateUserRole(username, role, requesterUsername) {
        const { data } = await this.request(`/users/${encodeURIComponent(username)}/role`, {
            method: 'PUT',
            body: JSON.stringify({ role, requesterUsername })
        });
        return data;
    }

    async updateUserProfile(username, formData) {
        const { data } = await this.request(`/users/${encodeURIComponent(username)}`, {
            method: 'PUT',
            body: formData
        });
        return data;
    }

    async deleteUser(username, requesterUsername) {
        const { data } = await this.request(`/users/${encodeURIComponent(username)}`, {
            method: 'DELETE',
            body: JSON.stringify({ requesterUsername })
        });
        return data;
    }

    async banUser(username, requesterUsername) {
        const { data } = await this.request(`/users/${encodeURIComponent(username)}/ban`, {
            method: 'PUT',
            body: JSON.stringify({ requesterUsername })
        });
        return data;
    }

    async deleteComment(id, username) {
        const { data } = await this.request(`/comments/${encodeURIComponent(id)}`, {
            method: 'DELETE',
            body: JSON.stringify({ username })
        });
        return data;
    }

    async deleteTopicComment(id, username) {
        const { data } = await this.request(`/topic-comments/${encodeURIComponent(id)}`, {
            method: 'DELETE',
            body: JSON.stringify({ username })
        });
        return data;
    }

    // Events
    async getEvents() {
        const { data } = await this.request('/events');
        return data;
    }

    async createEvent(formData) {
        const { data } = await this.request('/events', {
            method: 'POST',
            body: formData
        });
        return data;
    }

    async deleteEvent(id, username) {
        const { data } = await this.request(`/events/${encodeURIComponent(id)}`, {
            method: 'DELETE',
            body: JSON.stringify({ username })
        });
        return data;
    }

    async getEventById(id) {
        const { res, data } = await this.request(`/events/${encodeURIComponent(id)}`);
        if (!res.ok) return null;
        return data;
    }

    async updateEvent(id, formData) {
        const { data } = await this.request(`/events/${encodeURIComponent(id)}`, {
            method: 'PUT',
            body: formData
        });
        return data;
    }
}

const api = new ApiClient();
