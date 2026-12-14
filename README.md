# Weather Explorer – InRisk Labs Case Study

[![FastAPI](https://img.shields.io/badge/FastAPI-0.100%2B-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38BDF8?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![GCS](https://img.shields.io/badge/Google_Cloud_Storage-GCS-4285F4?style=flat-square&logo=google-cloud)](https://cloud.google.com/storage)
[![Open-Meteo](https://img.shields.io/badge/API-Open--Meteo-FF6F00?style=flat-square)](https://open-meteo.com/)

A full-stack historical weather explorer and data ingestion platform designed for **InRisk Labs**. This application ingests historical weather parameters from the Open-Meteo API, stores raw JSON data directly to Google Cloud Storage (GCS) buckets, lists stored objects, and provides interactive visualizations (temperature trend charts and paginated data tables).

---

## Technical Stack

- **Backend Framework**: Python 3.11 + FastAPI
- **Cloud Storage**: Google Cloud Storage (`google-cloud-storage`) with automatic local filesystem fallback for seamless local development
- **Frontend Framework**: Next.js 14 (App Router) + TypeScript
- **Styling**: Tailwind CSS + Custom Glassmorphism UI
- **Data Visualization**: Recharts (interactive line charts) & Lucide Icons
- **Weather API**: Open-Meteo Historical Archive API (Free tier, no API key required)

---

## Architecture Overview

```mermaid
flowchart TD
    User([User Browser])
    Frontend[Next.js 14 Frontend - Vercel]
    Backend[FastAPI Backend - GCP Cloud Run]
    OpenMeteo[Open-Meteo API]
    GCS[(Google Cloud Storage / Local Bucket)]

    User -->|Interact & Query| Frontend
    Frontend -->|POST /store-weather-data| Backend
    Frontend -->|GET /list-weather-files| Backend
    Frontend -->|GET /weather-file-content/{file}| Backend
    Backend -->|Fetch Daily Weather| OpenMeteo
    Backend -->|Upload JSON / Read Metadata| GCS
```

---

## Features & UX Highlights

1. **Input & Validation Panel**
   - Coordinates: Latitude (`-90.0` to `90.0`), Longitude (`-180.0` to `180.0`).
   - Date range validation: Max `31` days per request, `end_date >= start_date`.
   - Quick location presets (New York, London, Tokyo, Sydney, Zurich).
   - Clear loading feedback, error messages, and success toasts with stored cloud file names.

2. **Cloud Object Browser**
   - Real-time bucket file list (`GET /list-weather-files`).
   - File search/filter by location or timestamp.
   - Metadata display: file name, size (KB), creation timestamp, storage engine (GCS vs Local).

3. **Data Visualization**
   - **Line Chart**: Temperature trends (`temperature_2m_max`, `temperature_2m_min`, `apparent_temperature_max`, `apparent_temperature_min`).
   - Interactive series toggles and dynamic temperature unit conversion (°C / °F).
   - Key metric cards showing highest max, lowest min, and average temperatures.
   - **Paginated Table**: Selectable row count (10 / 20 / 50 rows), page navigation, and CSV export functionality.

---

## Backend API Specification

| Endpoint | Method | Input / Params | Description | Response Example |
| font | --- | --- | --- | --- |
| `/store-weather-data` | `POST` | `JSON body` | Validates inputs, fetches weather data, saves raw JSON to GCS bucket. | `{"status": "ok", "file": "weather_40.7128_-74.006_2024-01-01_2024-01-14_20260808_132415.json"}` |
| `/list-weather-files` | `GET` | None | Lists all weather JSON files in bucket with metadata. | `{"status": "ok", "files": [{"name": "...", "size": 1420, "created_at": "..."}]}` |
| `/weather-file-content/{file}` | `GET` | `file` path param | Retrieves raw JSON content of a stored file. Returns `404` if not found. | `{"latitude": 40.7128, "longitude": -74.006, "daily": {...}}` |

---

## Naming Convention

Stored JSON files strictly follow the naming schema:
```text
weather_<latitude>_<longitude>_<start_date>_<end_date>_<timestamp>.json
```
*Example:* `weather_40.7128_-74.006_2024-01-01_2024-01-14_20260808_132415.json`

---

## Setup & Local Development Instructions

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Backend Setup

```bash
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run environment setup
cp .env.example .env

# Run FastAPI dev server
uvicorn main:app --reload --port 8000
```

The backend server will run at `http://localhost:8000`. You can view interactive Swagger API docs at `http://localhost:8000/docs`.

#### Running Backend Tests
```bash
cd backend
python -m pytest tests/ -v
```

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment variables
cp .env.local.example .env.local

# Start Next.js development server
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Deployment Instructions

### Deploy Backend to GCP Cloud Run (Free Tier)

1. **Build Container Image & Push to Artifact Registry / GCR**:
   ```bash
   gcloud builds submit --tag gcr.io/<PROJECT_ID>/inrisk-weather-backend backend/
   ```

2. **Deploy to Cloud Run**:
   ```bash
   gcloud run deploy inrisk-weather-backend \
     --image gcr.io/<PROJECT_ID>/inrisk-weather-backend \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars GCS_BUCKET_NAME=<YOUR_GCS_BUCKET_NAME>
   ```

### Deploy Frontend to Vercel (Free Tier)

1. Push code to a public GitHub repository.
2. Import repo into Vercel.
3. Set Environment Variable in Vercel settings:
   - `NEXT_PUBLIC_API_URL` = `https://<YOUR-CLOUD-RUN-URL>.run.app`
4. Click **Deploy**.

---

## Assumptions & Design Decisions

1. **Local Storage Fallback**: To ensure reviewer convenience without forcing manual GCS service account configuration, the backend automatically uses a local `data_bucket/` directory if GCS environment credentials are absent.
2. **Caching & API Efficiency**: The frontend works off stored cloud files once fetched, avoiding unnecessary re-querying of Open-Meteo.
3. **Pydantic Validation**: All ranges (`lat`, `lon`, date delta ≤ 31 days) are strictly validated via Pydantic model validators before calling third-party APIs.
