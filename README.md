# AquaQuest 💧 — Groundwater Conservation Game-Based Learning Platform

A child-friendly game where kids learn about water conservation through short video lessons, fun questions, points, badges, and level unlocking.

**Learn. Play. Save Water.**

---

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | HTML5, CSS3, Vanilla JavaScript, Vite |
| Backend | Java 17, Spring Boot 3, Spring Data JPA, REST APIs, Maven |
| Database| MySQL |
| Auth    | BCrypt password hashing, DTOs, validation |

---

## Project Structure

```
AquaQuest/
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── src/
│   │   ├── main.js          # App entry, hash router bootstrap
│   │   ├── router.js        # Hash-based router
│   │   ├── api.js           # Centralized API layer (all backend calls)
│   │   ├── gameData.js      # All 5 levels & 25 lessons
│   │   ├── style.css        # Full game UI styling
│   │   └── pages/
│   │       ├── home.js      # Landing page
│   │       ├── login.js     # Login screen
│   │       ├── signup.js    # Registration screen
│   │       ├── dashboard.js # Stats, progress bars, badges
│   │       ├── levels.js    # AquaQuest World / level map
│   │       └── game.js      # Video → question → feedback → points loop
│   └── public/
│       └── videos/
│           ├── level1/  (lesson1.mp4 … lesson5.mp4)
│           ├── level2/
│           ├── level3/
│           ├── level4/
│           └── level5/
│
└── backend/
    ├── pom.xml
    └── src/main/
        ├── java/com/aquaquest/
        │   ├── AquaquestApplication.java
        │   ├── config/SecurityConfig.java
        │   ├── controller/  (User, Game, Badge controllers)
        │   ├── dto/         (request/response DTOs)
        │   ├── exception/   (global handler + custom exceptions)
        │   ├── model/       (User, GameProgress, LevelProgress, Badge, UserBadge, GameScore)
        │   ├── repository/ (JPA repositories)
        │   └── service/    (UserService, GameService, BadgeService, DataSeeder)
        └── resources/
            └── application.yml
```

---

## Setup Steps

### 1. Prerequisites

- **Java 17** (JDK)
- **Maven** 3.8+
- **MySQL** 8.0+
- **Node.js** 18+

### 2. MySQL Setup

The database is created automatically on first run (the JDBC URL includes `createDatabaseIfNotExist=true`).

If you prefer to create it manually:

```sql
CREATE DATABASE groundwater_game_db;
```

Configure your MySQL credentials in `backend/src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/groundwater_game_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
    username: root        # your MySQL username
    password: yourpassword # your MySQL password
```

Or override via environment variables:

```bash
export DB_USERNAME=root
export DB_PASSWORD=yourpassword
```

Tables (`users`, `game_progress`, `level_progress`, `badges`, `user_badges`, `game_scores`) are created automatically by Hibernate (`ddl-auto: update`). The 5 badges are seeded on startup.

### 3. Run the Backend

```bash
cd backend
mvn spring-boot:run
```

Backend runs at: **http://localhost:8080**

### 4. Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## REST APIs

### User
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/users/register` | Register a new user (BCrypt hashed) |
| POST | `/api/users/login` | Login with email + password |
| GET  | `/api/users/{id}` | Get user by id (no password returned) |

### Game
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/game/levels` | Get all 5 levels |
| GET  | `/api/game/progress/{userId}` | Get user's full progress |
| POST | `/api/game/progress` | Save lesson completion / level completion |
| POST | `/api/game/score` | Save score for a level |

### Badges
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/badges` | Get all badges |
| GET | `/api/badges/user/{userId}` | Get badges earned by a user |

---

## Test Credentials / Example Flow

1. Open **http://localhost:5173**
2. Click **Start Adventure** → create an account (e.g. username `aquakid`, email `kid@test.com`, password `water123`)
3. You land on the Dashboard — Level 1 is unlocked, Levels 2–5 are locked
4. Click **Continue Adventure** → the AquaQuest World map appears
5. Click **Level 1** → watch the video (or placeholder), then answer the question
6. Correct answer → +10 points, water-saving message, Next Lesson
7. Wrong answer → 0 points, explanation, try again
8. Complete all 5 lessons → Level 1 badge (💧 Water Saver) awarded, Level 2 unlocks
9. Repeat through Level 5 → final "AquaQuest Complete! 🎉" screen
10. Logout → login again → all progress is restored from MySQL

---

## Where to Add Lesson Videos

Place `.mp4` files in these folders (the app runs fine without them — it shows a friendly animated placeholder):

```
frontend/public/videos/level1/lesson1.mp4  … lesson5.mp4
frontend/public/videos/level2/lesson1.mp4  … lesson5.mp4
frontend/public/videos/level3/lesson1.mp4  … lesson5.mp4
frontend/public/videos/level4/lesson1.mp4  … lesson5.mp4
frontend/public/videos/level5/lesson1.mp4  … lesson5.mp4
```

Each video should be a short 5–10 second clip matching the lesson topic. The question appears only after the video ends (or after the placeholder timeout if no video is present). Videos use `<video autoplay muted playsinline>` and are fully local — no YouTube or external services.

---

## Game Flow

```
Home → Signup/Login → Dashboard → AquaQuest World (Level Map)
→ Select unlocked Level → Video Lesson → Question → Answer
→ Correct: +10 points, water-saving message, Next Lesson
→ Wrong: 0 points, explanation, Try Again
→ All lessons done → Level Complete → Badge awarded → Next Level unlocked
→ Complete Level 5 → AquaQuest Complete! 🎉 → Play Again / Dashboard
```

---

## Features

- 5 levels, 25 lessons, all child-friendly water conservation topics
- Level unlock system (Level 1 unlocked, 2–5 locked until previous is complete)
- Point system: +10 for correct, 0 for wrong, never subtracts
- 5 badges with unlock animations
- Progress persisted in MySQL — survives refresh and re-login
- BCrypt password hashing, validation, DTOs, no plain-text passwords
- Responsive design (desktop, tablet, mobile)
- Friendly video placeholder system — never crashes on missing videos
- Centralized API layer with loading and error states
