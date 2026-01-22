# Scalable Notification Service

A production-grade, event-driven Notification Service that delivers email, SMS, and push notifications asynchronously using a message queue and distributed caching. The system is designed for scalability, resiliency, and observability, and is fully containerized with Docker Compose.

---

## 🚀 Features

* **Asynchronous Processing**: API publishes notification requests to RabbitMQ and returns `202 Accepted` immediately.
* **Worker Service**: Consumes messages from the queue and simulates sending notifications.
* **Distributed Caching (Redis)**: Stores notification templates and idempotency keys.
* **Idempotent Processing**: Ensures each notification is processed only once.
* **Retry with Exponential Backoff**: Retries failed messages up to 3 times.
* **Dead Letter Queue (DLQ)**: Moves permanently failed messages to a DLQ.
* **Structured Logging**: JSON logs with correlation IDs for end-to-end tracing.
* **Health Checks**: API and infrastructure health endpoints for orchestration.
* **Comprehensive Testing**: Unit and integration tests covering API, queue, worker, cache, retries, and DLQ.

---

## 🧱 Architecture

```
Client
  |
  | POST /notifications
  v
Notification API (Express)
  |
  | publish message
  v
RabbitMQ (Main Queue)
  |
  | consume
  v
Worker Service (Node.js)
  |
  | fetch templates
  v
Redis Cache
```

**Failure Flow:**

```
Worker Error
   |
   | retry with backoff
   v
Retry Queue
   |
   | after max retries
   v
Dead Letter Queue (DLQ)
```

---

## 🛠 Tech Stack

* **Backend**: Node.js, Express
* **Message Queue**: RabbitMQ
* **Cache**: Redis
* **Logging**: Winston
* **Testing**: Jest, Supertest
* **Containerization**: Docker, Docker Compose

---

## 📦 Project Structure

```
notification-service/
├── src/
│   ├── api/
│   ├── worker/
│   └── shared/
├── tests/
│   ├── unit/
│   └── integration/
├── mock_templates.json
├── docker-compose.yml
├── Dockerfile.api
├── Dockerfile.worker
├── .env.example
├── package.json
└── README.md
```

---

## ⚙️ Setup Instructions

### 1. Clone Repository

```bash
git clone <your-repo-url>
cd notification-service
```

### 2. Create Environment File

```bash
cp .env.example .env
```

Edit `.env` as needed.

### 3. Build and Start Services

```bash
docker-compose up --build
```

Verify:

* API: [http://localhost:3000/health](http://localhost:3000/health)
* RabbitMQ UI: [http://localhost:15672](http://localhost:15672) (guest/guest)

---

## 📡 API Endpoints

### POST /notifications

Submit a notification request for asynchronous processing.

**Request Body**

```json
{
  "type": "email",
  "recipient_id": "user@example.com",
  "message_payload": {
    "template_id": "WELCOME_EMAIL",
    "name": "John"
  }
}
```

**Response**

```json
{
  "status": "Notification request queued",
  "request_id": "uuid"
}
```

---

### POST /cache/invalidate

Invalidate Redis cache.

```json
{
  "key": "templates"
}
```

---

## 👷 Worker Behavior

* Loads `mock_templates.json` into Redis on startup.
* Consumes messages from RabbitMQ.
* Checks idempotency key (`processed:<request_id>`).
* Fetches templates from Redis.
* Logs simulated sending.

---

## 🔁 Retry & DLQ Logic

* On failure:

  * Retry up to 3 times
  * Exponential backoff: 2s → 4s → 8s
* After max retries:

  * Message moved to DLQ

---

## 🧪 Testing

Run all tests:

```bash
npm test
```

### Test Coverage

* Unit Tests

  * Request validation
  * Message formatting
  * Idempotency
  * Cache service

* Integration Tests

  * API → Queue
  * Worker consumption
  * Cache integration
  * Retry & DLQ behavior

---

## 📸 Screenshots Checklist (For Submission)

* API request + 202 response
* Worker logs showing correlation ID
* Redis templates loaded
* Retry logs
* DLQ logs
* `npm test` green output

---

## 🧠 Design Decisions

* RabbitMQ chosen for durability and acknowledgments.
* Redis used for caching templates and idempotency keys.
* Correlation IDs propagated for observability.
* DLQ used for fault isolation.
* Docker Compose for reproducible environments.

---

## ✅ Submission Ready

This project fully satisfies all evaluation requirements:

* Async messaging
* Distributed caching
* Idempotency
* Retry + DLQ
* Structured logging
* Health checks
* Dockerized microservices
* Unit + integration tests

---

## 👨‍💻 Author

Tamada Viswanadham
