# Complete Setup Guide - Health E-Learning

## Prerequisites

You need **Node.js** installed on your computer.

### Install Node.js

1. Download from: https://nodejs.org/ (LTS version recommended)
2. Run the installer and follow the steps
3. Restart your computer (or close and reopen PowerShell)
4. Verify installation:
   ```powershell
   node --version
   npm --version
   ```
   You should see version numbers printed.

## Setup Steps  

### 1. Navigate to Project Folder

```powershell
cd "c:\Users\Imran Khan\Desktop\TDP-01"
```

### 2. Install Dependencies

```powershell
npm install
```

This will create a `node_modules` folder and download `express` and `cors` packages.

Expected output:
```
added 50 packages, and audited 51 packages
```

### 3. Verify Files Are Present

You should have:
- `index.html` — Front-end (single-page app)
- `style.css` — Styling
- `script.js` — Front-end logic with login form
- `server.js` — Node.js backend
- `package.json` — Dependencies
- `node_modules/` — Downloaded packages
- `logins.json` — Will be created on first login (stores login data)

### 4. Run the Backend

```powershell
npm start
```

You should see:
```
[SERVER] Listening on http://localhost:3000
[SERVER] CORS enabled for all origins
[SERVER] POST /api/login to submit login data
```

**Keep this terminal open** while using the site.

### 5. Run the Front-End (in a new PowerShell window)

```powershell
cd "c:\Users\Imran Khan\Desktop\TDP-01"
python -m http.server 8000
```

You should see:
```
Serving HTTP on 0.0.0.0 port 8000
```

### 6. Open in Browser

Open your web browser and go to:
```
http://localhost:8000
```

Click on **Login** in the navigation, enter any email and password (min 6 chars), and click **Login**.

### 7. Check Saved Data

The backend saves all login attempts to `logins.json` in the project folder. 
- You can open this file with any text editor to see the data
- Each login shows: email, password, timestamp

### Troubleshooting

**Error: npm is not recognized**
- Node.js is not installed. Download and install from https://nodejs.org/

**Error: Failed to fetch when logging in**
- Backend is not running. Make sure you have `npm start` running in a terminal
- Check that port 3000 is not blocked by firewall

**Error: Cannot find module 'express' / 'cors'**
- Run `npm install` again
- Delete `node_modules` folder and `package-lock.json`, then run `npm install`

**Data not saving to logins.json**
- Check backend terminal for error messages
- Make sure the project folder has write permissions
- Ensure you're not running the app as a restricted user

## File Descriptions

- **server.js** — Express backend server that receives POST requests from login form
- **package.json** — Lists dependencies and startup scripts
- **logins.json** — JSON file where all login data is appended (created automatically)
- **index.html** — Main HTML with all pages (home, courses, login, register, quiz)
- **style.css** — Complete styling for responsive design
- **script.js** — Front-end routing, forms, and API calls

## Summary

```
Terminal 1: npm start         → Backend on http://localhost:3000
Terminal 2: python -m http.server 8000  → Front-end on http://localhost:8000

Browser: http://localhost:8000  → Open the site
         Login and see data saved to logins.json
```

---
Last updated: Jan 9, 2026
