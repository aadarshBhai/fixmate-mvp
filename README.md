# FixMate — Laptop Repair Marketplace MVP (Bengaluru)

A mobile-first, full-stack MVP connecting laptop owners in Bengaluru with independent, admin-verified local repair technicians.

> **Repair Now. Pay Later.** — Financing availability is subject to partner approval. FixMate does not own repair centres, does not include pickup/delivery in this pilot, and is not a lender.

## Project Structure

```
fixmate/
├── backend/    # Node.js + Express + TypeScript + MongoDB (Mongoose) + JWT RBAC + Multer
└── frontend/   # React + TypeScript + Vite + Tailwind CSS
```

## Roles & Portals

- **Customer:** `/customer/register`, `/customer/login`, `/customer/dashboard`, `/technicians`, `/technicians/:id`, `/book/:technicianId`, `/bookings/:id`
- **Technician:** `/technician/register`, `/technician/login`, `/technician/dashboard`
- **Admin (no public registration):** `/admin/login`, `/admin/dashboard`

## Environment Setup

### 1. Backend (`fixmate/backend/.env`)

Copy `.env.example` to `.env` and fill in your MongoDB URI (local MongoDB or MongoDB Atlas), a strong `JWT_SECRET`, and initial admin credentials:

```bash
cd fixmate/backend
copy .env.example .env
npm install
```

### 2. Provision the Initial Admin Account (Protected Seed)

Public admin registration is intentionally disabled. Run the protected seed script once:

```bash
npm run seed:admin
```

This creates/updates the admin account from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` and ensures the 9 standard laptop repair service categories exist. **It creates zero fake technicians, zero fake customers, zero fake reviews, and zero fake bookings.**

### 3. Run the Backend API

```bash
npm run dev
```

API runs on `http://localhost:5000` (health check: `GET /api/health`).

### 4. Frontend (`fixmate/frontend`)

```bash
cd fixmate/frontend
copy .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` and proxies `/api` and `/uploads` to `http://localhost:5000`.

## Key Integrity & Workflow Rules

1. **Zero fake data:** Empty collections render clean empty states with calls to action.
2. **Admin-only technician approval:** Every newly registered shop starts with `approvalStatus: 'pending'`. Technicians cannot self-approve, and public search (`/api/technicians`) strictly filters `approvalStatus: 'approved'`.
3. **Mandatory quotation approval:** The backend blocks moving a booking to `Repair in Progress`, `Ready for Collection`, or `Completed` unless the latest quotation version is approved by the customer. Revising a quotation bumps the version and resets approval to `pending`.
4. **Verified reviews only:** Customers can submit one review only after a booking reaches `Completed`. Technician ratings are computed strictly from real `Review` documents.
5. **Honest EMI enquiry flow:** Customers can submit manual EMI enquiries managed by the FixMate admin. No fabricated interest rates, calculators, or fake lending approvals exist.
6. **Physical shop visits only:** No pickup/delivery, mobile/TV repairs, in-app chat, or AI diagnosis are included in this MVP.

## Deployment Notes

- Build backend: `cd fixmate/backend && npm run build && npm start`
- Build frontend: `cd fixmate/frontend && npm run build` (serve `dist/` and set `VITE_API_BASE_URL` to your deployed API URL)
- Use MongoDB Atlas or a managed MongoDB instance for `MONGODB_URI`, set `NODE_ENV=production`, a strong random `JWT_SECRET`, and `CLIENT_URL` matching your production frontend origin.
- For persistent shop photo hosting across serverless/container restarts, swap Multer disk storage in `backend/src/middleware/upload.ts` to object storage (e.g., S3 / Cloudflare R2 / Cloudinary).
