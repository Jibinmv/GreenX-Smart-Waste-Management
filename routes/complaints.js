const express = require('express'); //api route
const multer = require('multer'); //handle image uploads
const path = require('path');
const fs = require('fs');
const db = require('../config/db');
const { auth, adminOnly } = require('../middleware');
const { classifyWasteImage } = require('../services/mlService'); //call the ml model to classify the wste type

const router = express.Router(); //for api routes related to complaints

// Ensure upload folder exists
const uploadDir = path.join(__dirname, '../public/images');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true }); //upload exists save complaints

const storage = multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s/g, '_'))
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } }); // upload limit size 5MB

// POST /api/complaints - User submits complaint (auth required)
router.post('/complaints', auth, upload.single('image'), async (req, res) => {  //user must logged in,upload image ,complaint data is processed
    const { location, waste_type, description } = req.body;
    if (!location || !waste_type || !description) return res.status(400).json({ error: 'Missing fields' });

    const imagePath = req.file ? path.join(uploadDir, req.file.filename) : null; //call ml model to classify the wste type, if image is uploaded, send to ml model for classification, if ml model fails or no image, use fallback logic based on user input
    let fallbackAiType = waste_type === 'Hazardous' || waste_type === 'Mixed' || waste_type === 'Plastic' ? 'Recyclable' : 'Organic';
    let aiDetectedType = fallbackAiType;
    let isAuthentic = null;
    let confidence = 0;

    if (imagePath && req.file) {
        try {
            const mlResult = await classifyWasteImage(imagePath, waste_type);
            aiDetectedType = mlResult.mlDetectedType || aiDetectedType;
            if (mlResult.plasticType) {
                aiDetectedType += ` - ${mlResult.plasticType}`;
            }
            isAuthentic = mlResult.isAuthentic;
            confidence = mlResult.confidence;
        } catch (error) {
            console.error('ML classification error, proceeding with fallback logic:', error.message);
        }
    }

    const priority = aiDetectedType.includes('Hazardous') ? 'High' : aiDetectedType.includes('Mixed') || aiDetectedType.includes('Recyclable') ? 'Medium' : 'Low';  //pririty is determined by the ai detected type, if ml fails use fallback logic based on user input
    const imageFileName = req.file ? req.file.filename : null;

    db.query(
        `INSERT INTO complaints (user_id, location, waste_type, ai_detected_type, priority, description, image_path, is_authentic) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, //save complaint data to the database, including ml detected type and authenticity result
        [req.user.id, location, waste_type, aiDetectedType, priority, description, imageFileName, isAuthentic],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });

            // Emit real-time update
            const io = req.app.get('io');
            if (io) {
                io.emit('refresh_complaints');
            }

            res.json({
                message: 'Complaint submitted',
                id: result.insertId,
                ml_detected_type: aiDetectedType,
                is_authentic: isAuthentic,
                confidence: confidence
            });
        }
    );
});

// GET /api/complaints/user - User's own complaints
router.get('/complaints/user', auth, (req, res) => {
    db.query(
        'SELECT * FROM complaints WHERE user_id = ? ORDER BY created_at DESC',
        [req.user.id],
        (err, rows) => res.json(err ? [] : rows)
    );
});

// GET /api/complaints/admin - Admin: all complaints, filter by priority/status
router.get('/complaints/admin', auth, adminOnly, (req, res) => {
    const { priority, status } = req.query;
    let sql = 'SELECT c.*, u.name as user_name FROM complaints c LEFT JOIN users u ON c.user_id = u.id WHERE 1=1';
    const params = [];
    if (priority) { sql += ' AND c.priority = ?'; params.push(priority); }
    if (status) { sql += ' AND c.status = ?'; params.push(status); }
    // Order strictly by newest first as requested by user
    sql += ` ORDER BY c.created_at DESC`;

    db.query(sql, params, (err, rows) => res.json(err ? [] : rows));
});

// PUT /api/complaints/:id/status - Admin updates status
router.put('/complaints/:id/status', auth, adminOnly, (req, res) => {
    const { status } = req.body;
    const valid = ['Pending', 'In Progress', 'Resolved'];
    if (!status || !valid.includes(status)) return res.status(400).json({ error: 'Invalid status' });

    db.query('UPDATE complaints SET status = ? WHERE id = ?', [status, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });

        // Emit real-time update
        const io = req.app.get('io');
        if (io) {
            io.emit('refresh_complaints');
        }

        res.json({ message: 'Status updated' });
    });
});

// DELETE /api/complaints/:id - Admin deletes a complaint
router.delete('/complaints/:id', auth, adminOnly, (req, res) => {
    db.query('DELETE FROM complaints WHERE id = ?', [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Complaint not found' });

        // Emit real-time update
        const io = req.app.get('io');
        if (io) {
            io.emit('refresh_complaints');
        }

        res.json({ message: 'Complaint deleted successfully' });
    });
});

// POST /api/telegram-complaint - Telegram webhook style (no auth)
router.post('/telegram-complaint', upload.single('photo'), async (req, res) => {
    const { location, description } = req.body;
    if (!location || !description) return res.status(400).json({ error: 'Location and description required' });

    const imagePath = req.file ? path.join(uploadDir, req.file.filename) : null;

    let aiDetectedType = 'Mixed';
    let isAuthentic = null;
    let confidence = 0;

    if (imagePath && req.file) {
        try {
            const mlResult = await classifyWasteImage(imagePath, 'Mixed');
            aiDetectedType = mlResult.mlDetectedType || aiDetectedType;
            if (mlResult.plasticType) {
                aiDetectedType += ` - ${mlResult.plasticType}`;
            }
            isAuthentic = mlResult.isAuthentic;
            confidence = mlResult.confidence;
        } catch (error) {
            console.error('ML classification error:', error.message);
        }
    }

    const priority = aiDetectedType.includes('Hazardous') ? 'High' : aiDetectedType.includes('Mixed') || aiDetectedType.includes('Recyclable') ? 'Medium' : 'Low';
    const imageFileName = req.file ? req.file.filename : null;

    db.query(
        `INSERT INTO complaints (user_id, location, waste_type, ai_detected_type, priority, description, image_path, is_authentic) VALUES (NULL, ?, ?, ?, ?, ?, ?, ?)`,
        [location, 'Mixed', aiDetectedType, priority, description, imageFileName, isAuthentic],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });

            // Emit real-time update
            const io = req.app.get('io');
            if (io) {
                io.emit('refresh_complaints');
            }

            res.json({ message: 'Complaint received', id: result.insertId });
        }
    );
});

module.exports = router;
