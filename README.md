# GreenX - Smart Waste Intelligence Platform

## Setup

1. **Database**
   - Create database `greenx` in MySQL Workbench (you already did this)
   - Run `schema.sql` in MySQL Workbench if tables don't exist
   - Update `.env` with your MySQL password (`DB_PASSWORD=yourpassword`)

2. **Create Admin**
   ```bash
   node create-admin.js
   ```
   Login: `admin@greenx.com` / `admin123`

3. **Run**
   ```bash
   npm install
   npm start
   ```
   Open: http://localhost:3000

## Folder Structure

```
GreenX/
├── config/db.js      - MySQL connection (uses .env)
├── routes/
│   ├── auth.js       - Register, Login (JWT)
│   └── complaints.js - Submit, List, Update status, Telegram
├── public/           - Frontend (HTML + CSS + JS)
│   ├── index.html    - Landing
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html - User complaints
│   ├── complaint.html - Submit complaint (GPS, photo, waste type)
│   ├── admin.html    - Admin dashboard
│   ├── css/style.css
│   ├── js/auth.js
│   └── images/       - Uploaded complaint photos
├── middleware.js     - JWT auth + admin guard
├── server.js
├── schema.sql        - Run in MySQL if needed
└── create-admin.js   - One-time admin creation
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/register | - | Register user |
| POST | /api/login | - | Login, returns JWT |
| POST | /api/complaints | User | Submit complaint |
| GET | /api/complaints/user | User | My complaints |
| GET | /api/complaints/admin | Admin | All complaints, filters |
| PUT | /api/complaints/:id/status | Admin | Update status |
| POST | /api/telegram-complaint | - | Telegram: location, photo, description |

## Telegram Bot (Using ngrok)

See `TELEGRAM_QUICKSTART.md` or `NGROK_SETUP.md` for detailed setup.

**Quick setup with ngrok:**
1. Create bot via @BotFather on Telegram
2. Start server: `npm start`
3. Start ngrok: `ngrok http 3000` (in new terminal)
4. Copy ngrok HTTPS URL
5. Update `.env`:
   ```env
   TELEGRAM_BOT_TOKEN=your_token
   TELEGRAM_WEBHOOK_URL=https://your-ngrok-url.ngrok-free.app/api/telegram-webhook
   TELEGRAM_USE_POLLING=false
   ```
6. Set webhook: `node set-webhook.js`
7. Verify: `node verify-telegram.js`

**Users can send complaints via Telegram:**
- Photo with caption: `"Location | Description"`
- Text: `/report Location | Description`
