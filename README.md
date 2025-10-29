# MySQL Replication + Sharding Demo (Express + TypeScript)

This service demonstrates:
- Read/Write split with MySQL primary (master) and replica
- Basic application‑level sharding across two logical schemas (a–m, n–z)

It is built with Express (TypeScript), `mysql2/promise`, and a minimal logging setup.

## Architecture
- API server exposes `POST /users` (write → primary), `GET /users/:username` (read → replica)
- Sharding demo via `POST /users/sharded` and `GET /users/sharded/:username`
- Two shard schemas: `demo_shard_am`, `demo_shard_nz`; routing by first letter of `username`

## Prerequisites
- Node.js 18+
- npm 9+
- Two running MySQL instances (primary + replica). If using Docker, publish on different host ports (e.g., 3306, 3307)

## Environment Variables
Create a `.env` in the project root. Example values:

```
PORT=3000

# Primary (master)
MASTER_DB_HOST=127.0.0.1
MASTER_DB_PORT=3306
MASTER_DB_USER=app
MASTER_DB_PASSWORD=app_pwd
MASTER_DB_NAME=demo

# Replica
REPLICA_DB_HOST=127.0.0.1
REPLICA_DB_PORT=3307
REPLICA_DB_USER=app
REPLICA_DB_PASSWORD=app_pwd
REPLICA_DB_NAME=demo

# Shards
SHARD_AM_DB_NAME=demo_shard_am
SHARD_NZ_DB_NAME=demo_shard_nz

# Optional (if you use it elsewhere)
MONGODB_URI=
```

Tip: create a dedicated MySQL user for the app on both instances:
```
CREATE USER 'app'@'%' IDENTIFIED BY 'app_pwd';
GRANT ALL PRIVILEGES ON demo.* TO 'app'@'%';
GRANT ALL PRIVILEGES ON demo_shard_am.* TO 'app'@'%';
GRANT ALL PRIVILEGES ON demo_shard_nz.* TO 'app'@'%';
FLUSH PRIVILEGES;
```

## Installation
```bash
npm install
```

## Run
```bash
npm run dev     # nodemon
# or
npm start       # ts-node
```

Server starts at `http://localhost:${PORT}`.

## Database Setup
Run on the primary (replicates to replica):
```
CREATE DATABASE IF NOT EXISTS demo;
USE demo;
CREATE TABLE IF NOT EXISTS users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Shards (created on primary)
CREATE DATABASE IF NOT EXISTS demo_shard_am;
CREATE DATABASE IF NOT EXISTS demo_shard_nz;

CREATE TABLE IF NOT EXISTS demo_shard_am.users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS demo_shard_nz.users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## API
Base path: `/api/v1`

```
POST /users
Body: { "username": "alice" }
→ Writes to primary `demo.users`

GET /users/:username
→ Reads from replica `demo.users`

POST /users/sharded
Body: { "username": "zoe" }
→ Writes to shard by first letter: a–m → `demo_shard_am`, n–z → `demo_shard_nz`

GET /users/sharded/:username
→ Reads from the corresponding shard
```

### cURL examples
```bash
curl -X POST http://localhost:3000/api/v1/users \
  -H 'Content-Type: application/json' \
  -d '{"username":"alice"}'

curl http://localhost:3000/api/v1/users/alice

curl -X POST http://localhost:3000/api/v1/users/sharded \
  -H 'Content-Type: application/json' \
  -d '{"username":"zoe"}'

curl http://localhost:3000/api/v1/users/sharded/zoe
```