# Carpooling (Sahyatra)

Monorepo for **Carpooling**, an intercity carpooling marketplace launching in Gujarat (Ahmedabad, Vadodara, Surat, Rajkot, Gandhinagar) and expanding to Mumbai and nationwide.

## Repository Structure

```text
carpooling/
├── frontend/
│   ├── website/    # Next.js App Router (consumer web app + /api routes)
│   ├── mobile/     # React Native + Expo passenger & driver app
│   └── admin/      # Next.js operations & verification console
├── backend/        # Prisma schema, services, repositories, integrations, jobs, tests
├── packages/       # Shared types, schemas, api-client, utils
├── infrastructure/ # Dockerfiles, compose, environment templates
└── docs/           # Architecture & API documentation
```

## Quick Start (Website)

```bash
npm install
npm run dev:website
```

Open `http://localhost:3000`.
