## Recify Monorepo

This workspace contains the Recify mobile app (React Native + Expo) and a FastAPI backend.

### Prerequisites

- Node 18+ and npm for the frontend
- Python 3.11+ for the backend

### Local Development

#### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- `GET /health` – service status check
- `GET /recipes` – returns dummy recipes with macro breakdowns for the homepage list

#### Frontend

```bash
cd frontend
npm install
EXPO_PUBLIC_API_URL=http://localhost:8000 npm run start
```

- Bottom tabs include **Feed** (coming soon screen), **Add Recipe** (URL submission form), and **Your Recipes** (dummy list powered by the backend).
