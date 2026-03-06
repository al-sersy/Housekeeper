# Housekeeper Robot Cleaner

A small Node.js/TypeScript microservice that calculates unique positions cleaned by a robot moving in an office space.

Each execution is stored in a PostgreSQL database with timestamp, command count, result, and execution duration.

---

## Quick Start

```bash
# Start the application
docker compose up -d

# Service available at http://localhost:5000

# Local development
npm install
npm run build
npm start

# Testing
npm install
npm test

```

## Tech Stack

- Node.js + TypeScript
- Express
- PostgreSQL
- Docker & Docker Compose
- Jest (unit & API tests)

---

## API

### POST `/housekeeper/enter-path`

Processes a robot cleaning path and returns execution details.

**Request**
```json
{
  "start": { "x": 10, "y": 22 },
  "commands": [
    { "direction": "east", "steps": 2 },
    { "direction": "north", "steps": 1 }
  ]
}
```

**Response**
```json
{
  "id": 1,
  "timestamp": "2025-12-22T10:00:00.000Z",
  "commands": 2,
  "result": 4,
  "duration": 0.000123
}
```