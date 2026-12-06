const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const mysql = require('mysql2/promise');
const crypto = require('crypto');
const { loadEnvFile, hashPassword, verifyPassword } = require('./lib/security');

const app = express();
const PORT = 3000;
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

loadEnvFile(path.join(__dirname, '.env'));

const SUPERB_ADMIN = process.env.SUPERB_ADMIN_USERNAME || 'admin';

// --- MySQL Connection Pool (Lazy Init) ---
let pool;

const DB_CONFIG = {
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'photo_community',
    waitForConnections: true,
    connectionLimit: 10,
    multipleStatements: true
};

function loadOrCreateAuthSecret() {
    if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.trim()) {
        return process.env.AUTH_SECRET.trim();
    }
    const secretPath = path.join(__dirname, '.auth_secret');
    try {
        if (fs.existsSync(secretPath)) {
            const existing = fs.readFileSync(secretPath, 'utf8').trim();
            if (existing.length >= 32) return existing;
        }
        const generated = crypto.randomBytes(32).toString('hex');
        fs.writeFileSync(secretPath, generated, { mode: 0o600 });
        return generated;
    } catch {
        return crypto.randomBytes(32).toString('hex');
    }
}

const AUTH_SECRET = loadOrCreateAuthSecret();

function sanitizeUser(user) {
    if (!user) return null;
    const { password, email, google_id, ...safeUser } = user;
    return safeUser;
}

function signAuthToken(user) {
    const payload = Buffer.from(JSON.stringify({
        id: user.id,
        username: user.username,
        exp: Date.now() + TOKEN_TTL_MS
    })).toString('base64url');
    const signature = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
    return `${payload}.${signature}`;
}

function verifyAuthToken(token) {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;

    const [payload, signature] = parts;
    const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
        return null;
    }

    try {
        const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
        if (!decoded || !decoded.username || !decoded.exp || decoded.exp < Date.now()) {
            return null;
        }
        return decoded;
    } catch {
        return null;
    }
}

function parseCookies(cookieHeader) {
    const cookies = {};
    if (!cookieHeader) return cookies;
    cookieHeader.split(';').forEach(part => {
        const idx = part.indexOf('=');
        if (idx === -1) return;
        const key = part.slice(0, idx).trim();
        const val = part.slice(idx + 1).trim();
        try {
            cookies[key] = decodeURIComponent(val);
        } catch {
            cookies[key] = val;
        }
    });
    return cookies;
}

function extractToken(req) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7).trim();
    }
    const cookies = parseCookies(req.headers.cookie);
    return cookies.pc_token || null;
}

function setAuthCookie(res, token) {
    const maxAgeSec = Math.floor(TOKEN_TTL_MS / 1000);
    res.setHeader('Set-Cookie', `pc_token=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}`);
}

function clearAuthCookie(res) {
    res.setHeader('Set-Cookie', 'pc_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
}

async function authenticateRequest(req) {
    const token = extractToken(req);
    const decoded = verifyAuthToken(token);
    if (!decoded) {
        return { status: 401, message: 'Authentication required' };
    }
    if (!pool) {
        return { status: 503, message: 'Database not ready' };
    }

    const [users] = await pool.query(
        'SELECT id, username, name, role, avatar, is_banned FROM users WHERE username = ?',
        [decoded.username]
    );
    if (users.length === 0) {
        return { status: 401, message: 'User not found' };
    }

    const user = users[0];
    if (user.is_banned) {
        return { status: 403, banned: true, message: 'Your account has been banned.' };
    }

    return { user };
}

async function requireAuth(req, res, next) {
    try {
        const result = await authenticateRequest(req);
        if (result.status) {
            return res.status(result.status).json({
                success: false,
                banned: !!result.banned,
                message: result.message
            });
        }
        req.authUser = result.user;
        next();
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
}

async function requireAdmin(req, res, next) {
    try {
        const result = await authenticateRequest(req);
        if (result.status) {
            return res.status(result.status).json({
                success: false,
                banned: !!result.banned,
                message: result.message
            });
        }
        if (result.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Unauthorized: Admins only' });
        }
        req.authUser = result.user;
        next();
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
}

async function requireAdminPage(req, res, next) {
    try {
        const result = await authenticateRequest(req);
        if (result.status === 401) {
            return res.redirect('/login.html');
        }
        if (result.status) {
            return res.status(result.status).send(result.message);
        }
        if (result.user.role !== 'admin') {
            return res.status(403).send('Access Denied: Admins only.');
        }
        req.authUser = result.user;
        next();
    } catch (e) {
        res.status(500).send('Server error');
    }
}

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.get(['/admin-dashboard', '/admin-dashboard.html'], requireAdminPage, (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'admin-dashboard.html'));
});
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'views')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

