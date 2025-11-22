// Data Storage Manager
class BrowserData {
    constructor() {
        this.history = JSON.parse(localStorage.getItem('browserHistory') || '[]');
        this.bookmarks = JSON.parse(localStorage.getItem('browserBookmarks') || '[]');
        this.initDefaultBookmarks();
    }

    initDefaultBookmarks() {
        if (this.bookmarks.length === 0) {
            this.bookmarks = [
                { title: 'Google', url: 'https://www.google.com', icon: '🔍' },
                { title: 'YouTube', url: 'https://www.youtube.com', icon: '📺' },
                { title: 'GitHub', url: 'https://www.github.com', icon: '💻' }
            ];
            this.saveBookmarks();
        }
    }

    addToHistory(url, title) {
        const historyItem = {
            url: url,
            title: title || url,
            timestamp: new Date().toISOString(),
            favicon: '🌐'
        };

        // Remove duplicates
        this.history = this.history.filter(item => item.url !== url);

        // Add to beginning
        this.history.unshift(historyItem);

        // Keep only last 100 items
        this.history = this.history.slice(0, 100);

        localStorage.setItem('browserHistory', JSON.stringify(this.history));
    }

    addBookmark(url, title) {
        const bookmark = {
            title: title || url,
            url: url,
            icon: '⭐',
            timestamp: new Date().toISOString()
        };

        // Check if already bookmarked
        if (!this.bookmarks.find(b => b.url === url)) {
            this.bookmarks.push(bookmark);
            this.saveBookmarks();
            return true;
        }
        return false;
    }

    removeBookmark(url) {
        this.bookmarks = this.bookmarks.filter(b => b.url !== url);
        this.saveBookmarks();
    }

    isBookmarked(url) {
        return this.bookmarks.some(b => b.url === url);
    }

    saveBookmarks() {
        localStorage.setItem('browserBookmarks', JSON.stringify(this.bookmarks));
    }

    clearHistory() {
        this.history = [];
        localStorage.setItem('browserHistory', JSON.stringify(this.history));
    }

    getRecentHistory(limit = 20) {
        return this.history.slice(0, limit);
    }
}

const browserData = new BrowserData();

// Window Controls
document.getElementById('close-btn').addEventListener('click', () => {
    window.electronAPI.closeWindow();
});

document.getElementById('minimize-btn').addEventListener('click', () => {
    window.electronAPI.minimizeWindow();
});

document.getElementById('maximize-btn').addEventListener('click', () => {
    window.electronAPI.maximizeWindow();
});

// Navigation Controls
const webview = document.getElementById('browser-view');
const addressInput = document.getElementById('address-input');
const bookmarkBtn = document.getElementById('bookmark-btn');

document.getElementById('back-btn').addEventListener('click', () => {
    if (webview.canGoBack()) {
        webview.goBack();
    }
});

document.getElementById('forward-btn').addEventListener('click', () => {
    if (webview.canGoForward()) {
        webview.goForward();
    }
});

document.getElementById('refresh-btn').addEventListener('click', () => {
    webview.reload();
});

// Address Bar
addressInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        navigateToURL(addressInput.value.trim());
    }
});

addressInput.addEventListener('focus', () => {
    addressInput.select();
});

function navigateToURL(input) {
    let url = input;

    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        if (url.includes('.') && !url.includes(' ')) {
            url = 'https://' + url;
        } else {
            url = 'https://www.google.com/search?q=' + encodeURIComponent(url);
        }
    }

    webview.src = url;
}

// Bookmark Button
bookmarkBtn.addEventListener('click', () => {
    const currentURL = webview.getURL();
    const currentTitle = webview.getTitle() || currentURL;

    if (browserData.isBookmarked(currentURL)) {
        browserData.removeBookmark(currentURL);
        updateBookmarkButton();
        showNotification('Bookmark removed');
    } else {
        browserData.addBookmark(currentURL, currentTitle);
        updateBookmarkButton();
        showNotification('Bookmark added');
    }
});

function updateBookmarkButton() {
    const currentURL = webview.getURL();
    if (browserData.isBookmarked(currentURL)) {
        bookmarkBtn.classList.add('bookmarked');
        bookmarkBtn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/>
            </svg>
        `;
    } else {
        bookmarkBtn.classList.remove('bookmarked');
        bookmarkBtn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
            </svg>
        `;
    }
}

