require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('./config/db');

async function createAdmin() {
    // Check if admin exists
    db.query("SELECT * FROM users WHERE email = ?", ['admin@greenx.com'], async (err, results) => {
        if (err) {
            console.error('Error checking admin:', err);
            process.exit(1);
        }

        const hash = await bcrypt.hash('admin123', 10);
        
        if (results.length > 0) {
            // Update existing admin
            db.query(
                "UPDATE users SET password = ?, role = 'admin' WHERE email = ?",
                [hash, 'admin@greenx.com'],
                (err) => {
                    if (err) {
                        console.error('Error updating admin:', err);
                        process.exit(1);
                    }
                    console.log('✓ Admin updated: admin@greenx.com / admin123');
                    process.exit(0);
                }
            );
        } else {
            // Create new admin
            db.query(
                "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
                ['Admin', 'admin@greenx.com', hash, 'admin'],
                (err) => {
                    if (err) {
                        console.error('Error creating admin:', err);
                        process.exit(1);
                    }
                    console.log('✓ Admin created: admin@greenx.com / admin123');
                    process.exit(0);
                }
            );
        }
    });
}
createAdmin();