async function initDB() {
    let retries = 5;
    while (retries > 0) {
        try {
            console.log(`Initializing Database (Host: ${DB_CONFIG.host})... Attempt ${6 - retries}/5`);

            // 1. Connect without Database to Create it (if needed)
            // Note: In Docker Main MySQL container usually creates DB via env vars, but this safety check doesn't hurt.
            // However, connecting to '127.0.0.1' vs 'db' container needs care.

            const connection = await mysql.createConnection({
                host: DB_CONFIG.host,
                user: DB_CONFIG.user,
                password: DB_CONFIG.password
            });

            await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_CONFIG.database}\``);
            await connection.end();

            // 2. Main Pool with Database
            pool = mysql.createPool(DB_CONFIG);

            // 3. Create Tables
            const sql = fs.readFileSync(path.join(__dirname, 'scripts', 'database.sql'), 'utf8');
            const setupConn = await pool.getConnection();
            await setupConn.query(sql);

            // Migration: Add camera and lens columns if missing
            try {
                const [cols] = await setupConn.query("SHOW COLUMNS FROM photos LIKE 'camera'");
                if (cols.length === 0) {
                    console.log('Migrating: Adding camera/lens columns to photos...');
                    await setupConn.query("ALTER TABLE photos ADD COLUMN camera VARCHAR(255), ADD COLUMN lens VARCHAR(255)");
                }

                const [eventCols] = await setupConn.query("SHOW COLUMNS FROM events LIKE 'link_url'");
                if (eventCols.length === 0) {
                    console.log('Migrating: Adding link_url column to events...');
                    await setupConn.query("ALTER TABLE events ADD COLUMN link_url VARCHAR(255)");
                }

                const [userCols] = await setupConn.query("SHOW COLUMNS FROM users LIKE 'email'");
                if (userCols.length === 0) {
                    console.log('Migrating: Adding email/google_id columns to users...');
                    await setupConn.query("ALTER TABLE users ADD COLUMN email VARCHAR(255), ADD COLUMN google_id VARCHAR(255)");
                }

                // Migration: Ensure photos.user_id foreign key uses ON DELETE CASCADE
                const [photoFkRows] = await setupConn.query(`
                    SELECT rc.CONSTRAINT_NAME, rc.DELETE_RULE
                    FROM information_schema.REFERENTIAL_CONSTRAINTS rc
                    JOIN information_schema.KEY_COLUMN_USAGE kcu
                      ON rc.CONSTRAINT_SCHEMA = kcu.CONSTRAINT_SCHEMA
                     AND rc.CONSTRAINT_NAME = kcu.CONSTRAINT_NAME
                    WHERE rc.CONSTRAINT_SCHEMA = ?
                      AND rc.TABLE_NAME = 'photos'
                      AND kcu.COLUMN_NAME = 'user_id'
                      AND rc.REFERENCED_TABLE_NAME = 'users'
                `, [DB_CONFIG.database]);
                for (const fk of photoFkRows) {
                    if (fk.DELETE_RULE !== 'CASCADE') {
                        console.log(`Migrating: Updating photos foreign key ${fk.CONSTRAINT_NAME} to ON DELETE CASCADE...`);
                        await setupConn.query(`ALTER TABLE photos DROP FOREIGN KEY \`${fk.CONSTRAINT_NAME}\``);
                        await setupConn.query("ALTER TABLE photos ADD CONSTRAINT fk_photos_user_cascade FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE");
                    }
                }

                // Migration: Hash any legacy plaintext passwords
                const [legacyUsers] = await setupConn.query(
                    "SELECT id, password FROM users WHERE password IS NOT NULL AND password NOT LIKE 'scrypt$%'"
                );
                if (legacyUsers.length > 0) {
                    console.log(`Migrating: Hashing ${legacyUsers.length} legacy password(s)...`);
                    for (const u of legacyUsers) {
                        await setupConn.query('UPDATE users SET password = ? WHERE id = ?', [hashPassword(u.password), u.id]);
                    }
                }
            } catch (e) {
                console.log('Migration check skipped:', e.message);
            }

            setupConn.release();

            console.log('Database initialized successfully.');
            return; // Success
        } catch (err) {
            console.error('Database Initialization Failed:', err.message);
            retries--;
            if (retries === 0) {
                console.error('Max retries reached. Exiting.');
                process.exit(1);
            }
            console.log('Retrying in 5 seconds...');
            await new Promise(res => setTimeout(res, 5000));
        }
    }
}

