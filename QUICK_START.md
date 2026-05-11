# Quick Start Guide

## What's Ready Now

✅ **Phase 1**: Data Architecture (MongoDB + Neo4j)  
✅ **Phase 2**: FastAPI Backend with 16 endpoints  
✅ **Phase 3**: React scaffolding ready  
✅ **Phase 4**: Advanced graph algorithms implemented  

---

## Option 1: Desktop GUI (Fastest)

```powershell
cd C:\Users\Hp\WebstormProjects\GamePreference
python run.py
```

**Features:**
- Multi-tab dashboard (Search, Clustering, Graph, Recommendations)
- Works offline with fallback sample data
- Tkinter interface

---

## Option 2: API Server (For Frontend Integration)

```powershell
cd C:\Users\Hp\WebstormProjects\GamePreference
python -m src.api.server
```

**Access:**
- API: `http://localhost:8000`
- Swagger Docs: `http://localhost:8000/docs`
- Health: `http://localhost:8000/health`

**Example Requests:**
```bash
curl http://localhost:8000/api/games/?query=Elden&limit=5
curl http://localhost:8000/api/graph/pagerank/?top_n=10
curl http://localhost:8000/api/analytics/overview/
```

---

## Option 3: Run All Tests

```powershell
cd C:\Users\Hp\WebstormProjects\GamePreference
python tests\smoke_runner.py    # Integration test
python tests\test_api.py        # API endpoint test
```

---

## IDE Setup (WebStorm/PyCharm)

1. Open project: `C:\Users\Hp\WebstormProjects\GamePreference`
2. `File > Settings > Project > Python Interpreter`
3. Select: `.venv\Scripts\python.exe`
4. `File > Invalidate Caches / Restart`
5. ✅ All red errors gone!

---

## What Each Directory Does

```
src/app/          - Tkinter GUI
src/data/         - MongoDB + Neo4j access
src/analytics/    - K-Means clustering
src/api/          - FastAPI backend (NEW)
src/recommendation/ - Game recommendations
tests/            - Test suites
scripts/          - Database seeding
```

---

## Database Setup (Optional - For Real Data)

```powershell
# Seed both MongoDB and Neo4j
python scripts\seed_all.py

# Or reset and reseed
python scripts\seed_all.py --reset
```

---

## Key Files for Reference

| File | Purpose |
|------|---------|
| `API_DOCS.md` | Complete API reference |
| `README.md` | Project overview |
| `PHASE_IMPLEMENTATION.md` | What was built |
| `requirements.txt` | All dependencies |

---

## Next: React Frontend (Phase 3)

When you're ready to build the frontend:

```bash
npx create-react-app game-preference-dashboard
cd game-preference-dashboard
npm install react-force-graph axios react-router-dom
# Follow API_DOCS.md for endpoint integration
```

---

## Troubleshooting

### API Not Starting
```powershell
# Verify imports
python -c "from src.api.server import app; print('OK')"

# Check dependencies
pip install fastapi uvicorn
```

### IDE Errors Not Gone
```powershell
# Reset IDE cache
cd C:\Users\Hp\WebstormProjects\GamePreference
Copy-Item .idea .idea_backup -Recurse -Force 2>$null
Remove-Item .idea -Recurse -Force 2>$null
# Reopen project
```

### Tests Failing
```powershell
# Reinstall dependencies
pip install -r requirements.txt

# Run smoke test with verbose output
python -u tests\smoke_runner.py
```

---

## One-Line Commands

```powershell
# Start GUI
python run.py

# Start API
python -m src.api.server

# Test everything
python tests/smoke_runner.py && python tests/test_api.py

# Check API health
curl http://localhost:8000/health
```

---

## API Endpoint Cheat Sheet

```
Games
  GET /api/games/?query=text&genre=Action&limit=10
  GET /api/games/genres/

Graph
  GET /api/graph/network/?limit=50
  GET /api/graph/pagerank/?top_n=10
  GET /api/graph/shortest-path/?source=X&target=Y

Analytics
  GET /api/analytics/overview/
  GET /api/analytics/user-clusters/
  GET /api/analytics/trending-games/

Recommendations
  GET /api/recommendations/{user_id}?top_n=5
```

See **`API_DOCS.md`** for full details.

---

## Support

All code is documented with:
- Inline comments
- Type hints
- Pydantic schemas
- Example requests/responses

Refer to:
- `API_DOCS.md` for endpoint reference
- `PHASE_IMPLEMENTATION.md` for architecture details
- Code inline documentation

---

**Ready to use!** 🚀

Start with `python run.py` or `python -m src.api.server`

