# Chromium Browser

A modern, feature-rich browser built with **Electron** (Chromium) and **Puppeteer**, featuring a beautiful Mac-style interface.

## Features

### 🎨 Modern UI Design
- **Mac-style window controls** with colored dots (red, yellow, green)
- **Sleek sidebar** with icon-based navigation
- **Gradient accents** and smooth animations
- **Clean, minimal** aesthetic matching the Stratify design

### 🌐 Complete Browser Functionality
- **Multi-tab browsing** with tab management
- **Address bar** with smart URL detection and search
- **Navigation controls** (back, forward, refresh)
- **Webview** powered by Chromium
- **Zoom controls** (in/out/reset)

### 📋 Full Chromium Menu
All standard browser menus accessible via keyboard shortcuts:

#### File Menu
- `Ctrl+T` - New Tab
- `Ctrl+N` - New Window
- `Ctrl+Shift+N` - New Incognito Window
- `Ctrl+O` - Open File
- `Ctrl+L` - Open Location (focus address bar)
- `Ctrl+W` - Close Tab
- `Ctrl+S` - Save Page
- `Ctrl+P` - Print
- `Alt+F4` - Exit

#### Edit Menu
- Standard edit operations (Cut, Copy, Paste, etc.)
- `Ctrl+F` - Find in Page
- `Ctrl+G` - Find Next

#### View Menu
- `Ctrl+R` - Reload
- `Ctrl+Shift+R` - Force Reload
- `Ctrl+0` - Actual Size
- `Ctrl++` - Zoom In
- `Ctrl+-` - Zoom Out
- `F11` - Toggle Fullscreen
- `F12` - Developer Tools

#### History Menu
- `Alt+Left` - Back
- `Alt+Right` - Forward
- `Ctrl+H` - Show History
- `Ctrl+Shift+Delete` - Clear Browsing Data

#### Bookmarks Menu
- `Ctrl+D` - Bookmark This Tab
- `Ctrl+Shift+D` - Bookmark All Tabs
- `Ctrl+Shift+O` - Bookmark Manager
- Toggle Bookmarks Bar

#### Tools Menu
- `Ctrl+J` - Downloads
- Extensions Manager
- `Shift+Esc` - Task Manager
- Clear Browsing Data

### 🔧 Sidebar Features
- **Home** - Quick access to homepage
- **History** - Browse history
- **Bookmarks** - Access saved bookmarks
- **Downloads** - View downloads
- **Extensions** - Manage extensions
- **Settings** - Browser settings
- **Share** - Share current page

## Installation

```bash
# Install dependencies
npm install

# Start the browser
npm start
```

## Development

```bash
# Run in development mode
npm run dev
```

## Technology Stack

- **Electron** - Desktop application framework (Chromium-based)
- **Puppeteer-core** - Browser automation
- **HTML/CSS/JavaScript** - Frontend interface

## Project Structure

```
chromium-browser/
├── main.js          # Electron main process
├── preload.js       # Preload script for secure IPC
├── renderer.js      # Frontend logic
├── index.html       # Main HTML structure
├── styles.css       # Modern UI styling
├── package.json     # Dependencies and scripts
└── README.md        # This file
```

## Features Breakdown

### Window Controls
- **Mac-style colored dots** for close, minimize, maximize
- **Frameless window** with custom title bar
- **Drag-to-move** functionality on title bar

### Tab System
- **Create multiple tabs** with + button
- **Close tabs** with × button
- **Switch between tabs** by clicking
- **Active tab highlighting**
- **Tab title updates** based on page title

### Address Bar
- **Smart URL detection** - automatically adds https://
- **Search integration** - searches Google if not a URL
- **Security indicator** with lock icon
- **Bookmark button** integrated

### Navigation
- **Back/Forward** buttons with state management
- **Refresh** button with loading indicator
- **Webview** with full Chromium engine

## Keyboard Shortcuts

All standard Chromium shortcuts are supported. See the menu sections above for complete list.

## Build

To package the application for distribution:

```bash
npm install electron-builder --save-dev
npm run build
```

## License

MIT

## Credits

Built with Electron and Puppeteer
Design inspired by modern browser interfaces
