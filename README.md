# 🤖 Housekeeper

> **A high-performance robot cleaning simulation REST API** — navigate your robot through an office grid, track every unique position cleaned, and persist execution history with sub-millisecond precision.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white)

---

## ✨ Features

- 🗺️ **Grid Navigation** — Send movement commands (`north`, `south`, `east`, `west`) with step counts to guide the robot across a 2D office plane
- 🧹 **Unique Position Tracking** — Efficiently calculates and deduplicates every cell the robot visits using an optimized interval-union algorithm
- 🗃️ **Persistent History** — Every cleaning run is stored in PostgreSQL with its timestamp, command count, result, and execution duration
- ⚡ **Blazing Fast** — Custom binary-search-based interval merging keeps performance sharp even for large command sets
- 🐳 **Fully Containerized** — One `docker compose up` and you're live

---

## 🚀 Quick Start

### With Docker (recommended)

```bash
docker compose up -d
# API is live at http://localhost:5000
```

### Local Development

```bash
npm install
npm run build
npm start
```

### Running Tests

```bash
npm test
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Language | TypeScript |
| Framework | Express |
| Database | PostgreSQL |
| Containerization | Docker & Docker Compose |
| Testing | Jest + Supertest |

---

## 📡 API Reference

### `POST /housekeeper/enter-path`

Processes a robot's cleaning path and returns a full execution record.

#### Request Body

```json
{
  "start": { "x": 10, "y": 22 },
  "commands": [
    { "direction": "east",  "steps": 2 },
    { "direction": "north", "steps": 1 }
  ]
}
```

| Field | Type | Description |
|---|---|---|
| `start.x` | `number` | Robot's starting X coordinate |
| `start.y` | `number` | Robot's starting Y coordinate |
| `commands[].direction` | `"north" \| "south" \| "east" \| "west"` | Movement direction |
| `commands[].steps` | `number` | Number of steps to move |

#### Response

```json
{
  "id": 1,
  "timestamp": "2026-03-06T10:00:00.000Z",
  "commands": 2,
  "result": 4,
  "duration": 0.000123
}
```

| Field | Type | Description |
|---|---|---|
| `id` | `number` | Unique record ID |
| `timestamp` | `string` | ISO 8601 execution time |
| `commands` | `number` | Number of commands in the request |
| `result` | `number` | Total unique positions cleaned |
| `duration` | `number` | Execution time in seconds |

---

## 🧠 How It Works

The robot starts at a given `(x, y)` position and executes a sequence of directional commands. For each move, the algorithm:

1. Decomposes movement into **horizontal** and **vertical** line segments
2. Uses an **interval-union data structure** with binary search to efficiently merge overlapping ranges
3. Counts all **unique grid cells** visited — including the starting position

This approach avoids storing individual coordinates, keeping memory usage low and performance high regardless of step count.

---

## 📁 Project Structure

```
src/
├── index.ts                      # App entry point
├── database/
│   └── index.ts                  # PostgreSQL connection & schema
├── routes/
│   ├── index.ts                  # Route definitions
│   └── constants.ts              # Route constants
├── services/
│   └── robotCleaningService.ts   # Core cleaning algorithm
└── types/
    └── index.ts                  # Shared TypeScript types

tests/
├── routes.test.ts                # API integration tests
├── robotCleaningService.test.ts  # Unit tests for the algorithm
└── database.test.ts              # Database layer tests
```

---

## 📝 License

MIT