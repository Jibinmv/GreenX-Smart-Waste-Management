const jwt = require('jsonwebtoken');
const db = require('./config/db');

// Verify JWT and attach user to request
function auth(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Login required' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretkey');
        db.query('SELECT id, name, email, role FROM users WHERE id = ?', [decoded.id], (err, results) => {
            if (err || !results.length) return res.status(401).json({ error: 'Invalid token' });
            req.user = results[0];
            next();
        });
    } catch {
        res.status(401).json({ error: 'Invalid token' });
    }
}

// Admin-only - use after auth
function adminOnly(req, res, next) {
    if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Admin access only' });
    next();
}

module.exports = { auth, adminOnly };
