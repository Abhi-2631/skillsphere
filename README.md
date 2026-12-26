# SkillSphere — Complete Full-Stack Application (Steps 1–6)

All nine SkillSphere features plus real-time WebSocket messaging (first-frame JWT auth), project task boards, pagination, automated JUnit tests, Docker Compose, GitHub Codespaces DevContainer, and GitHub Actions CI.

## Option A: One-Command Docker Launch (PC or Codespaces)
```bash
cp .env.example .env
# Edit .env and set a strong 32+ character JWT_SECRET
docker compose up --build
```
- App UI: `http://localhost:3000` (Nginx proxies `/api` and `/api/ws/chat` to Spring Boot)
- PostgreSQL automatically loads `backend/src/main/resources/db/schema.sql` on first boot.

## Option B: Local / GitHub Codespaces Dev Mode
1. Start PostgreSQL and load `schema.sql`:
   ```bash
   docker run -d --name skillsphere-db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=skillsphere -p 5432:5432 postgres:16
   docker exec -i skillsphere-db psql -U postgres -d skillsphere < backend/src/main/resources/db/schema.sql
   ```
2. Run backend tests and server:
   ```bash
   cd backend
   mvn test
   mvn spring-boot:run -Dspring-boot.run.profiles=dev
   ```
3. Run frontend:
   ```bash
   cd frontend
   npm install
   npm run dev -- --host
   ```
4. Open `http://localhost:5173` (or the Codespaces forwarded port 5173 URL).

## Automated Verification on GitHub
Pushing this repo to GitHub automatically triggers `.github/workflows/ci.yml`, which:
1. Loads `schema.sql` into a real PostgreSQL 16 service container.
2. Runs all JUnit 5 + MockMvc tests (`mvn test`).
3. Boots the Spring Boot JAR against PostgreSQL with `ddl-auto: validate` and verifies `GET /api/health`.
4. Runs `npm install && npm run build` for the React frontend.
