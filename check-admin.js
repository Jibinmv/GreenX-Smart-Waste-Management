require('dotenv').config();
const db = require('./config/db');

db.query("SELECT id, name, email, role FROM users WHERE email = ?", ['admin@greenx.com'], (err, results) => {
    if (err) {
        console.error('Error:', err);
        process.exit(1);
    }
    
    if (results.length === 0) {
        console.log('❌ Admin user not found. Run: node create-admin.js');
    } else {
        const admin = results[0];
        console.log('Admin user found:');
        console.log('  ID:', admin.id);
        console.log('  Name:', admin.name);
        console.log('  Email:', admin.email);
        console.log('  Role:', admin.role || 'NULL (needs update)');
        if (!admin.role || admin.role !== 'admin') {
            console.log('\n⚠️  Role is not "admin". Run: node create-admin.js');
        } else {
            console.log('\n✓ Admin is ready!');
        }
    }
    process.exit(0);
});
