//dark mode,notification,scroll,logout
let darkMode = localStorage.getItem('darkMode') === 'true';

// Dark Mode Toggle
function initDarkMode() {
    if (darkMode) {
        document.body.classList.add('dark-mode');
    }
    updateDarkModeIcon();
}

function toggleDarkMode() {
    darkMode = !darkMode;
    localStorage.setItem('darkMode', darkMode);
    document.body.classList.toggle('dark-mode', darkMode);
    updateDarkModeIcon();
}

function updateDarkModeIcon() {
    const icons = document.querySelectorAll('.dark-mode-toggle i');
    icons.forEach(icon => {
        icon.className = darkMode ? 'fas fa-sun' : 'fas fa-moon';
    });
}

// Notification System
let notificationCount = 0;

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    const container = document.getElementById('notification-container') || createNotificationContainer();
    container.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.classList.add('notification-hide');
        setTimeout(() => notification.remove(), 300);
    }, 5000);
    
    // Update notification badge
    updateNotificationBadge();
}

function createNotificationContainer() {
    const container = document.createElement('div');
    container.id = 'notification-container';
    container.className = 'notification-container';
    document.body.appendChild(container);
    return container;
}

function updateNotificationBadge(count = null) {
    if (count !== null) notificationCount = count;
    const badges = document.querySelectorAll('.notification-badge');
    badges.forEach(badge => {
        if (notificationCount > 0) {
            badge.textContent = notificationCount > 99 ? '99+' : notificationCount;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    });
}

// Loading Skeleton
function createSkeleton(count = 3) {
    return Array(count).fill(0).map(() => `
        <div class="skeleton-card">
            <div class="skeleton-image"></div>
            <div class="skeleton-content">
                <div class="skeleton-line skeleton-title"></div>
                <div class="skeleton-line skeleton-text"></div>
                <div class="skeleton-line skeleton-text short"></div>
            </div>
        </div>
    `).join('');
}

// Smooth scroll
function smoothScrollTo(element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Logout Menu
function showLogoutMenu() {
    if (confirm('Are you sure you want to logout?')) {
        logout();
    }
}

function confirmLogout() {
    if (confirm('Are you sure you want to logout?')) {
        logout();
    }
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    initDarkMode();
    createNotificationContainer();
});
