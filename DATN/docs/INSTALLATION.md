# Installation & Deployment Guide

## Prerequisites
- Node.js >= 20.x
- npm / yarn / pnpm / bun

## Quick Start (Local Development)
1. Install dependencies:
   ```bash
   npm install
   ```
2. Setup environment variables:
   Copy `.env.example` to `.env`
3. Run development server:
   ```bash
   npm run dev
   ```
4. Access the web application at `http://localhost:3000`

## Production Build & Run
```bash
npm run build
npm run start
```

## Database Migration (Prisma / MySQL)
```bash
npx prisma db push
npx prisma db seed
```
