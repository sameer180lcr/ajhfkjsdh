const { contextBridge, ipcRenderer } = require('electron');

// Chat history management
const chatHistory = {
    saveMessage: (message) => {
        try {
            const history = JSON.parse(localStorage.getItem('chatHistory') || '[]');
            history.push({
                content: message,
                timestamp: new Date().toISOString(),
                type: 'user'
            });
            // Keep only the last 100 messages
            const recentHistory = history.slice(-100);
            localStorage.setItem('chatHistory', JSON.stringify(recentHistory));
            // Notify other windows about the update
            window.postMessage({ type: 'chatHistoryUpdated', history: recentHistory }, '*');
            return recentHistory;
        } catch (error) {
            console.error('Error saving chat history:', error);
            return [];
        }
    },
    
    getHistory: () => {
        try {
            return JSON.parse(localStorage.getItem('chatHistory') || '[]');
        } catch (error) {
            console.error('Error getting chat history:', error);
            return [];
        }
    },
    
    clearHistory: () => {
        try {
            localStorage.setItem('chatHistory', '[]');
            window.postMessage({ type: 'chatHistoryUpdated', history: [] }, '*');
            return true;
        } catch (error) {
            console.error('Error clearing chat history:', error);
            return false;
        }
    }
};

// Expose chat history methods to renderer
contextBridge.exposeInMainWorld('chatHistory', {
    saveMessage: (message) => chatHistory.saveMessage(message),
    getHistory: () => chatHistory.getHistory(),
    clearHistory: () => chatHistory.clearHistory(),
    onHistoryUpdate: (callback) => {
        const handler = (event) => {
            if (event.data && event.data.type === 'chatHistoryUpdated') {
                callback(event.data.history);
            }
        };
        window.addEventListener('message', handler);
        return () => window.removeEventListener('message', handler);
    }
});

// Existing Electron API exposure
contextBridge.exposeInMainWorld('electronAPI', {
    // Window controls
    minimizeWindow: () => ipcRenderer.send('window-minimize'),
    maximizeWindow: () => ipcRenderer.send('window-maximize'),
    closeWindow: () => ipcRenderer.send('window-close'),

    // Navigation
    navigateTo: (url) => ipcRenderer.send('navigate-to', url),

    // Get Chromium path
    getChromiumPath: () => ipcRenderer.invoke('get-chromium-path'),

    // Event listeners
    onNewTab: (callback) => ipcRenderer.on('new-tab', callback),
    onCloseTab: (callback) => ipcRenderer.on('close-tab', callback),
    onReloadPage: (callback) => ipcRenderer.on('reload-page', callback),
    onForceReloadPage: (callback) => ipcRenderer.on('force-reload-page', callback),
    onGoBack: (callback) => ipcRenderer.on('go-back', callback),
    onGoForward: (callback) => ipcRenderer.on('go-forward', callback),
    onZoomIn: (callback) => ipcRenderer.on('zoom-in', callback),
    onZoomOut: (callback) => ipcRenderer.on('zoom-out', callback),
    onResetZoom: (callback) => ipcRenderer.on('reset-zoom', callback),
    onToggleDevTools: (callback) => ipcRenderer.on('toggle-devtools', callback),
    onFocusAddressBar: (callback) => ipcRenderer.on('focus-address-bar', callback),
    onFindInPage: (callback) => ipcRenderer.on('find-in-page', callback),
    onShowHistory: (callback) => ipcRenderer.on('show-history', callback),
    onShowBookmarksManager: (callback) => ipcRenderer.on('show-bookmarks-manager', callback),
    onShowDownloads: (callback) => ipcRenderer.on('show-downloads', callback),
    onBookmarkPage: (callback) => ipcRenderer.on('bookmark-page', callback),
    onToggleBookmarksBar: (callback) => ipcRenderer.on('toggle-bookmarks-bar', callback),
    onOpenFile: (callback) => ipcRenderer.on('open-file', callback),
    onSavePage: (callback) => ipcRenderer.on('save-page', callback),
    onPrintPage: (callback) => ipcRenderer.on('print-page', callback),
    
    // Chat history IPC
    saveChatMessage: (message) => chatHistory.saveMessage(message),
    getChatHistory: () => chatHistory.getHistory(),
    clearChatHistory: () => chatHistory.clearHistory()
});
