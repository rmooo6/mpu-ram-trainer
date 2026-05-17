# MPU Ram Trainer — Auth Testing Playbook

## Setup
- Admin seeded on startup: email `admin@mpu-trainer.app`, password `Admin@1234`
- JWT_SECRET set in /app/backend/.env
- bcrypt hashes start with `$2b$`
- Indexes: users.email (unique), users.id, login_attempts.identifier

## Cookies + Bearer hybrid
Login/register set httpOnly cookies AND return `access_token` in the JSON body.
Frontend uses Bearer header from the JSON token (stored in localStorage).
Either method works for protected routes.

## Tests
1. Register: `POST /api/auth/register` with email/password — returns user + access_token.
2. Login: `POST /api/auth/login` — returns user + access_token + cookies.
3. Me: `GET /api/auth/me` with `Authorization: Bearer <token>` — returns current user.
4. Admin: login as admin, then `GET /api/admin/stats` — must return 200.
5. Non-admin to admin endpoint — must return 403.
6. Brute force: 6 wrong logins — returns 429.
