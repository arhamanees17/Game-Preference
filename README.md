# Game Preference Network

یہ project اب **web-based MERN + Neo4j stack** پر based hai.

## What it does

- **MongoDB** mein game metadata store hoti hai: `title`, `genre`, `price`, `rating`, `description`
- **Neo4j** mein user-game aur game-game relationships store hoti hain
- **React dashboard** se aap:
  - games search/filter kar sakte hain
  - player clusters dekh sakte hain
  - recommendations le sakte hain
  - graph network visualize kar sakte hain

## Chosen stack

- **Frontend:** React.js + Vite
- **Backend:** Node.js + Express.js
- **Database 1:** MongoDB
- **Database 2:** Neo4j
- **Visualization:** `react-force-graph-2d`

## New structure

```text
GamePreference/
├── client/                    # React dashboard
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   ├── services/
│   │   └── styles.css
│   └── vite.config.js
│
├── server/                    # Express API
│   ├── src/
│   │   ├── index.js
│   │   ├── routes/
│   │   ├── services/
│   │   └── config/
│   ├── scripts/
│   │   ├── seedMongo.js
│   │   └── seedNeo4j.js
│   └── data/sampleData.js
│
├── package.json               # Root workspace scripts
├── README.md
└── .env.example               # Env template notes
```

## Data flow

1. Steam dataset clean hota hai
2. Game metadata MongoDB mein jati hai
3. User interactions Neo4j mein graph relationships banati hain
4. React frontend API se data uthata hai
5. Dashboard graph, analytics, aur recommendations show karta hai

## Local setup

### 1) Install dependencies

```powershell
cd C:\Users\Hp\WebstormProjects\GamePreference
npm install --prefix server
npm install --prefix client
```

### 2) Create env files

Copy these templates:

- `server\.env.example` -> `server\.env`
- `client\.env.example` -> `client\.env`

### 3) Seed sample data

```powershell
cd C:\Users\Hp\WebstormProjects\GamePreference
npm run seed --prefix server
```

### 4) Run backend

```powershell
cd C:\Users\Hp\WebstormProjects\GamePreference
npm run dev:server
```

Backend runs on `http://localhost:4000`

### 5) Run frontend

Open another terminal:

```powershell
cd C:\Users\Hp\WebstormProjects\GamePreference
npm run dev:client
```

Frontend runs on `http://localhost:5173`

## API endpoints

- `GET /api/health`
- `GET /api/games`
- `GET /api/games/genres`
- `GET /api/games/:gameId`
- `GET /api/graph/network`
- `GET /api/graph/pagerank`
- `GET /api/graph/neighbors`
- `GET /api/graph/shortest-path`
- `GET /api/graph/statistics`
- `GET /api/graph/clusters`
- `GET /api/recommendations/:userId`
- `GET /api/recommendations/clusters`
- `GET /api/analytics/overview`
- `GET /api/analytics/trending-games`

## Why this stack is easy to understand

- JavaScript everywhere: frontend + backend same language
- MongoDB handles simple document data
- Neo4j handles graph relationships cleanly
- React UI is separate and easy to explain in project presentation

## Notes

- The backend automatically falls back to sample data if MongoDB or Neo4j is not available.
- Older Python files are now legacy and are no longer the main project flow.

## GitHub upload

```powershell
cd C:\Users\Hp\WebstormProjects\GamePreference
git add .
git commit -m "migrate to MERN + Neo4j web stack"
git branch -M main
git remote add origin https://github.com/your-username/game-preference-network.git
git push -u origin main
```
