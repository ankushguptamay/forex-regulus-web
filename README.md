# Forex Web — Admin Backend

Node.js + Express + Sequelize (MySQL) backend with JWT access/refresh authentication,
session tracking, and a login audit trail. Admins log in with email/password and manage:

- **Contact-us submissions** uploaded by website visitors
- **FAQs**
- **Page content** — website sections (footer, header, home sections...) each with many cards
- **Sessions & login history** for their own account

## Tech stack

Express · Sequelize 6 · MySQL (mysql2) · JWT (access + refresh) · bcryptjs · Joi ·
helmet · compression · morgan + winston · express-rate-limit · dotenv · cors

## Setup

```
npm install
cp .env.example .env          # fill DB creds + JWT secrets
npm run db:create         # create database
npm run db:migrate        # Run migration
npm run db:drop           # drop database
npm run db:migrate:create -- <name>    # create new migration 
npm run db:migrate:undo     # roll back     
npm run db:seed               # creates the default admin
npm run dev
```

The seeder creates an admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`
(default `admin@forexweb.com` / `Admin@123`). Change these before going live.

## Authentication (cookie-based)

Two tokens, with the refresh token kept in an **httpOnly cookie** (not in the response
body), so client-side JavaScript can never read it — this protects it from XSS.

1. `POST /api/auth/login` with `{ email, password }`:
   - Sets `refreshToken` as an httpOnly, sameSite cookie scoped to `/api/auth`.
   - Sets `accessToken` as an httpOnly cookie (path `/`) **and** returns it in the body
     (so header-based clients like mobile apps can use `Authorization: Bearer <token>`).
   - Creates a **session** row (hashed refresh token + IP + user-agent) and writes a
     **login_record** (success/failed with a reason).
2. Protected routes accept the access token from either the `Authorization: Bearer`
   header or the `accessToken` cookie. Access tokens are short-lived (default 15m).
3. `POST /api/auth/refresh` reads the refresh token **from the cookie** (no request body),
   rotates both tokens, and sets fresh cookies. Replaying an old refresh token triggers
   reuse detection and revokes the session.
4. `POST /api/auth/logout` revokes the session and clears both cookies. Revocation is
   immediate because every protected request re-checks the session.

Browser clients must send requests with credentials (`fetch(url, { credentials: 'include' })`
or axios `withCredentials: true`), and `CORS_ORIGIN` must be your exact frontend origin.

The DB stores only a SHA-256 hash of the refresh token, never the raw value.

> **Cookies cross-origin:** sameSite is `lax` in dev and `none` (requires HTTPS/`secure`)
> in production. If your frontend is on a different origin, serve over HTTPS in prod or
> proxy the API under the same origin in dev. If you rely on the access-token *cookie*
> for mutating requests, add CSRF protection.

### Auth endpoints

Public: `POST /api/auth/login`, `POST /api/auth/refresh`
Protected: `POST /api/auth/logout`, `GET /api/auth/me`,
`POST /api/auth/change-password`, `POST /api/auth/admins`

(Sessions and login attempts are still recorded in the DB; the read-only listing
endpoints were removed.)


## Page content model

A `PageContent` is one website section and has many `Card`s:

```
PageContent { page, sortHeading, heading, description, image, sortOrder, isActive }
  └── hasMany Card { heading, image, description, sortOrder, isActive }
```

`page` groups sections (e.g. `footer`, `header`, `home-hero`); a page can have
several sections, ordered by `sortOrder`. Deleting a section cascades to its cards.

Endpoints:
- `GET  /api/content?page=footer&isActive=true` — sections + their cards (public)
- `GET  /api/content/:id` — one section with cards
- `POST /api/content` — create a section; you can pass a `cards: [...]` array to
  create the section and its cards in one transaction (admin)
- `PUT  /api/content/:id` — update section fields (admin)
- `DELETE /api/content/:id` — delete section + cards (admin)
- `GET  /api/cards` — **all cards, each with its parent page section** (admin; filter by `pageContentId|isActive|search`, paginated)
- `GET  /api/cards/:id` — one card with its parent (admin)
- `POST /api/cards` — add a card `{ pageContentId, heading, image, description }` (admin)
- `PUT /api/cards/:id`, `DELETE /api/cards/:id` (admin)

All `/api/cards` routes require admin auth. The public site reads cards via the nested `cards` array on `GET /api/content`.

Example — create the footer with two cards:

```
POST /api/content
{
  "page": "footer",
  "sortHeading": "Get in touch",
  "heading": "Footer",
  "description": "Contact details and quick links",
  "image": "/uploads/footer-bg.png",
  "cards": [
    { "heading": "Address", "image": "/uploads/pin.png", "description": "123 Market St" },
    { "heading": "Support", "image": "/uploads/mail.png", "description": "help@forexweb.com" }
  ]
}
```

## Contact-us & FAQ

- `POST /api/contact-us` (public) — submit the form. Admin: `GET /api/contact-us`
  (paginated, filter by `name|email|city|isRead|search`), `GET /:id`,
  `PATCH /:id/read`, `DELETE /:id`.
- `GET /api/faq?isActive=true` (public, paginated). Admin: `POST /api/faq`,
  `PUT /api/faq/:id`, `DELETE /api/faq/:id`.

## Security & ops middleware

- **helmet** — secure HTTP headers.
- **compression** — gzip responses.
- **morgan + winston** — HTTP + app logs to console (colorized) and `logs/*.log`.
  Set verbosity with `LOG_LEVEL`.
- **express-rate-limit** — 300 req / 15 min per IP on `/api`, plus 10 / 15 min on
  `/api/auth/login` and `/api/auth/refresh`.

Behind a reverse proxy, uncomment `app.set('trust proxy', 1)` in `src/app.js`.
Rate-limit counts are in-memory; for multiple instances use a shared store (Redis).

## Note on column naming

camelCase columns (`createdAt`, `mobileNumber`, `sortHeading`) consistently across
migrations and models, with no `underscored: true`.