// Initialize immediately
initDB();

// --- Multer Config ---
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');
        cb(null, 'uploads/')
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// --- Routes ---

// Page Routes (Clean URLs)
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'views', 'index.html')));
app.get('/upload', (req, res) => res.sendFile(path.join(__dirname, 'views', 'upload.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'views', 'login.html')));
app.get('/profile', (req, res) => res.sendFile(path.join(__dirname, 'views', 'profile.html')));
app.get('/board', (req, res) => res.sendFile(path.join(__dirname, 'views', 'board.html')));
app.get('/search', (req, res) => res.sendFile(path.join(__dirname, 'views', 'search.html')));
app.get('/photo', (req, res) => res.sendFile(path.join(__dirname, 'views', 'photo.html')));
app.get('/events', (req, res) => res.sendFile(path.join(__dirname, 'views', 'events.html')));
app.get('/event', (req, res) => res.sendFile(path.join(__dirname, 'views', 'event.html')));
app.get('/create-event.html', (req, res) => res.sendFile(path.join(__dirname, 'views', 'create-event.html')));

// API Routes

// Login
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Username and password required' });
    }
    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
        if (rows.length > 0) {
            const dbUser = rows[0];
            let validPassword = verifyPassword(password, dbUser.password);

            // Transparent fallback & upgrade if a legacy plaintext row exists
            if (!validPassword && dbUser.password && !dbUser.password.startsWith('scrypt$') && dbUser.password === password) {
                validPassword = true;
                await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashPassword(password), dbUser.id]);
            }

            if (!validPassword) {
                return res.status(401).json({ success: false, message: 'Invalid credentials' });
            }

            if (dbUser.is_banned) {
                return res.status(403).json({ success: false, banned: true, message: 'Your account has been banned.' });
            }
            const user = sanitizeUser(dbUser);
            const token = signAuthToken(user);
            setAuthCookie(res, token);
            res.json({ success: true, user, token });
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Logout
app.post('/api/logout', (req, res) => {
    clearAuthCookie(res);
    res.json({ success: true });
});

// Register
app.post('/api/register', async (req, res) => {
    const { username, password, name } = req.body;

    if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Username and password required' });
    }

    try {
        // Check if exists
        const [existing] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: 'Username already taken' });
        }

        // Insert
        // Default avatar: ui-avatars with name
        const displayName = name || username;
        const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=random`;
        const hashedPassword = hashPassword(password);

        await pool.query(
            'INSERT INTO users (username, password, name, role, avatar) VALUES (?, ?, ?, ?, ?)',
            [username, hashedPassword, displayName, 'user', avatarUrl]
        );

        res.json({ success: true, message: 'Registration successful' });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Get all photos
app.get('/api/photos', async (req, res) => {
    try {
        const { username } = req.query;
        let query = `
            SELECT p.*, u.username as authorUsername, u.name as authorName, u.avatar as authorAvatar,
            (SELECT COUNT(*) FROM comments c WHERE c.photo_id = p.id) as commentCount
            FROM photos p
            JOIN users u ON p.user_id = u.id
        `;

        const params = [];
        if (username) {
            query += ' WHERE u.username = ?';
            params.push(username);
        }

        query += ' ORDER BY p.created_at DESC';

        const [rows] = await pool.query(query, params);

        // Transform for frontend compatibility (map snake_case DB to camelCase if needed, or adjust frontend)
        // Frontend expects: id, url, caption, likes, comments (array or count?), timestamp (date)
        // Adjusting rows to match frontend expectations strictly:
        const photos = await Promise.all(rows.map(async (row) => {
            // Fetch comments for each photo? Ideally join or separate query. 
            // For feed, we just showed count or last comment?
            // Original mock had comments array. Let's fetch comments to be safe or empty array.
            const [comments] = await pool.query('SELECT * FROM comments WHERE photo_id = ?', [row.id]);
            return {
                id: row.id,
                userId: row.user_id,
                url: row.url,
                caption: row.caption,
                likes: row.likes,
                camera: row.camera,
                lens: row.lens,
                timestamp: row.created_at,
                authorName: row.authorName,
                authorUsername: row.authorUsername,
                authorAvatar: row.authorAvatar,
                comments: comments.map(c => ({ id: c.id, user: c.username, text: c.text, parentId: c.parent_id }))
            };
        }));
        res.json(photos);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Create Photo (Upload)
app.post('/api/photos', requireAuth, upload.single('photo'), async (req, res) => {
    const { caption, camera, lens } = req.body;
    if (!req.file) return res.status(400).json({ success: false, message: 'No file' });

    try {
        const userId = req.authUser.id;
        const url = '/uploads/' + req.file.filename;

        await pool.query(
            'INSERT INTO photos (user_id, url, caption, camera, lens) VALUES (?, ?, ?, ?, ?)',
            [userId, url, caption, camera || null, lens || null]
        );

        res.json({ success: true, message: 'Uploaded' });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Get Single Photo
app.get('/api/photos/:id', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT p.*, u.username as authorUsername, u.name as authorName, u.avatar as authorAvatar
            FROM photos p
            JOIN users u ON p.user_id = u.id
            WHERE p.id = ?
        `, [req.params.id]);

        if (rows.length === 0) return res.status(404).json({ success: false, message: 'Not found' });

        const photo = rows[0];
        const [comments] = await pool.query('SELECT * FROM comments WHERE photo_id = ? ORDER BY created_at ASC', [photo.id]);

        res.json({
            id: photo.id,
            url: photo.url,
            caption: photo.caption,
            likes: photo.likes,
            camera: photo.camera,
            lens: photo.lens,
            timestamp: photo.created_at,
            authorName: photo.authorName,
            authorUsername: photo.authorUsername,
            authorAvatar: photo.authorAvatar,
            comments: comments.map(c => ({ id: c.id, user: c.username, text: c.text, parentId: c.parent_id }))
        });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Add Comment
