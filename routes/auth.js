const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ error: 'Missing fields' });

        const hashed = await bcrypt.hash(password, 10);

        db.query(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            [name.trim(), email.trim(), hashed],
            (err) => {
                if (err) {
                    console.error('Register error:', err);
                    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: "Email already exists" });
                    return res.status(500).json({ error: "Registration failed: " + err.message });
                }
                res.json({ message: "Registered successfully" });
            }
        );
    } catch (error) {
        console.error('Register exception:', error);
        res.status(500).json({ error: "Server error" });
    }
});

// Login
router.post('/login', (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email?.trim() || !password) return res.status(400).json({ error: 'Missing fields' });

        db.query(
            "SELECT * FROM users WHERE email = ?",
            [email.trim()],
            async (err, results) => {
                if (err) {
                    console.error('Login DB error:', err);
                    return res.status(500).json({ error: "Database error" });
                }
                if (!results || results.length === 0) return res.status(400).json({ error: "User not found" });

                const user = results[0];
                const match = await bcrypt.compare(password, user.password);

                if (!match) return res.status(400).json({ error: "Wrong password" });

                const token = jwt.sign(
                    { id: user.id, role: user.role || 'user' },
                    process.env.JWT_SECRET || 'supersecretkey'
                );

                const userRole = user.role || 'user';
                console.log('Login successful:', user.email, 'Role:', userRole);

                res.json({ 
                    token, 
                    user: { 
                        id: user.id, 
                        name: user.name, 
                        email: user.email, 
                        role: userRole 
                    } 
                });
            }
        );
    } catch (error) {
        console.error('Login exception:', error);
        res.status(500).json({ error: "Server error" });
    }
});

module.exports = router;