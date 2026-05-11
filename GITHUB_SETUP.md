# GitHub Setup Instructions

Your project is ready to push to GitHub! Follow these steps:

## 1) Create a new GitHub repository

1. Go to [github.com/new](https://github.com/new)
2. Repository name: `game-preference-network` (or any name you prefer)
3. Description: `Steam game analytics and recommendation system with MERN + Neo4j stack`
4. Choose **Public** or **Private**
5. Do NOT initialize with README (we already have one)
6. Click **Create repository**

## 2) Copy your repository URL

After creation, you'll see a URL like:
```
https://github.com/YOUR_USERNAME/game-preference-network.git
```

## 3) Add remote and push (run this in PowerShell)

```powershell
cd C:\Users\Hp\WebstormProjects\GamePreference

git remote add origin https://github.com/YOUR_USERNAME/game-preference-network.git

git branch -M main

git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

## 4) Verify

Go to your GitHub repository URL in browser. You should see all files uploaded!

---

## What's in the repository

- ✅ **server/** - Node.js + Express backend with MongoDB + Neo4j
- ✅ **client/** - React + Vite frontend with enhanced graph visualization
- ✅ **start_all.bat** - One-click launcher for both backend and frontend
- ✅ **README.md** - Full project documentation
- ✅ **API_DOCS.md** - Complete API endpoint reference
- ✅ **.gitignore** - Already configured for Node/React

---

## If you get authentication errors

Use GitHub Personal Access Token instead:

1. Go to [GitHub Settings > Tokens](https://github.com/settings/tokens)
2. Generate a new token with `repo` scope
3. Use this command instead:

```powershell
git remote add origin https://YOUR_TOKEN@github.com/YOUR_USERNAME/game-preference-network.git
```

---

All files are committed and ready to push! 🚀

