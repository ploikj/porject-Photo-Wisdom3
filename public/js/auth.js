/**
 * Authentication Handler
 */

class AuthManager {
    constructor() {
        this.currentUserKey = 'pc_current_user';
        this.tokenKey = 'pc_auth_token';
    }

    async login(username, password) {
        const result = await api.login(username, password);
        if (result.success) {
            this.setCurrentUser(result.user, result.token);
            return { success: true, user: result.user };
        }
        return result;
    }

    async logout() {
        try {
            await fetch('/api/logout', { method: 'POST' });
        } catch (e) {
            // Ignore network error during logout cleanup
        }
        localStorage.removeItem('user_token');
        localStorage.removeItem('user');
        localStorage.removeItem(this.currentUserKey);
        localStorage.removeItem(this.tokenKey);
        window.location.href = 'login.html';
    }

    setCurrentUser(user, token) {
        localStorage.setItem(this.currentUserKey, JSON.stringify(user));
        if (token) {
            localStorage.setItem(this.tokenKey, token);
        }
    }

    getToken() {
        return localStorage.getItem(this.tokenKey);
    }

    getCurrentUser() {
        return JSON.parse(localStorage.getItem(this.currentUserKey));
    }

    isAuthenticated() {
        return !!this.getCurrentUser() && !!this.getToken();
    }

    requireAuth() {
        if (!this.isAuthenticated()) {
            localStorage.removeItem(this.currentUserKey);
            localStorage.removeItem(this.tokenKey);
            window.location.href = 'login.html';
        }
    }
}

const auth = new AuthManager();
