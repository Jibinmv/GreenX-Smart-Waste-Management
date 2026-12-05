require('dotenv').config(); //loadenv variable like port no ,bot tok
const express = require('express'); //create express server parse json and html data
const path = require('path');
const cors = require('cors'); //another sever can access our server
const http = require('http'); //create http server for socket io-real time upadet date commnuication
const socketIo = require('socket.io');

const app = express(); //express application create
const server = http.createServer(app); //warpe the express
const io = socketIo(server, { cors: { origin: '*' } });

app.set('io', io);

// Database connection FIRST
const db = require('./config/db');

// Middlewares
app.use(cors()); //accept request from diff domains
app.use(express.json()); // foreign json>json
app.use(express.urlencoded({ extended: true })); //read form data from html forms

// Serve static frontend
app.use(express.static(path.join(__dirname, 'public'))); //serve publlic folder file

// Routes
app.use('/api', require('./routes/auth'));  //auth rout in router
app.use('/api', require('./routes/complaints')); //comalints routh in router

// Initialize Telegram Bot
const initTelegramBot = require('./telegramBot');//db database coinnect io real time socket
initTelegramBot(db, io);

// Start server LAST
server.listen(process.env.PORT || 3000, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${process.env.PORT || 3000}`);
});
