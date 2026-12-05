# Debugging Guide

## Issues Fixed

1. ✅ Added proper error handling in auth routes
2. ✅ Added console logging for debugging
3. ✅ Fixed frontend error handling (non-JSON responses)
4. ✅ Fixed admin role handling (NULL check)
5. ✅ Removed quotes from .env password

## Testing Steps

### 1. Check Database Connection
```bash
node check-admin.js
```
This will show if admin user exists and has correct role.

### 2. Create/Update Admin
```bash
node create-admin.js
```
This creates or updates admin user:
- Email: `admin@greenx.com`
- Password: `admin123`

### 3. Test Registration
1. Open http://localhost:3000/register.html
2. Fill form and submit
3. Check browser console (F12) for errors
4. Check server console for errors

### 4. Test Login
1. Open http://localhost:3000/login.html
2. Login with:
   - Regular user: Use registered email/password
   - Admin: `admin@greenx.com` / `admin123`
3. Check browser console (F12) for:
   - Login response
   - Redirect URL
   - Any errors

### 5. Check Server Logs
Look for:
- "MySQL Connected" - Database connected
- "Login successful: ... Role: ..." - Login worked
- Any error messages

## Common Issues

### Issue: "User not found" but user exists
- Check database: `SELECT * FROM users WHERE email = 'your@email.com';`
- Verify email spelling (case-sensitive)

### Issue: "Wrong password"
- Verify password is correct
- Check if password was hashed correctly in DB

### Issue: Admin not logging in
- Run: `node check-admin.js`
- If role is NULL or not 'admin', run: `node create-admin.js`
- Check browser console for role value

### Issue: Page not redirecting
- Check browser console (F12) for errors
- Check if `data.user.role` is correct
- Verify token is saved: `localStorage.getItem('token')`

### Issue: "Server error" or blank page
- Check server console for errors
- Verify database is running
- Check .env file has correct DB_PASSWORD (no quotes)

## Database Queries

Check user role:
```sql
SELECT id, name, email, role FROM users WHERE email = 'admin@greenx.com';
```

Update user role manually:
```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@greenx.com';
```

Check all users:
```sql
SELECT id, name, email, role FROM users;
```
