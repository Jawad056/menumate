# MenuMate – Free Deployment Guide (Netlify + Render + Neon + Cloudinary)

```
Customer mobile ──► Netlify (React frontend) ──► Render (FastAPI) ──► Neon (Postgres)
                                                        └──► Cloudinary (admin ki uploaded images)
```
Sab free hain, credit card ki zaroorat nahi (sign-up par kabhi kabhi verification maangte hain).

---
## Step 1 – Neon (Database)
1. https://neon.tech par sign up → **Create project** (name: `menumate`, region: Singapore/nearest).
2. Dashboard par **Connection string** copy karein. Aisi hogi:
   `postgresql://user:pass@ep-xxxx.aws.neon.tech/neondb?sslmode=require`
3. Isay sambhal kar rakhein – ye Step 4 mein `DATABASE_URL` banega.

## Step 2 – Cloudinary (Admin image upload)
1. https://cloudinary.com par free sign up.
2. **Dashboard → API Keys / "API Environment variable"** se `CLOUDINARY_URL` copy karein:
   `cloudinary://API_KEY:API_SECRET@CLOUD_NAME`
> Ye sirf tab zaroori hai jab admin panel se nayi dish ki image upload karni ho.
> Seed wali dishes ki images pehle se Unsplash links hain, wo isse bina chalti hain.

## Step 3 – GitHub par code daalein
1. github.com par naya repo banayein (`menumate`).
2. Project folder (jisme `backend/`, `frontend/`, `render.yaml`, `netlify.toml` hain) usme push karein:
```
cd MenuMate
git init
git add .
git commit -m "MenuMate deploy ready"
git branch -M main
git remote add origin https://github.com/<username>/menumate.git
git push -u origin main
```
(`.gitignore` pehle se `.env`, `venv`, `node_modules` ko bahar rakhta hai.)

## Step 4 – Render (Backend)
1. https://render.com → GitHub se sign up → **New + → Web Service** → apna repo select karein.
2. Settings:
   | Field | Value |
   |---|---|
   | Root Directory | `backend` |
   | Runtime | Python 3 |
   | Build Command | `pip install -r requirements.txt` |
   | Start Command | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
   | Instance Type | **Free** |
3. **Environment Variables** add karein:
   | Key | Value |
   |---|---|
   | `PYTHON_VERSION` | `3.12.3` |
   | `DATABASE_URL` | Neon wali connection string (Step 1) |
   | `SECRET_KEY` | koi lambi random string (50+ characters) |
   | `ADMIN_PASSWORD` | apna strong admin password (default `Admin@123` mat rakhein) |
   | `AUTO_SEED` | `true` (pehli baar khali DB mein demo data bhar dega; baad mein data kabhi delete nahi karta) |
   | `CORS_ORIGINS` | abhi `http://localhost:5173` rakhein, Step 6 mein badlenge |
   | `CLOUDINARY_URL` | Step 2 wali value |
   | `TAX_RATE` | `0.05` |
4. **Create Web Service**. 3-5 minute baad URL milega, jaise `https://menumate-api.onrender.com`.
5. Browser mein `https://<aapka-render-url>/api/health` kholen → `{"status":"ok"}` aana chahiye.
   `https://<aapka-render-url>/docs` par Swagger bhi khulna chahiye.

## Step 5 – Netlify (Frontend)
1. https://netlify.com → **Add new site → Import an existing project → GitHub** → repo select karein.
2. `netlify.toml` se build settings khud aa jayengi (base `frontend`, command `npm run build`, publish `dist`).
3. **Site configuration → Environment variables** (deploy se PEHLE) add karein:
   - `VITE_API_URL` = `https://<aapka-render-url>` (aakhir mein `/` nahi)
   - `VITE_WHATSAPP_NUMBER` = restaurant ka number (`923xxxxxxxxx`)
4. Deploy. Site URL milega, jaise `https://menumate-xyz.netlify.app`
   (Site name Netlify settings se badal sakte hain, jaise `menumate-lahore`).
> Vite env vars build ke waqt bakey jate hain. Value badlein to **Deploys → Trigger deploy → Clear cache and deploy site** karein.

## Step 6 – CORS theek karein (zaroori)
Render → apni service → Environment → `CORS_ORIGINS` ko Netlify URL par set karein:
```
https://menumate-xyz.netlify.app
```
Save karne par Render khud redeploy karega. (Ye na kiya to site par "Cannot reach the server" aayega.)

## Step 7 – QR Code
1. **Apni Netlify site par** `/qr` kholen: `https://menumate-xyz.netlify.app/qr`
   (localhost par nahi, warna QR localhost ka banega).
2. QR page se QR print karein ya screenshot lein, tables par laga dein.
3. Mobile se scan karke test karein, `/menu` khulna chahiye.
> Agar baad mein Netlify site ka naam ya domain badlein to QR dobara banana hoga.

## Step 8 – Render ko sone se bachayein (free)
Render free service 15 min idle rehne par so jati hai (pehli request 30-60 sec leti hai).
1. https://uptimerobot.com par free account → **Add New Monitor** → HTTP(s)
2. URL: `https://<aapka-render-url>/api/health`, interval: **5 minutes**.
Ab backend lagbhag hamesha jaga rahega.

---
## Login (deploy ke baad)
- Admin: `https://<netlify-url>/admin/login` → `admin@menumate.pk` / jo `ADMIN_PASSWORD` set kiya
- Demo customer: `customer@menumate.pk` / `Customer@123`

## Masle aaye to
| Masla | Hal |
|---|---|
| "Cannot reach the server" | `VITE_API_URL` galat hai, ya `CORS_ORIGINS` mein Netlify URL nahi |
| `/menu` refresh par 404 | `frontend/public/_redirects` file repo mein hai ya nahi dekhein |
| Render build fail | `PYTHON_VERSION=3.12.3` aur Root Directory `backend` check karein |
| DB error / SSL | Neon string mein `?sslmode=require` hona chahiye |
| Pehli load slow | Render so gaya tha, Step 8 karein |
| Image upload fail | `CLOUDINARY_URL` Render mein set karein |
| Data dobara reset karna ho | Laptop par `DATABASE_URL=<neon url> python seed.py` (SAB DATA ERASE hoga) |
