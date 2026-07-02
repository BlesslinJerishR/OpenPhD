To run it
1. phpMyAdmin SQL tab → run backend/DB.sql (seeds admin admin@openphd.local / ChangeMe!2025)
2. cd backend && cp .env.example .env → set your phpMyAdmin MySQL DB_USER/DB_PASSWORD → npm install && npm run start:dev
3. cd frontend && npm install && npm run dev → http://localhost:3000
4. Edit frontend/src/lib/config.ts if your backend isn't at http://localhost:4000/api