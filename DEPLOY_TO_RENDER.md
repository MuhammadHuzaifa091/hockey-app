# 🚀 Deploy HockeyTrackerPro Backend to Render.com

## 📋 Prerequisites

1. ✅ GitHub account: MuhammadHuzaifa091
2. ✅ Server code ready in this folder
3. ✅ Need to create GitHub repository: `hockey-app`

---

## 🔧 Step 1: Create GitHub Repository

### **Option A: Using GitHub Website (Recommended)**

1. Go to https://github.com/MuhammadHuzaifa091
2. Click **"New"** button (green button)
3. Repository name: `hockey-app`
4. Description: `HockeyTrackerPro Backend Server with SQLite`
5. Keep it **Public** (or Private if you prefer)
6. **DO NOT** initialize with README, .gitignore, or license
7. Click **"Create repository"**

### **Option B: Using GitHub CLI**

```bash
gh repo create hockey-app --public --description "HockeyTrackerPro Backend Server"
```

---

## 📤 Step 2: Push Code to GitHub

### **Easy Way: Run the Script**

Double-click this file:
```
commit.bat
```

This will automatically:
1. Add all files
2. Commit changes
3. Set up remote
4. Push to GitHub

### **Manual Way:**

```bash
# Make sure you're in the server folder
cd server

# Add all files
git add .

# Commit
git commit -m "Initial commit: HockeyTrackerPro backend server"

# Set branch to main
git branch -M main

# Add remote (replace with your actual repo URL)
git remote add origin https://github.com/MuhammadHuzaifa091/hockey-app.git

# Push to GitHub
git push -u origin main
```

**Note:** You may need to authenticate with GitHub. Use a Personal Access Token if prompted.

---

## 🌐 Step 3: Deploy to Render.com

### **1. Go to Render.com**

Visit: https://render.com

### **2. Sign Up / Log In**

- Click **"Get Started"**
- Sign up with GitHub (recommended)
- Authorize Render to access your repositories

### **3. Create New Web Service**

- Click **"New +"** button
- Select **"Web Service"**

### **4. Connect Repository**

- Find and select: `MuhammadHuzaifa091/hockey-app`
- Click **"Connect"**

### **5. Configure Service**

Fill in these settings:

**Name:**
```
hockey-tracker-backend
```

**Region:**
```
Choose closest to you (e.g., Oregon, Frankfurt, Singapore)
```

**Branch:**
```
main
```

**Root Directory:**
```
(leave empty)
```

**Runtime:**
```
Node
```

**Build Command:**
```
npm install
```

**Start Command:**
```
node server.js
```

**Instance Type:**
```
Free
```

### **6. Environment Variables**

Click **"Advanced"** and add:

**Key:** `NODE_ENV`  
**Value:** `production`

**Key:** `PORT`  
**Value:** `10000` (Render uses this port)

### **7. Deploy**

- Click **"Create Web Service"**
- Wait for deployment (2-5 minutes)
- You'll get a URL like: `https://hockey-tracker-backend.onrender.com`

---

## ✅ Step 4: Test Your Deployment

### **Test Health Endpoint:**

Open browser:
```
https://hockey-tracker-backend.onrender.com/api/health
```

Should see:
```json
{
  "success": true,
  "message": "HockeyTrackerPro API is running",
  "timestamp": "2025-10-29T..."
}
```

### **Test Players Endpoint:**

```
https://hockey-tracker-backend.onrender.com/api/players
```

Should see:
```json
{
  "success": true,
  "data": []
}
```

---

## 🔗 Step 5: Connect Frontend

### **Update Frontend Configuration**

In your main project folder, edit `.env`:

```env
REACT_APP_API_URL=https://hockey-tracker-backend.onrender.com/api
```

Replace `hockey-tracker-backend` with your actual Render app name.

### **Rebuild Frontend**

```bash
# In the main project folder (not server)
npx expo export:web
```

### **Deploy Frontend**

Deploy the `web-build/` folder to:
- Netlify (drag & drop)
- Vercel (`vercel web-build --prod`)
- Firebase (`firebase deploy`)

---

## 📊 Your Deployed Architecture

```
User's Browser
     ↓
Frontend (Netlify/Vercel)
     ↓
HTTPS Requests
     ↓
Backend (Render.com)
     ↓
SQLite Database (on Render server)
```

---

## ⚠️ Important Notes

### **Free Tier Limitations:**

- **Render Free Tier:**
  - Server spins down after 15 minutes of inactivity
  - First request after spin-down takes 30-60 seconds
  - 750 hours/month free
  - Database persists

### **Database:**

- SQLite database is stored on Render's server
- Data persists between deployments
- Automatically backed up by Render

### **Custom Domain (Optional):**

- You can add a custom domain in Render settings
- Free SSL certificate included

---

## 🔄 Update Your App

When you make changes:

```bash
# In server folder
git add .
git commit -m "Update: description of changes"
git push origin main
```

Render will automatically redeploy!

---

## 🐛 Troubleshooting

### **Problem: "Repository not found"**

**Solution:** Make sure the repository is created on GitHub first.

### **Problem: "Authentication failed"**

**Solution:** Use a Personal Access Token:
1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Generate new token (classic)
3. Select `repo` scope
4. Use token as password when pushing

### **Problem: "Build failed on Render"**

**Solution:** Check Render logs:
1. Go to your service on Render
2. Click "Logs" tab
3. Look for error messages

### **Problem: "Cannot connect to database"**

**Solution:** Render creates the database automatically. Check:
1. Server is running (green status on Render)
2. Visit `/api/health` endpoint
3. Check Render logs for errors

---

## 📝 Summary

1. ✅ Create GitHub repo: `hockey-app`
2. ✅ Push server code to GitHub
3. ✅ Connect to Render.com
4. ✅ Configure and deploy
5. ✅ Update frontend with new API URL
6. ✅ Deploy frontend

**Your backend will be live at:**
```
https://your-app-name.onrender.com
```

---

## 🎉 You're Done!

Your HockeyTrackerPro backend is now deployed with a real SQLite database!

**Next:** Deploy your frontend and start tracking hockey stats online! 🏒
