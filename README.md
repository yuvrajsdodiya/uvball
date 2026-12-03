# ⚽ UVCL – UEFA Champions League 2024–25

A full-stack UEFA Champions League analytics platform built to explore the 2024–25 season through fixtures, results, standings, player statistics, and an interactive dashboard.

🔗 **Live Demo:** https://uvcl.netlify.app/

---

## 📌 Overview

UVCL is a football analytics web application that brings UEFA Champions League 2024–25 data together in one place. It provides an interactive dashboard for exploring competition fixtures, match results, standings, top scorers, and assists.

The application uses API-Football to retrieve competition data, FastAPI to serve backend endpoints, and Supabase for persistent data storage.

## ✨ Features

- **Interactive Dashboard:** Responsive interface for exploring Champions League data.
- **Fixtures & Results:** Access match schedules and completed match results.
- **League Standings:** Explore competition standings.
- **Top Scorers:** Track leading goal scorers.
- **Top Assists:** View players with the most assists.
- **Football Data Integration:** Fetch competition data through API-Football.
- **Data Synchronization:** Backend workflows retrieve and store competition data.
- **Persistent Storage:** Supabase integration for storing football data.
- **Responsive UI:** Designed for desktop and mobile screens.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React.js, TypeScript |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| Database | Supabase |
| Football Data API | API-Football |
| Frontend Hosting | Netlify |
| Backend Hosting | Render |
| Version Control | Git, GitHub |

## 🏗️ Project Architecture

```text
UVCL/
│
├── frontend/
│   ├── app/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── store.py
│   │   └── ...
│   ├── requirements.txt
│   └── ...
│
├── README.md
└── ...
```

## ⚙️ Getting Started

Follow these instructions to run UVCL locally.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
cd YOUR_REPOSITORY
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Create a `.env` file inside the backend directory:

```env
API_FOOTBALL_KEY=your_api_football_key
API_FOOTBALL_BASE_URL=https://v3.football.api-sports.io
API_FOOTBALL_LEAGUE_ID=2
API_FOOTBALL_SEASON=2024

SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

CORS_ORIGINS=http://localhost:3000
```

**Important:** Never commit your `.env` file or expose your Supabase service role key or API credentials publicly.

Start the backend server:

```bash
python -m uvicorn app.main:app --reload --port 8000
```

Backend will be available at:

```text
http://localhost:8000
```

API documentation:

```text
http://localhost:8000/docs
```

### 3. Frontend Setup

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start the development server:

```bash
npm run dev
```

Frontend will be available at:

```text
http://localhost:3000
```

## 🔌 Backend API Endpoints

The FastAPI backend exposes endpoints for retrieving competition data.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| GET | `/api/overview` | Competition overview |
| GET | `/api/fixtures` | Fixture data |
| GET | `/api/{kind}` | Retrieve data by category |
| GET | `/api/provider-preview/{kind}` | Preview provider data |
| POST | `/api/sync` | Synchronize competition data |

Interactive API documentation is available at `/docs`.

## 🏆 Competition Configuration

UVCL is configured for the **2024–25 UEFA Champions League season**.

| Configuration | Value |
|---|---|
| Competition | UEFA Champions League |
| API-Football League ID | `2` |
| API Season | `2024` |
| API Provider | API-Football |

API-Football represents seasons using their starting year, so the 2024–25 season is requested using `season=2024`. 

## 🚀 Deployment

The application is deployed using the following services:

| Component | Platform |
|---|---|
| Frontend | Netlify |
| Backend | Render |
| Database | Supabase |

### Deployment Environment Variables

**Backend (Render):**
- `API_FOOTBALL_KEY`
- `API_FOOTBALL_BASE_URL`
- `API_FOOTBALL_LEAGUE_ID`
- `API_FOOTBALL_SEASON`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `CORS_ORIGINS`

**Frontend (Netlify):**
- `NEXT_PUBLIC_API_URL`

Set the frontend API URL to your deployed backend URL.

## 🔐 Security

- Keep API keys and database credentials in environment variables.
- Never upload `.env` or `.env.local` files to GitHub.
- Keep Supabase service role credentials private.
- Configure CORS to allow only trusted frontend origins.

## 📚 Resources

- [API-Football Documentation](https://www.api-football.com/documentation-v3)
- [Next.js Documentation](https://nextjs.org/docs)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Supabase Documentation](https://supabase.com/docs)
- [Netlify Documentation](https://docs.netlify.com/)
- [Render Documentation](https://render.com/docs)

## 👨‍💻 Author

**Yuvraj Singh Dodiya**

- GitHub: https://github.com/yuvraj
- LinkedIn: https://linkedin.com/in/yuvraj

---

⭐ If you find this project interesting, consider giving it a star on GitHub.

**UVCL — Bringing the UEFA Champions League 2024–25 season closer to football fans.**
