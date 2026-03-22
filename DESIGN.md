# CropCare AI — Design Summary

> **Purpose:** Single reference document for project design, architecture, and status. Update this file as the project evolves.

---

## 1. Project Overview

| Field | Value |
|-------|-------|
| **Name** | CropCare AI (raj-demo) |
| **Type** | AI-powered crop disease detection web app |
| **Target Users** | Farmers, agronomists |
| **Accuracy Target** | ~70% (fallback) / ~97% (with Hugging Face) |

### Core Capabilities

1. **Crop identification** — What the crop is
2. **Location context** — Where the crop is typically grown
3. **Disease detection** — Disease from the photo
4. **Treatment suggestions** — Symptoms, disease name, recommended actions
5. **AI verdict** — Systematic report
6. **Downloadable reports** — Per-image reports (TXT)

---

## 2. Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (Browser)                          │
│  Next.js 16 • React 19 • Tailwind CSS                             │
└───────────────────────────────┬───────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    NEXT.JS APP (localhost:3000)                   │
│  • App Router pages    • API Routes    • JWT auth (httpOnly)      │
└───────────┬─────────────────────────────────┬────────────────────┘
            │                                 │
            │ POST /api/upload                │ GET /api/diseases
            │ (multipart image + location)    │ (query by location)
            ▼                                 │
┌───────────────────────────────┐             │
│   ML SERVICE (port 8000)      │             │
│   Python FastAPI              │             │
│   • /analyze (image → report) │             │
│   • HF API or fallback        │             │
└───────────────┬───────────────┘             │
                │                             │
                └─────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    SQLite (dev.db) via Prisma                     │
│  User • Upload • DiseaseObservation                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Data Model (Prisma)

```
User
├── id (cuid)
├── email (unique)
├── password (bcrypt hashed)
├── name?
├── createdAt
└── uploads[] ──────────────────┐
                                │
Upload                           │
├── id (cuid)                    │
├── userId ──────────────────────┘
├── imagePath (stored in public/)
├── location?
├── cropName?
├── diseaseName?
├── confidence? (0–1)
├── reportData (JSON string)
└── createdAt

DiseaseObservation (aggregated from uploads)
├── id (cuid)
├── location
├── cropName
├── diseaseName
├── symptomCount (default 1)
└── lastSeen
```

---

## 4. API Design

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register user |
| POST | `/api/auth/login` | — | Login (returns JWT cookie) |
| POST | `/api/auth/logout` | — | Clear auth cookie |
| GET | `/api/auth/me` | ✓ | Current user |
| POST | `/api/upload` | ✓ | Upload image → ML analyze → save Upload + DiseaseObservation |
| GET | `/api/uploads/me` | ✓ | Last 5 uploads for current user |
| GET | `/api/reports/[id]` | ✓ | Full report JSON |
| GET | `/api/reports/[id]/download` | ✓ | Report as .txt |
| GET | `/api/diseases?location=` | — | Disease observations by location |

### ML Service

| Method | Endpoint | Input | Output |
|--------|----------|-------|--------|
| POST | `/analyze` | multipart `file` (image) | `AnalysisResult` JSON |
| GET | `/health` | — | `{ status, hf_configured }` |

---

## 5. User Flows

```
Landing → Upload Image (auth required)
                │
                ├─→ [Upload] → ML /analyze → Save Upload + DiseaseObservation
                │                    │
                │                    └─→ Show report → My Uploads / Download
                │
                ├─→ My Uploads (last 5) → Report detail / Download
                │
                ├─→ Disease Map (by location)
                │
                └─→ Register / Login (JWT cookies)
```

---

## 6. File Structure

```
raj-demo/
├── ml-service/
│   ├── app.py              # FastAPI: /analyze, /health
│   └── requirements.txt
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── public/                 # Uploaded images stored here
├── src/
│   ├── app/
│   │   ├── api/            # Auth, upload, uploads, reports, diseases
│   │   ├── diseases/
│   │   ├── login/
│   │   ├── my-uploads/
│   │   ├── register/
│   │   ├── reports/[id]/
│   │   ├── upload/
│   │   └── page.tsx (landing)
│   ├── components/        # Nav, AuthForm
│   └── lib/               # db, auth, ml
├── .env
├── dev.db
├── DESIGN.md              # This file
└── README.md
```

---

## 7. Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✓ | `file:./dev.db` |
| `JWT_SECRET` | ✓ | Secret for JWT signing |
| `ML_SERVICE_URL` | — | Default `http://localhost:8000` |
| `HF_TOKEN` | — | Hugging Face token for ~97% accuracy |

---

## 8. Design Decisions

| Decision | Rationale |
|----------|-----------|
| SQLite | Simple, file-based, no extra setup for dev |
| JWT httpOnly cookies | Secure, no XSS exposure |
| Separate ML service | Python stack for ML; easy swap of models |
| Fallback heuristics | Works without HF token (~70% accuracy) |
| Disease map | Aggregates observations for location insights |

---

## 9. Trial & Status Log

> Update this section when running trials or making notable changes.

### Last Check: 2026-03-10

| Item | Status |
|------|--------|
| Schema migrated | ✓ (init 2026-03-09) |
| DB sync | ✓ |
| Users | 0 |
| Uploads | 0 |
| Disease observations | 0 |

### How to run trials

1. `cd ml-service && python -m uvicorn app:app --reload --port 8000`
2. `npm run dev`
3. Register → Upload crop images → Check My Uploads / Disease Map

### Notes

- Database was reset/synced; prior trial data may not persist.
- HF token optional: add to `.env` for higher accuracy.

---

## 10. Future Enhancements (ideas)

- [ ] Support for more crops/diseases
- [ ] Batch upload
- [ ] Email report delivery
- [ ] Map visualization for disease observations
- [ ] Export to PDF