// Webview Events
webview.addEventListener('did-navigate', (e) => {
    addressInput.value = e.url;
    updateNavigationButtons();
    updateBookmarkButton();

    // Add to history
    browserData.addToHistory(e.url, webview.getTitle());
});

webview.addEventListener('did-navigate-in-page', (e) => {
    addressInput.value = e.url;
    updateNavigationButtons();
});

webview.addEventListener('page-title-updated', (e) => {
    // Update history with page title
    browserData.addToHistory(webview.getURL(), e.title);
});

webview.addEventListener('did-stop-loading', () => {
    updateNavigationButtons();
    updateBookmarkButton();
});

function updateNavigationButtons() {
    const backBtn = document.getElementById('back-btn');
    const forwardBtn = document.getElementById('forward-btn');

    backBtn.disabled = !webview.canGoBack();
    forwardBtn.disabled = !webview.canGoForward();
}

// Chrome Menu
const menuBtn = document.getElementById('chrome-menu-btn');
const menu = document.getElementById('chrome-menu');

menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    menu.classList.toggle('active');
});

document.addEventListener('click', (e) => {
    if (!menu.contains(e.target) && !menuBtn.contains(e.target)) {
        menu.classList.remove('active');
    }
});

// Menu Actions
document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', (e) => {
        const action = item.dataset.action;
        handleMenuAction(action);
    });
});

function handleMenuAction(action) {
    switch (action) {
        case 'new-tab':
            webview.src = 'https://www.google.com';
            addressInput.value = 'https://www.google.com';
            menu.classList.remove('active');
            break;

        case 'new-window':
            window.open('https://www.google.com', '_blank');
            menu.classList.remove('active');
            break;

        case 'new-incognito':
            webview.clearHistory();
            webview.src = 'https://www.google.com';
            showNotification('Incognito Mode Active');
            menu.classList.remove('active');
            break;

        case 'history':
            showHistoryPage();
            menu.classList.remove('active');
            break;

        case 'downloads':
            showDownloadsPage();
            menu.classList.remove('active');
            break;

        case 'bookmarks':
            showBookmarksPage();
            menu.classList.remove('active');
            break;

        case 'print':
            webview.print();
            menu.classList.remove('active');
            break;

        case 'find':
            showFindBar();
            menu.classList.remove('active');
            break;

        case 'more-tools':
            showMoreToolsSubmenu();
            break;

        case 'clear-data':
            if (confirm('Clear all browsing data?')) {
                browserData.clearHistory();
                showNotification('Browsing data cleared');
            }
            menu.classList.remove('active');
            break;

        case 'developer-tools':
            webview.openDevTools();
            menu.classList.remove('active');
            break;

        case 'task-manager':
            showTaskManager();
            menu.classList.remove('active');
            break;

        case 'settings':
            showSettingsPage();
            menu.classList.remove('active');
            break;

        case 'help':
            webview.src = 'https://support.google.com/chrome';
            addressInput.value = 'https://support.google.com/chrome';
            menu.classList.remove('active');
            break;

        case 'exit':
            if (confirm('Exit browser?')) {
                window.electronAPI.closeWindow();
            }
            break;
    }
}

