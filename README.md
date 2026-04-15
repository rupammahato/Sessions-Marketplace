# Ahoum SpiritualTech Sessions Marketplace

Production-style full-stack marketplace for spiritual sessions with role-based flows:
- User: browse and book sessions.
- Creator: create/manage sessions and monitor booking analytics.

## Stack
- Frontend: Next.js (client-side pages, static export served by Nginx in container)
- Backend: Django + Django REST Framework + JWT
- Database: PostgreSQL
- Infrastructure: Docker Compose (frontend, backend, db, nginx)
- Auth: OAuth token verification (Google/GitHub) by backend, JWT returned to frontend
- Bonus: Razorpay checkout endpoint (test mode), S3/MinIO-ready media config, API rate limits

## Project Layout
- backend: Django project, DRF APIs, OAuth->JWT exchange, sessions/bookings domain
- frontend: FSD-style structure (app, entities, features, widgets, shared)
- nginx: reverse proxy for frontend and backend

## 1) Setup
1. Clone repository.
2. Copy `.env.example` to `.env`.
3. Fill required environment values.
4. Build and run:

```bash
docker-compose up --build
```

Application endpoints:
- Web app: http://localhost
- API root pattern: http://localhost/api/
- Django admin: http://localhost/admin/

## 2) Environment Variables
Use `.env.example` as canonical source. Includes:
- Database credentials
- JWT secret and token expiry settings
- Frontend API URL
- Google/GitHub OAuth client credentials
- Razorpay test keys
- Optional S3/MinIO storage keys

## 3) OAuth Provider Setup
### Google
1. Go to Google Cloud Console.
2. Create OAuth 2.0 credentials.
3. Add redirect URI pointing to frontend auth callback, e.g. `http://localhost/auth/callback`.
4. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`.

### GitHub
1. Go to GitHub Developer Settings -> OAuth Apps.
2. Create OAuth App with callback URL `http://localhost/auth/callback`.
3. Set `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` in `.env`.

## 4) Demo Flow
1. Login:
   - Use provider access token to call callback format:
     - `/auth/callback?provider=google&access_token=<TOKEN>&role=user`
     - `/auth/callback?provider=github&access_token=<TOKEN>&role=creator`
2. Creator flow:
   - Go to Creator Dashboard.
   - Create a session.
   - See aggregated KPI and booking counts.
3. User flow:
   - Browse catalog on Home.
   - Open a session detail and click Book Now.
   - Booking record is created and Razorpay checkout is opened.
4. User dashboard:
   - View bookings and edit profile fields.

## 5) API Summary
- `POST /api/auth/oauth/` OAuth access token exchange to JWT
- `GET/PUT /api/auth/profile/` profile view and update
- `GET/POST /api/sessions/` public list, creator create
- `GET/PUT/DELETE /api/sessions/{id}/` detail and owner updates
- `GET/POST /api/bookings/` list/create bookings (role-aware)
- `GET /api/bookings/history/?scope=all|active|past` user booking history
- `GET /api/creator/dashboard/` creator analytics
- `POST /api/payments/razorpay/order/` Razorpay order creation
- `POST /api/payments/razorpay/verify/` Razorpay signature verification

## 6) Notes
- Backend applies DRF throttling with scoped limits for OAuth and booking endpoints.
- Media storage supports local disk by default; set `USE_S3_STORAGE=True` for MinIO/S3.
- If static files are changed on backend, restart backend service to refresh collectstatic output.
