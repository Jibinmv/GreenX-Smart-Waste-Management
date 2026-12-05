const mysql = require('mysql2');

//connect to db
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Annengattil#1512',
    database: 'greenx'
});

//If error occurs in db
db.connect(err => {
    if (err) {
        console.error("Database connection failed:", err);
        return;
    }
    console.log("MySQL Connected");
});

module.exports = db;