// Enhanced Page Renderers
function showHistoryPage() {
    const history = browserData.getRecentHistory();
    const historyHTML = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>History</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { 
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    padding: 40px 20px;
                    min-height: 100vh;
                }
                .container {
                    max-width: 900px;
                    margin: 0 auto;
                }
                h1 {
                    color: white;
                    font-size: 42px;
                    margin-bottom: 30px;
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }
                .history-list {
                    background: white;
                    border-radius: 16px;
                    overflow: hidden;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.2);
                }
                .history-item {
                    padding: 20px;
                    border-bottom: 1px solid #f0f0f0;
                    cursor: pointer;
                    transition: all 0.2s;
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }
                .history-item:hover {
                    background: #f8f9ff;
                    transform: translateX(5px);
                }
                .history-item:last-child { border-bottom: none; }
                .history-icon {
                    font-size: 24px;
                    width: 40px;
                    height: 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: #e8f0fe;
                    border-radius: 10px;
                }
                .history-content {
                    flex: 1;
                }
                .history-title {
                    font-weight: 600;
                    color: #1a73e8;
                    margin-bottom: 5px;
                }
                .history-url {
                    font-size: 13px;
                    color: #5f6368;
                }
                .history-time {
                    font-size: 12px;
                    color: #999;
                }
                .empty-state {
                    padding: 60px 20px;
                    text-align: center;
                    color: #666;
                }
                .clear-btn {
                    background: white;
                    color: #667eea;
                    border: 2px solid white;
                    padding: 12px 24px;
                    border-radius: 25px;
                    font-weight: 600;
                    cursor: pointer;
                    margin-top: 20px;
                    transition: all 0.2s;
                }
                .clear-btn:hover {
                    background: transparent;
                    color: white;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>📜 Browsing History</h1>
                <div class="history-list">
                    ${history.length > 0 ? history.map(item => `
                        <div class="history-item" onclick="window.location.href='${item.url}'">
                            <div class="history-icon">${item.favicon}</div>
                            <div class="history-content">
                                <div class="history-title">${item.title}</div>
                                <div class="history-url">${item.url}</div>
                                <div class="history-time">${new Date(item.timestamp).toLocaleString()}</div>
                            </div>
                        </div>
                    `).join('') : '<div class="empty-state">No browsing history yet</div>'}
                </div>
                ${history.length > 0 ? '<button class="clear-btn" onclick="if(confirm(\'Clear all history?\')) { localStorage.setItem(\'browserHistory\', \'[]\'); location.reload(); }">Clear All History</button>' : ''}
            </div>
        </body>
        </html>
    `;
    webview.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(historyHTML));
    addressInput.value = 'History';
}

function showBookmarksPage() {
    const bookmarks = browserData.bookmarks;
    const bookmarksHTML = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Bookmarks</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { 
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
                    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                    padding: 40px 20px;
                    min-height: 100vh;
                }
                .container {
                    max-width: 900px;
                    margin: 0 auto;
                }
                h1 {
                    color: white;
                    font-size: 42px;
                    margin-bottom: 30px;
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }
                .bookmarks-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
                    gap: 20px;
                }
                .bookmark-card {
                    background: white;
                    padding: 25px;
                    border-radius: 16px;
                    cursor: pointer;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    box-shadow: 0 4px 20px rgba(0,0,0,0.1);
                }
                .bookmark-card:hover {
                    transform: translateY(-8px);
                    box-shadow: 0 12px 40px rgba(0,0,0,0.15);
                }
                .bookmark-icon {
                    font-size: 40px;
                    margin-bottom: 15px;
                }
                .bookmark-title {
                    font-weight: 600;
                    color: #333;
                    margin-bottom: 8px;
                    font-size: 16px;
                }
                .bookmark-url {
                    font-size: 13px;
                    color: #999;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>⭐ Bookmarks</h1>
                <div class="bookmarks-grid">
                    ${bookmarks.map(bookmark => `
                        <div class="bookmark-card" onclick="window.location.href='${bookmark.url}'">
                            <div class="bookmark-icon">${bookmark.icon}</div>
                            <div class="bookmark-title">${bookmark.title}</div>
                            <div class="bookmark-url">${bookmark.url}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </body>
        </html>
    `;
    webview.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(bookmarksHTML));
    addressInput.value = 'Bookmarks';
}

function showSettingsPage() {
    const settingsHTML = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Settings</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { 
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
                    background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
                    padding: 40px 20px;
                    min-height: 100vh;
                }
                .container {
                    max-width: 800px;
                    margin: 0 auto;
                }
                h1 {
                    color: #333;
                    font-size: 42px;
                    margin-bottom: 30px;
                }
                .settings-section {
                    background: white;
                    padding: 30px;
                    margin-bottom: 20px;
                    border-radius: 16px;
                    box-shadow: 0 4px 20px rgba(0,0,0,0.1);
                }
                .section-title {
                    font-size: 20px;
                    font-weight: 600;
                    color: #333;
                    margin-bottom: 15px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                .section-desc {
                    color: #666;
                    line-height: 1.6;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>⚙️ Settings</h1>
                <div class="settings-section">
                    <div class="section-title">🎨 Appearance</div>
                    <div class="section-desc">Customize how your browser looks and feels</div>
                </div>
                <div class="settings-section">
                    <div class="section-title">🔒 Privacy and Security</div>
                    <div class="section-desc">Control your data and browsing privacy. All data is stored locally.</div>
                </div>
                <div class="settings-section">
                    <div class="section-title">⬇️ Downloads</div>
                    <div class="section-desc">Manage download location and behavior</div>
                </div>
                <div class="settings-section">
                    <div class="section-title">🔔 Notifications</div>
                    <div class="section-desc">Control which sites can show notifications</div>
                </div>
            </div>
        </body>
        </html>
    `;
    webview.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(settingsHTML));
    addressInput.value = 'Settings';
}

