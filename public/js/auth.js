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

    // Google Login Handler
    async googleLogin(credentialResponse) {
        try {
            // Decode JWT (Client-side for prototype)
            const payload = JSON.parse(atob(credentialResponse.credential.split('.')[1]));

            const userData = {
                username: payload.email.split('@')[0], // Use email prefix as username
                email: payload.email,
                name: payload.name,
                avatar: payload.picture,
                google_id: payload.sub
            };

            const res = await api.googleAuth(userData);
            if (res.success) {
                this.setCurrentUser(res.user, res.token);
                return { success: true };
            } else {
                return { success: false, message: res.message };
            }
        } catch (e) {
            console.error(e);
            return { success: false, message: 'Google Login Error' };
        }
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