app.post('/api/photos/:id/comments', requireAuth, async (req, res) => {
    const { text, parentId } = req.body;
    try {
        await pool.query(
            'INSERT INTO comments (photo_id, username, text, parent_id) VALUES (?, ?, ?, ?)',
            [req.params.id, req.authUser.username, text, parentId || null]
        );
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Like Photo (Toggle)
app.post('/api/photos/:id/like', requireAuth, async (req, res) => {
    const username = req.authUser.username;

    try {
        // Check if already liked
        const [likes] = await pool.query('SELECT id FROM photo_likes WHERE photo_id = ? AND username = ?', [req.params.id, username]);
        let isLiked = false;

        if (likes.length > 0) {
            // Unlike
            await pool.query('DELETE FROM photo_likes WHERE photo_id = ? AND username = ?', [req.params.id, username]);
            await pool.query('UPDATE photos SET likes = GREATEST(likes - 1, 0) WHERE id = ?', [req.params.id]);
        } else {
            // Like
            await pool.query('INSERT INTO photo_likes (photo_id, username) VALUES (?, ?)', [req.params.id, username]);
            await pool.query('UPDATE photos SET likes = likes + 1 WHERE id = ?', [req.params.id]);
            isLiked = true;
        }

        const [rows] = await pool.query('SELECT likes FROM photos WHERE id = ?', [req.params.id]);
        res.json({ success: true, likes: rows[0].likes, liked: isLiked });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Delete Photo
app.delete('/api/photos/:id', requireAuth, async (req, res) => {
    try {
        // Check ownership
        const [photos] = await pool.query('SELECT user_id, url FROM photos WHERE id = ?', [req.params.id]);
        if (photos.length === 0) return res.status(404).json({ success: false, message: 'Photo not found' });

        const photo = photos[0];
        const user = req.authUser;

        if (user.role !== 'admin' && user.id !== photo.user_id) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        await pool.query('DELETE FROM photos WHERE id = ?', [req.params.id]);

        // Delete file
        if (photo.url && photo.url.startsWith('/uploads/')) {
            const filePath = path.join(__dirname, photo.url);
            fs.unlink(filePath, (err) => {
                if (err) console.error('Failed to delete photo file:', filePath, err.message);
            });
        }

        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Update Photo (Edit Caption)
app.put('/api/photos/:id', requireAuth, async (req, res) => {
    const { caption } = req.body;
    try {
        const [photos] = await pool.query('SELECT user_id FROM photos WHERE id = ?', [req.params.id]);
        if (photos.length === 0) return res.status(404).json({ success: false, message: 'Photo not found' });

        const photo = photos[0];
        const user = req.authUser;

        if (user.role !== 'admin' && user.id !== photo.user_id) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        await pool.query('UPDATE photos SET caption = ? WHERE id = ?', [caption, req.params.id]);
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Get Topics
// Get Topics (Now Returns Photos as Topics)
// Get Topics
app.get('/api/topics', async (req, res) => {
    try {
        const { username } = req.query;
        let sql = 'SELECT * FROM topics';
        let params = [];

        if (username) {
            sql += ' WHERE author_username = ?';
            params.push(username);
        }

        const [rows] = await pool.query(sql, params);

        // Enrich with author info
        const [enriched] = await pool.query(`
            SELECT t.*, u.avatar as authorAvatar, u.name as authorName 
            FROM topics t 
            LEFT JOIN users u ON t.author_username = u.username
            ${username ? 'WHERE t.author_username = ?' : ''}
            ORDER BY t.created_at DESC
        `, params);
        res.json(enriched);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Create Topic
app.post('/api/topics', requireAuth, async (req, res) => {
    const { title, category } = req.body;
    try {
        await pool.query(
            'INSERT INTO topics (title, author_username, category) VALUES (?, ?, ?)',
            [title, req.authUser.username, category || 'General']
        );
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Delete Topic
app.delete('/api/topics/:id', requireAuth, async (req, res) => {
    try {
        const [topics] = await pool.query('SELECT author_username FROM topics WHERE id = ?', [req.params.id]);
        if (topics.length === 0) return res.status(404).json({ success: false, message: 'Topic not found' });

        const topic = topics[0];
        const user = req.authUser;

        if (user.role !== 'admin' && topic.author_username !== user.username) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        await pool.query('DELETE FROM topics WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Update Topic
app.put('/api/topics/:id', requireAuth, async (req, res) => {
    const { title } = req.body;
    try {
        const [topics] = await pool.query('SELECT author_username FROM topics WHERE id = ?', [req.params.id]);
        if (topics.length === 0) return res.status(404).json({ success: false, message: 'Topic not found' });

        const topic = topics[0];
        const user = req.authUser;

        if (user.role !== 'admin' && topic.author_username !== user.username) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        await pool.query('UPDATE topics SET title = ? WHERE id = ?', [title, req.params.id]);
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Get Topic Details
app.get('/api/topics/:id', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT t.*, u.avatar as authorAvatar, u.name as authorName 
            FROM topics t 
            LEFT JOIN users u ON t.author_username = u.username
            WHERE t.id = ?
        `, [req.params.id]);

        if (rows.length === 0) return res.status(404).json({ success: false, message: 'Topic not found' });

        // Update views
        await pool.query('UPDATE topics SET views = views + 1 WHERE id = ?', [req.params.id]);

        res.json(rows[0]);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Get Topic Comments
app.get('/api/topics/:id/comments', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT c.*, u.avatar as userAvatar, u.name as userName 
            FROM topic_comments c
            LEFT JOIN users u ON c.username = u.username
            WHERE c.topic_id = ?
            ORDER BY c.created_at ASC
        `, [req.params.id]);
        res.json(rows);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Add Topic Comment
app.post('/api/topics/:id/comments', requireAuth, async (req, res) => {
    const { text } = req.body;
    try {
        await pool.query(
            'INSERT INTO topic_comments (topic_id, username, text) VALUES (?, ?, ?)',
            [req.params.id, req.authUser.username, text]
        );

        // Update replies count
        await pool.query('UPDATE topics SET replies = replies + 1 WHERE id = ?', [req.params.id]);

        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// --- Events API ---

// Get Events
app.get('/api/events', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT e.*, u.username as authorUsername, u.name as authorName, u.avatar as authorAvatar
            FROM events e
            JOIN users u ON e.user_id = u.id
            ORDER BY e.created_at DESC
        `);
        res.json(rows);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Create Event
app.post('/api/events', requireAuth, upload.single('image'), async (req, res) => {
    const { title, description, event_date, location, link_url } = req.body;
    if (!req.file) return res.status(400).json({ success: false, message: 'Event poster required' });

    try {
        const userId = req.authUser.id;
        const imageUrl = '/uploads/' + req.file.filename;

        await pool.query(
            'INSERT INTO events (user_id, title, description, event_date, location, image_url, link_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [userId, title, description, event_date, location, imageUrl, link_url || null]
        );

        res.json({ success: true, message: 'Event created' });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Get Single Event
app.get('/api/events/:id', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT e.*, u.username as authorUsername, COALESCE(u.name, u.username) as authorName, u.avatar as authorAvatar
            FROM events e
            JOIN users u ON e.user_id = u.id
            WHERE e.id = ?
        `, [req.params.id]);

        if (rows.length === 0) return res.status(404).json({ success: false, message: 'Not found' });
        res.json(rows[0]);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Update Event
app.put('/api/events/:id', requireAuth, upload.single('image'), async (req, res) => {
    const { title, description, event_date, location, link_url } = req.body;
    try {
        // Check ownership
        const [events] = await pool.query('SELECT user_id, image_url FROM events WHERE id = ?', [req.params.id]);
        if (events.length === 0) return res.status(404).json({ success: false, message: 'Event not found' });

        const event = events[0];
        const user = req.authUser;
        if (user.role !== 'admin' && user.id !== event.user_id) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        let imageUrl = event.image_url;
        if (req.file) {
            imageUrl = '/uploads/' + req.file.filename;
        }

        await pool.query(
            'UPDATE events SET title=?, description=?, event_date=?, location=?, link_url=?, image_url=? WHERE id=?',
            [title, description, event_date, location, link_url || null, imageUrl, req.params.id]
        );

        res.json({ success: true, message: 'Event updated' });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Delete Event
app.delete('/api/events/:id', requireAuth, async (req, res) => {
    try {
        const [events] = await pool.query('SELECT user_id, image_url FROM events WHERE id = ?', [req.params.id]);
        if (events.length === 0) return res.status(404).json({ success: false, message: 'Event not found' });

        const user = req.authUser;
        const event = events[0];

        if (user.role !== 'admin' && user.id !== event.user_id) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        await pool.query('DELETE FROM events WHERE id = ?', [req.params.id]);

        // Delete file
        if (event.image_url && event.image_url.startsWith('/uploads/')) {
            const filePath = path.join(__dirname, event.image_url);
            fs.unlink(filePath, (err) => {
                if (err) console.error('Failed to delete event file:', filePath, err.message);
            });
        }
        res.json({ success: true, message: 'Event deleted' });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Stats (Admin only)
app.get('/api/admin/stats', requireAdmin, async (req, res) => {
    try {
        const [u] = await pool.query('SELECT COUNT(*) as c FROM users');
        const [p] = await pool.query('SELECT COUNT(*) as c FROM photos');
        const [t] = await pool.query('SELECT COUNT(*) as c FROM topics');
        res.json({
            userCount: u[0].c,
            photoCount: p[0].c,
            topicCount: t[0].c,
            superbAdminUsername: SUPERB_ADMIN
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Users (Admin only - omits password, email, google_id)
app.get('/api/users', requireAdmin, async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, username, name, role, avatar, bio, facebook, instagram, camera_gear, lens_gear, is_open_for_work, is_banned, created_at FROM users'
        );
        res.json(rows);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Get Single User Profile (Authenticated - omits password, email, google_id)
app.get('/api/users/:username', requireAuth, async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, username, name, role, avatar, bio, facebook, instagram, camera_gear, lens_gear, is_open_for_work, is_banned, created_at FROM users WHERE username = ?',
            [req.params.username]
        );
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.json(rows[0]);
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});


// Update User Profile (Supports Avatar)
app.put('/api/users/:username', requireAuth, upload.single('avatar'), async (req, res) => {
    const { bio, facebook, instagram, camera_gear, lens_gear, is_open_for_work } = req.body;

    try {
        // Allow if admin or same user
        if (req.authUser.role !== 'admin' && req.authUser.username !== req.params.username) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        let avatarUrl = undefined;
        if (req.file) {
            avatarUrl = '/uploads/' + req.file.filename;
        }

        // Dynamic Update Query
        let sql = `UPDATE users SET 
                bio = ?, 
                facebook = ?, 
                instagram = ?, 
                camera_gear = ?, 
                lens_gear = ?, 
                is_open_for_work = ?`;

        const params = [bio, facebook, instagram, camera_gear, lens_gear, is_open_for_work];

        if (avatarUrl) {
            sql += `, avatar = ?`;
            params.push(avatarUrl);
        }

        sql += ` WHERE username = ?`;
        params.push(req.params.username);

        await pool.query(sql, params);

        res.json({ success: true, avatar: avatarUrl });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Update User Role (Superb Admin only)
app.put('/api/users/:username/role', requireAdmin, async (req, res) => {
    const { role } = req.body;

    if (!role || !['admin', 'user'].includes(role)) {
        return res.status(400).json({ success: false, message: 'Invalid role parameter' });
    }

    try {
        if (req.authUser.username !== SUPERB_ADMIN) {
            return res.status(403).json({ success: false, message: 'Unauthorized: Only Superb Admin can change roles.' });
        }

        if (req.params.username === SUPERB_ADMIN) {
            return res.status(403).json({ success: false, message: 'Cannot modify Superb Admin role.' });
        }

        const [result] = await pool.query('UPDATE users SET role = ? WHERE username = ?', [role, req.params.username]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.json({ success: true, message: `User promoted to ${role}` });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});


// Delete User (Superb Admin only)
app.delete('/api/users/:username', requireAdmin, async (req, res) => {
    try {
        // 1. Verify Requestor is Superb Admin
        if (req.authUser.username !== SUPERB_ADMIN) {
            return res.status(403).json({ success: false, message: 'Unauthorized: Only Superb Admin can delete users.' });
        }

        // 2. Prevent Self-Deletion
        if (req.params.username === SUPERB_ADMIN) {
            return res.status(400).json({ success: false, message: 'Cannot delete yourself.' });
        }

        // 3. Collect user's uploaded files so disk assets are cleaned up alongside CASCADE delete
        const [targetUsers] = await pool.query('SELECT id, avatar FROM users WHERE username = ?', [req.params.username]);
        if (targetUsers.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        const targetUser = targetUsers[0];
        const [userPhotos] = await pool.query('SELECT url FROM photos WHERE user_id = ?', [targetUser.id]);
        const [userEvents] = await pool.query('SELECT image_url FROM events WHERE user_id = ?', [targetUser.id]);

        // 4. Delete User (ON DELETE CASCADE removes related photos, comments, likes, and events)
        const [result] = await pool.query('DELETE FROM users WHERE id = ?', [targetUser.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const filesToRemove = [
            targetUser.avatar,
            ...userPhotos.map(p => p.url),
            ...userEvents.map(ev => ev.image_url)
        ].filter(u => u && u.startsWith('/uploads/'));

        filesToRemove.forEach(fileUrl => {
            const filePath = path.join(__dirname, fileUrl);
            fs.unlink(filePath, (err) => {
                if (err && err.code !== 'ENOENT') {
                    console.error('Failed to delete uploaded file:', filePath, err.message);
                }
            });
        });

        res.json({ success: true, message: 'User deleted' });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Ban/Unban User
app.put('/api/users/:username/ban', requireAdmin, async (req, res) => {
    try {
        if (req.params.username === SUPERB_ADMIN) {
            return res.status(403).json({ success: false, message: 'Cannot ban Superb Admin.' });
        }

        if (req.params.username === req.authUser.username) {
            return res.status(400).json({ success: false, message: 'Cannot ban yourself.' });
        }

        const [users] = await pool.query('SELECT is_banned FROM users WHERE username = ?', [req.params.username]);
        if (users.length === 0) return res.status(404).json({ success: false, message: 'User not found' });

        const newStatus = !users[0].is_banned;
        await pool.query('UPDATE users SET is_banned = ? WHERE username = ?', [newStatus, req.params.username]);

        res.json({ success: true, message: newStatus ? 'User banned' : 'User unbanned', is_banned: newStatus });

    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Update Topic Comment
app.put('/api/topic-comments/:id', requireAuth, async (req, res) => {
    const { text } = req.body;
    try {
        const [comments] = await pool.query('SELECT username FROM topic_comments WHERE id = ?', [req.params.id]);
        if (comments.length === 0) return res.status(404).json({ success: false, message: 'Comment not found' });

        if (req.authUser.role !== 'admin' && comments[0].username !== req.authUser.username) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        await pool.query('UPDATE topic_comments SET text = ? WHERE id = ?', [text, req.params.id]);
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Update Photo Comment
app.put('/api/comments/:id', requireAuth, async (req, res) => {
    const { text } = req.body;
    try {
        const [comments] = await pool.query('SELECT username FROM comments WHERE id = ?', [req.params.id]);
        if (comments.length === 0) return res.status(404).json({ success: false, message: 'Comment not found' });

        if (req.authUser.role !== 'admin' && comments[0].username !== req.authUser.username) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        await pool.query('UPDATE comments SET text = ? WHERE id = ?', [text, req.params.id]);
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Delete Topic Comment
app.delete('/api/topic-comments/:id', requireAuth, async (req, res) => {
    try {
        const [comments] = await pool.query('SELECT username, topic_id FROM topic_comments WHERE id = ?', [req.params.id]);
        if (comments.length === 0) return res.status(404).json({ success: false, message: 'Comment not found' });

        if (req.authUser.role !== 'admin' && comments[0].username !== req.authUser.username) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        await pool.query('DELETE FROM topic_comments WHERE id = ?', [req.params.id]);

        // Decrease reply count
        await pool.query('UPDATE topics SET replies = GREATEST(replies - 1, 0) WHERE id = ?', [comments[0].topic_id]);

        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Delete Photo Comment
app.delete('/api/comments/:id', requireAuth, async (req, res) => {
    try {
        const [comments] = await pool.query('SELECT username FROM comments WHERE id = ?', [req.params.id]);
        if (comments.length === 0) return res.status(404).json({ success: false, message: 'Comment not found' });

        if (req.authUser.role !== 'admin' && comments[0].username !== req.authUser.username) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        await pool.query('DELETE FROM comments WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