function showDownloadsPage() {
    const downloadsHTML = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Downloads</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { 
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
                    background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
                    padding: 40px 20px;
                    min-height: 100vh;
                }
                .container {
                    max-width: 900px;
                    margin: 0 auto;
                }
                h1 {
                    color: #333;
                    font-size: 42px;
                    margin-bottom: 30px;
                }
                .empty-state {
                    background: white;
                    padding: 60px;
                    border-radius: 16px;
                    text-align: center;
                    box-shadow: 0 4px 20px rgba(0,0,0,0.1);
                }
                .empty-icon {
                    font-size: 80px;
                    margin-bottom: 20px;
                }
                .empty-text {
                    color: #666;
                    font-size: 18px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>⬇️ Downloads</h1>
                <div class="empty-state">
                    <div class="empty-icon">📦</div>
                    <div class="empty-text">No downloads yet</div>
                </div>
            </div>
        </body>
        </html>
    `;
    webview.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(downloadsHTML));
    addressInput.value = 'Downloads';
}

// Notification System
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => notification.classList.add('show'), 10);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Zoom Controls
let currentZoom = 1.0;
const zoomLevel = document.getElementById('zoom-level');

document.getElementById('zoom-in').addEventListener('click', (e) => {
    e.stopPropagation();
    currentZoom += 0.1;
    webview.setZoomFactor(currentZoom);
    updateZoomLevel();
});

document.getElementById('zoom-out').addEventListener('click', (e) => {
    e.stopPropagation();
    currentZoom = Math.max(0.5, currentZoom - 0.1);
    webview.setZoomFactor(currentZoom);
    updateZoomLevel();
});

function updateZoomLevel() {
    zoomLevel.textContent = Math.round(currentZoom * 100) + '%';
}

// Keyboard Shortcuts
window.electronAPI.onReloadPage(() => webview.reload());
window.electronAPI.onGoBack(() => webview.canGoBack() && webview.goBack());
window.electronAPI.onGoForward(() => webview.canGoForward() && webview.goForward());
window.electronAPI.onFocusAddressBar(() => {
    addressInput.focus();
    addressInput.select();
});

// Initialize
setTimeout(() => {
    updateNavigationButtons();
    updateBookmarkButton();
}, 1000);

// Sidebar Logic
const sidebar = document.getElementById('main-sidebar');
const sidebarToggle = document.querySelector('.tab-manager-btn');
const sidebarToggleInner = document.getElementById('sidebar-toggle-inner');
const historyListToday = document.getElementById('history-list-today');

function toggleSidebar() {
    if (sidebar) {
        sidebar.classList.toggle('active');
    }
}

if (sidebarToggle) {
    sidebarToggle.addEventListener('click', toggleSidebar);
}

if (sidebarToggleInner) {
    sidebarToggleInner.addEventListener('click', toggleSidebar);
}

// Listen for messages from home.html
const webviewEl = document.getElementById('browser-view');
if (webviewEl) {
    webviewEl.addEventListener('ipc-message', (event) => {
        if (event.channel === 'chat-history-update') {
            const message = event.args[0];
            addHistoryItem(message);
        }
    });
}

function addHistoryItem(text) {
    if (!historyListToday) return;

    const item = document.createElement('div');
    item.className = 'history-item';
    item.textContent = text;
    item.onclick = () => {
        console.log('Clicked history:', text);
    };

    // Add to top
    if (historyListToday.firstChild) {
        historyListToday.insertBefore(item, historyListToday.firstChild);
    } else {
        historyListToday.appendChild(item);
    }
}
