# Sahyatra Architecture

- **Frontend Website (`frontend/website`)**: Next.js App Router with route groups `(auth)`, `(passenger)`, `(driver)`, plus `rides`, `bookings`, and `/api/*` route handlers.
- **Mobile (`frontend/mobile`)**: React Native + Expo app sharing `@sahyatra/types`, `@sahyatra/schemas`, `@sahyatra/utils`, and `@sahyatra/api-client`.
- **Admin (`frontend/admin`)**: Next.js operations portal for Aadhaar/DL verification and ride moderation.
- **Backend (`backend`)**: Node.js + Express REST API (`src/server.ts`) with MongoDB (`src/db/mongo.ts` + Prisma schema), domain repositories, services, Razorpay/SMS integrations, and scheduled jobs.
