# Véra Jewels

A full-stack jewelry e-commerce platform with product management, custom order handling, repair tracking, a POS terminal, and a comprehensive admin CMS.

> This is a generalised rebuild of production patterns with mock data, built to demonstrate architecture and implementation approach.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 19, Tailwind CSS v4 |
| Database | PostgreSQL 16 via Prisma ORM |
| Storage | MinIO (S3-compatible) |
| Payments | UPayments (KNET, Visa, credit card) |
| Email | Resend |
| Infrastructure | Docker Compose |

## Features

- Product catalogue with categories, collections, variants, and add-ons
- Shop with filtering, sorting, search, and wishlist
- Bespoke / custom order inquiry flow
- Cart, checkout, and payment via UPayments
- Gift card purchase and redemption
- Repair job tracking with status workflow
- POS terminal for in-store sales
- Quotation builder with PDF export
- Invoice generation (PDF)
- Role-based admin CMS (admin, employee)
- Activity log
- Abandoned cart recovery (cron)
- Newsletter subscriber management
- Media library with MinIO storage

## Quick Start

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Git

### 1. Clone and configure

```bash
git clone https://github.com/Kjanoudii/vera-jewels.git
cd vera-jewels
cp .env.example .env
```

Edit `.env` and fill in:
- `JWT_SECRET` — any random string, 32+ characters
- `UPAYMENTS_API_KEY` / `UPAYMENTS_SECRET_KEY` — UPayments sandbox credentials
- `RESEND_API_KEY` — Resend API key (or leave blank to skip emails)

### 2. Start the stack

```bash
docker compose up --build -d
```

This starts the database, MinIO storage, runs all Prisma migrations automatically, and starts the app.

| Service | URL |
|---|---|
| App | http://localhost:3000 |
| MinIO console | http://localhost:9001 |

### 3. Seed demo data

```bash
docker compose exec app npx prisma db seed
```

Creates an admin account (`admin@verajewels.com` / `Admin1234!`), sample products, categories, collections, and orders with realistic mock data.

### 4. Log into the admin

Go to [http://localhost:3000/admin](http://localhost:3000/admin) and log in with the seeded admin credentials.

## Project Structure

```
vera-jewels/
├── src/
│   ├── app/           # Next.js App Router (pages + API routes)
│   ├── components/    # Shared UI components
│   ├── context/       # Cart, wishlist, currency contexts
│   └── lib/           # DB, auth, email, PDF, media utils
├── prisma/
│   ├── schema.prisma
│   └── seed.js
├── public/
├── Dockerfile
├── docker-compose.yml
└── .env.example
```

## Architecture Notes

- **Auth:** JWT stored in an httpOnly cookie. Role-based access (`admin`, `employee`, `customer`) enforced in middleware and API routes.
- **Storage:** Files uploaded to MinIO via the S3 SDK, served back through `/api/media/[...key]` to keep the bucket private.
- **Payments:** UPayments HMAC-signed payload. Backend initiates redirect, handles browser callback and server-side verify — idempotent by payment reference.
- **Gift cards:** Codes issued automatically on payment confirmation. Balance deducted at confirmation, not cart creation.
- **Migrations:** Applied automatically on startup via `prisma migrate deploy`.
- **PDFs:** Invoices and quotations generated server-side with `@react-pdf/renderer`.
