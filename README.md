# ☕ BrewVote — Coffee Rating App

![CI](https://github.com/your-username/brewvote/actions/workflows/ci.yml/badge.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38BDF8?logo=tailwindcss)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python)
![License](https://img.shields.io/badge/License-MIT-green)

A **production-ready, full-stack Coffee Rating application** where users can browse, search, filter, and vote on the world's finest coffees. Built with modern architecture principles — clean separation of concerns, optimistic UI updates, async backend, and Docker support.

---

## 📸 Screenshots

> _Add screenshots here after running the app locally._

| Home / Hero | Browse & Filter | Leaderboard |
|---|---|---|
| `screenshot-home.png` | `screenshot-browse.png` | `screenshot-leaderboard.png` |

---

## ✨ Features

### Core
- 📋 Dynamic coffee listing from PostgreSQL/SQLite backend
- 👍👎 Upvote / Downvote with real-time count updates
- ⚡ **Optimistic UI** — vote counts update instantly before server confirms
- 🛡️ Vote debounce — prevents rapid spam clicks (per IP, per coffee)
- 🗄️ All votes persisted to database

### UX & Design
- 🔍 Full-text search across name, origin, description
- 🔥 Filter by roast type (Light / Medium / Dark / Extra Dark)
- 📊 Sort by Top Rated, Most Upvoted, A–Z, Newest
- 📄 Pagination with smart page controls
- 💀 Loading skeletons on every data-fetching view
- 🌙 Dark / Light mode toggle (persisted to localStorage)
- 📱 Mobile-first responsive design
- 🎞️ Framer Motion animations throughout

### Dashboard & Stats
- 🏆 Leaderboard — top coffees by net votes
- 📈 Global stats — total coffees, votes, upvotes, top rated
- ☕ Individual coffee detail pages

### Backend / Infrastructure
- 🔀 REST API with versioning (`/api/v1/`)
- 🚦 Rate limiting (100 req/min per IP, in-memory)
- 📝 Structured request/response logging with file output
- 🏥 Health check endpoint (`/health`)
- 🐳 Docker + Docker Compose ready
- ⚙️ `.env`-based configuration
- 🔁 CI/CD via GitHub Actions
- 📮 Postman collection included

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18 + Vite, Tailwind CSS, Framer Motion, Axios, React Router v7, react-hot-toast |
| **Backend** | Python FastAPI, SQLAlchemy (async), Pydantic v2, Uvicorn |
| **Database** | SQLite (dev) / PostgreSQL (production) |
| **Infra** | Docker, Docker Compose, Nginx |
| **CI/CD** | GitHub Actions |
| **Dev Tools** | ESLint, Prettier, ruff |

---

## 🏗 Architecture

```
brewvote/
├── backend/                  # FastAPI Python service
│   ├── app/
│   │   ├── api/v1/           # Versioned API routes + endpoints
│   │   ├── core/             # Config, logging
│   │   ├── db/               # SQLAlchemy engine, session, seed
│   │   ├── middleware/        # Rate limiter
│   │   ├── models/           # ORM models (Coffee, Vote)
│   │   ├── schemas/          # Pydantic request/response schemas
│   │   ├── services/         # Business logic (CoffeeService)
│   │   └── main.py           # App factory, middleware, routes
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/                 # React + Vite SPA
│   ├── src/
│   │   ├── components/
│   │   │   ├── coffee/       # CoffeeCard, CoffeeGrid, SearchFilterBar
│   │   │   ├── layout/       # Navbar, Footer
│   │   │   └── ui/           # Skeleton, EmptyState, Pagination, StatCard
│   │   ├── context/          # ThemeContext (dark/light)
│   │   ├── hooks/            # useCoffees, useStats, useDebounce
│   │   ├── pages/            # HomePage, CoffeesPage, CoffeeDetailPage, LeaderboardPage
│   │   ├── services/         # Axios API client with cache + interceptors
│   │   └── styles/           # Tailwind globals + custom CSS
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .env.example
│
├── docker-compose.yml
├── .github/workflows/ci.yml
└── BrewVote_API.postman_collection.json
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 20+
- **Python** 3.12+
- **Git**

---

### 1 — Clone

```bash
git clone https://github.com/your-username/brewvote.git
cd brewvote
```

---

### 2 — Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy and configure environment
cp .env.example .env
# (edit .env if needed — SQLite works out of the box)

# Seed the database with 12 sample coffees
python -m app.db.seed

# Start the API
uvicorn app.main:app --reload --port 8000
```

API docs → http://localhost:8000/api/v1/docs

---

### 3 — Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy env
cp .env.example .env
# Confirm VITE_API_BASE_URL=http://localhost:8000/api/v1

# Start dev server
npm run dev
```

App → http://localhost:5173

---

## 🐳 Docker (Full Stack)

```bash
# From project root
docker-compose up --build

# Or detached
docker-compose up -d --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:80 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/api/v1/docs |
| PostgreSQL | localhost:5432 |

---

## 🔧 Environment Variables

### Backend (`backend/.env`)

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `sqlite+aiosqlite:///./coffee_rating.db` | Database connection string |
| `ENVIRONMENT` | `development` | `development` or `production` |
| `DEBUG` | `true` | SQLAlchemy query logging |
| `ALLOWED_ORIGINS` | `["http://localhost:5173"]` | CORS allowed origins |
| `RATE_LIMIT_REQUESTS` | `100` | Max requests per window |
| `RATE_LIMIT_WINDOW_SECONDS` | `60` | Rate limit window size |
| `VOTE_DEBOUNCE_SECONDS` | `2` | Min seconds between same-IP votes |

### Frontend (`frontend/.env`)

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000/api/v1` | Backend API URL |

---

## 📡 API Endpoints

### Coffees

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/coffees` | List coffees (search, filter, sort, paginate) |
| `GET` | `/api/v1/coffees/{id}` | Get coffee by ID |
| `POST` | `/api/v1/coffees` | Create new coffee |
| `PATCH` | `/api/v1/coffees/{id}` | Update coffee |
| `DELETE` | `/api/v1/coffees/{id}` | Delete coffee |
| `POST` | `/api/v1/coffees/{id}/vote/up` | Upvote |
| `POST` | `/api/v1/coffees/{id}/vote/down` | Downvote |
| `GET` | `/api/v1/coffees/stats` | Global statistics |
| `GET` | `/api/v1/coffees/leaderboard` | Top rated coffees |

### Query Parameters — `GET /api/v1/coffees`

| Param | Type | Default | Options |
|---|---|---|---|
| `page` | int | 1 | ≥ 1 |
| `page_size` | int | 12 | 1–50 |
| `search` | string | — | Name / origin / description |
| `roast_type` | string | — | Light / Medium / Medium-Dark / Dark / Extra Dark |
| `sort_by` | string | `net_votes` | `net_votes`, `upvotes`, `name`, `created_at` |
| `sort_order` | string | `desc` | `asc`, `desc` |

---

## 📮 API Testing (Postman)

Import `BrewVote_API.postman_collection.json` into Postman.  
Set `baseUrl` variable to `http://localhost:8000/api/v1`.

---

## ☁️ Deployment

### Frontend → Vercel / Netlify
```bash
cd frontend
npm run build
# Deploy /dist to Vercel or Netlify
# Set env: VITE_API_BASE_URL=https://your-api.onrender.com/api/v1
```

### Backend → Render / Railway
1. Connect your GitHub repo
2. Set build command: `pip install -r requirements.txt`
3. Set start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Add environment variables (DATABASE_URL pointing to Neon/Supabase)

### Database → Neon (Postgres, free tier)
1. Create project at https://neon.tech
2. Copy connection string: `postgresql+asyncpg://user:pass@host/dbname`
3. Set as `DATABASE_URL` in your backend service

---

## 🌿 Git & GitHub

```bash
# Initialize
git init
git add .
git commit -m "feat: initial production-ready Coffee Rating App"

# Create GitHub repo at https://github.com/new
git remote add origin https://github.com/your-username/brewvote.git
git branch -M main
git push -u origin main

# Feature branch workflow
git checkout -b feat/add-coffee-comments
git add .
git commit -m "feat: add comment system to coffee cards"
git push origin feat/add-coffee-comments
# → Open Pull Request on GitHub
```

### Commit message convention (Conventional Commits)
```
feat: add leaderboard page
fix: resolve vote debounce race condition
chore: update dependencies
docs: add deployment instructions
refactor: extract CoffeeCard into reusable component
test: add unit tests for CoffeeService
```

### Suggested repo names
- `brewvote`
- `coffee-rater`
- `the-brew-board`
- `coffee-rating-app`

---

## 🔮 Future Enhancements

- [ ] User authentication (JWT / OAuth)
- [ ] Comments on each coffee
- [ ] User profiles and voting history
- [ ] Image upload (Cloudinary / S3)
- [ ] Email notifications for top-rated
- [ ] Redis-backed rate limiting (replace in-memory)
- [ ] WebSocket real-time vote sync
- [ ] PWA / offline support
- [ ] Admin dashboard for coffee management
- [ ] Export leaderboard as PDF/CSV
- [ ] i18n / multi-language support
- [ ] Alembic database migrations
- [ ] Full test suite (pytest + Playwright)

---

## 📄 License

MIT License — free for personal and commercial use.

---

> Built with ❤️ and too much coffee.
