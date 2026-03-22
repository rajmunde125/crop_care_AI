# CropCare AI — Plug & Play for `webintservices.com`

This document explains how to use the **`CROP`** folder as a plug‑and‑play CropCare AI app and surface it under your existing website `https://webintservices.com/` (for example at `https://webintservices.com/cropcare-ai` or `https://webintservices.com/labs/cropcare-ai`).

---

## 1. Prerequisite Checklist (Infra & Access)

Before deploying, confirm you have:

- **Hosting that supports Node.js** (Next.js app)
  - Either:
    - A VPS / cloud server (Linux) with **Node.js 18+** and **npm**, or
    - A managed platform like **Vercel**, **Render**, **Azure Web App**, **AWS Elastic Beanstalk**, etc.
- **Hosting for Python 3.10+** (FastAPI ML service)
  - Same server as the Node app, or a separate small VM / container.
- **Domain & routing control for `webintservices.com`**
  - Ability to:
    - Add **DNS** records (A / CNAME) or
    - Configure a **reverse proxy** (e.g. NGINX, Apache, or cloud load balancer / Application Gateway).
- **Environment configuration capability**
  - A way to set environment variables:
    - `DATABASE_URL`
    - `JWT_SECRET`
    - `ML_SERVICE_URL`
    - (optional) `HF_TOKEN`
- **Build tools installed on the build machine**
  - `git` (or other method to upload this folder)
  - `npm`, `npx`, `python`, `pip`
  - **SQLite** support (bundled with Prisma for file‑based DB).
- **Security & compliance basics**
  - TLS/HTTPS enabled on `webintservices.com`
  - Ability to rotate secrets (e.g., change `JWT_SECRET`)
  - Basic firewall rules (only expose ports 80/443/optional 8000 if needed).

Once all of the above are true, you can treat this `CROP` folder as a self‑contained app to plug into your infrastructure.

---

## 2. Where This Folder Fits

- Keep the entire `CROP` folder **as‑is** in your source control (e.g. a repo like `webintservices-cropcare-ai`).
- Your main `webintservices.com` marketing site does **not** need to be changed deeply:
  - Just add:
    - A **menu/link** (e.g. “CropCare AI”) pointing to the deployed app URL, such as:
      - `https://webintservices.com/cropcare-ai`
      - or `https://ai.webintservices.com`
  - Use your web server or cloud configuration to **route that path/subdomain** to this app’s server.

---

## 3. High-Level Deployment Options

Pick one of these common patterns:

### Option A — Separate Subdomain (simplest)

- Deploy this Next.js app + ML service on a separate server or platform.
- Point a subdomain (e.g. `ai.webintservices.com` or `cropcare.webintservices.com`) to that deployment.
- From the main site:
  - Add a button/link to that subdomain.

### Option B — Sub‑path (e.g. `/cropcare-ai`)

- Run the Next.js server on a private port internally (e.g. `http://localhost:3000`).
- Use NGINX/Apache (or cloud equivalent) in front of both the marketing site and this app.
- Configure a reverse proxy such as:

```nginx
location /cropcare-ai/ {
  proxy_pass http://localhost:3000/;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}
```

- Then users access: `https://webintservices.com/cropcare-ai`.

---

## 4. Deploying the CropCare AI App (Server Steps)

Below assumes a single Linux server VM where you host both the Next.js app and the ML service.

### 4.1. Copy the Folder

On your server:

```bash
git clone <your-repo-containing-CROP> /opt/cropcare-ai
cd /opt/cropcare-ai
```

If you’re copying files via SFTP/FTP instead of git, ensure the structure remains:

- `CROP/`
  - `src/`, `prisma/`, `ml-service/`, `public/`, `package.json`, `DESIGN.md`, `README.md`, etc.

### 4.2. Configure Environment

Create `.env` in `/opt/cropcare-ai`:

```bash
DATABASE_URL="file:./dev.db"
JWT_SECRET="a-very-long-random-secret-string"
ML_SERVICE_URL="http://localhost:8000"
HF_TOKEN=""  # optional
```

### 4.3. Install Node / JS Dependencies

```bash
cd /opt/cropcare-ai
npm install
```

Run Prisma migration (initial DB setup):

```bash
npx prisma migrate dev --name init
```

### 4.4. Install Python / ML Dependencies

```bash
cd /opt/cropcare-ai/ml-service
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 4.5. Run Services (for first tests)

- Start ML service:

```bash
cd /opt/cropcare-ai/ml-service
source .venv/bin/activate
uvicorn app:app --host 0.0.0.0 --port 8000
```

- In another shell, start Next.js app:

```bash
cd /opt/cropcare-ai
npm run dev    # or npm run build && npm start for production mode
```

Verify locally from the server:

- `curl http://localhost:8000/health`
- `curl http://localhost:3000`

Once working, wire it behind your domain using the reverse proxy/subdomain options described above.

---

## 5. Production Hardening Checklist

Before exposing to real users under `https://webintservices.com`:

- **[ ] HTTPS enabled** and enforced (redirect HTTP → HTTPS).
- **[ ] Strong `JWT_SECRET`** stored securely (not committed to git).
- **[ ] Regular backups** or export of `dev.db` (or move to a managed DB later).
- **[ ] Process managers** for services:
  - Use `pm2`, `systemd`, or similar to keep:
    - Next.js server running
    - `uvicorn` ML service running
- **[ ] Basic monitoring & logs**
  - Log access and error logs from NGINX/Apache/Next.js/FastAPI.
- **[ ] CORS and cookie security**
  - App already uses httpOnly cookies; ensure your reverse proxy preserves headers.
- **[ ] Resource limits**
  - Optionally set memory/CPU limits if using containers.

---

## 6. Quick “Go Live” Checklist for `webintservices.com`

1. **[ ]** Deploy the `CROP` app to a server / platform and verify `http://server:3000` works.
2. **[ ]** Deploy the ML service and verify `http://server:8000/health` → `{ "status": "ok", ... }`.
3. **[ ]** Configure **DNS / reverse proxy** so:
   - `https://webintservices.com/cropcare-ai` (or a subdomain) points to the Next.js app.
4. **[ ]** On `webintservices.com` marketing site:
   - Add a **menu/link/button** “CropCare AI” pointing to the new path/subdomain.
5. **[ ]** Test full flow:
   - Register → Login → Upload image → View report → Download TXT.

After these steps, CropCare AI is effectively **plug‑and‑play** from your main `webintservices.com` presence. 

