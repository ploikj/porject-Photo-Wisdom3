const mysql = require('mysql2/promise');
const path = require('path');
const { loadEnvFile, hashPassword } = require('../lib/security');

loadEnvFile(path.join(__dirname, '..', '.env'));

async function createAdmin() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || '127.0.0.1',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'photo_community'
    });

    try {
        const username = process.env.SUPERB_ADMIN_USERNAME || 'admin';
        const password = hashPassword(process.env.SUPERB_ADMIN_PASSWORD || 'password');
        const name = 'Superb Admin';
        const role = 'admin';
        const avatar = 'https://ui-avatars.com/api/?name=Super+Admin&background=dc2626&color=fff';

        console.log(`Creating admin user: ${username}...`);

        // Using INSERT IGNORE to avoid error if run twice, although DB was just cleared.
        // Also checking length: username length is 24, limit is 50. OK.
        await connection.query(
            `INSERT INTO users (username, password, name, role, avatar, bio) VALUES (?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE role='admin', password=?`,
            [username, password, name, role, avatar, 'Superb Admin User', password]
        );

        console.log('Admin user created successfully.');
    } catch (e) {
        console.error('Error creating admin:', e.message);
    } finally {
        await connection.end();
    }
}

createAdmin();
