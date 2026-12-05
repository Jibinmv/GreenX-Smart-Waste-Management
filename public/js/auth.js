//token,user,auth
function getToken() { 
    return localStorage.getItem('token'); 
}
function getUser() { 
    return JSON.parse(localStorage.getItem('user') || 'null'); 
}
function setAuth(token, user) {
    localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); 
}
function logout() { 
    localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.href = 'index.html'; 
}
function apiHeaders() { 
    return { 'Content-Type': 'application/json', ...(getToken() ? { 'Authorization': 'Bearer ' + getToken() } : {}) }; 
}
function isLoggedIn() { 
    return !!getToken(); 
}
function requireAuth() { 
    if (!isLoggedIn()) { window.location.href = 'login.html'; return false; } return true; 
}
function requireAdmin() { 
    const u = getUser(); if (!u || u.role !== 'admin') { window.location.href = 'dashboard.html'; return false; } return true; 
}
