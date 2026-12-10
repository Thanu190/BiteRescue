# FoodLoop Backend API

Node.js + Express + MongoDB REST API powering the FoodLoop surplus food redistribution platform.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (`HttpOnly` cookie + `Authorization: Bearer` support) & `bcryptjs`
- **Security**: `helmet`, `cors`, `express-rate-limit`, `express-validator`
- **File Uploads**: `multer` (PNG/JPG/WEBP up to 4 MB)
- **Testing**: Jest + Supertest + `mongodb-memory-server`

## Setup

1. Copy `.env.example` to `.env` and configure `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_ORIGIN`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start MongoDB (via Docker from the repo root):
   ```bash
   docker compose up -d
   ```
4. Seed demo donor and NGO records (optional):
   ```bash
   npm run seed
   ```
5. Start the API server:
   ```bash
   npm run dev
   ```
6. Run tests:
   ```bash
   npm test
   ```

## Deployment Note on Uploads

Uploaded food images are stored temporarily under `backend/uploads/`. In containerized or serverless deployments where local disk is ephemeral, swap the `uploadFoodImage` storage adapter in `src/middleware/uploadMiddleware.js` for object storage such as AWS S3 or Cloudinary.
