# Leave Management System

A microservices-based Leave Management System built using Node.js, Express.js, MongoDB, RabbitMQ, Consul Service Discovery, Docker, and JWT Authentication.

## Features

* Authentication & Authorization (JWT)
* Employee Management
* Leave Application Management
* Leave Approval & Rejection Workflow
* Leave Cancellation
* Role-Based Access Control (RBAC)
* Circuit Breaker Pattern
* RabbitMQ Event-Driven Communication
* Consul Service Discovery
* Correlation ID Tracking
* Dockerized Deployment

---

## Architecture

![Architecture Diagram](./architecture-diagram.jpg)

### Services

| Service                | Port  |
| ---------------------- | ----- |
| API Gateway            | 3000  |
| Auth Service           | 3001  |
| Employee Service       | 3002  |
| Leave Service          | 3003  |
| Notification Service   | 3004  |
| Consul                 | 8500  |
| RabbitMQ               | 5672  |
| RabbitMQ Management UI | 15672 |

---

## Technology Stack

* Node.js
* Express.js
* MongoDB
* RabbitMQ
* Consul
* Docker
* JWT
* Winston
* Opossum Circuit Breaker

---

## Setup Instructions

### Prerequisites

* Docker Desktop or Docker installed in WSL
* Docker Compose
* Git

### Clone Repository

```bash
git clone <repository-url>
cd leave-management-system
```

### Create Environment Files

Copy the example environment files for each service:

```bash
cp auth-service/.env.example auth-service/.env

cp employee-service/.env.example employee-service/.env

cp leave-service/.env.example leave-service/.env

cp notification-service/.env.example notification-service/.env

cp api-gateway/.env.example api-gateway/.env
```

Update the values as required.

---

## Running with Docker Compose

Build and start all services:

```bash
docker compose up --build
```

Run in detached mode:

```bash
docker compose up -d --build
```

Stop all services:

```bash
docker compose down
```

---

## Environment Variables

### API Gateway

```env
PORT=3000
JWT_SECRET=your_jwt_secret
CONSUL_HOST=consul
CONSUL_PORT=8500
```

### Auth Service

```env
PORT=3001
JWT_SECRET=your_jwt_secret
MONGO_URI=mongodb://localhost:27017/auth-db
CONSUL_HOST=consul
CONSUL_PORT=8500
```

### Employee Service

```env
PORT=3002
MONGO_URI=mongodb://localhost:27017/employee-db
CONSUL_HOST=consul
CONSUL_PORT=8500
```

### Leave Service

```env
PORT=3003
MONGO_URI=mongodb://localhost:27017/leave-db
RABBITMQ_URL=amqp://rabbitmq:5672
CONSUL_HOST=consul
CONSUL_PORT=8500
```

### Notification Service

```env
PORT=3004
RABBITMQ_URL=amqp://rabbitmq:5672
CONSUL_HOST=consul
CONSUL_PORT=8500
```

---

## API Testing Instructions

### Base URL

```http
http://localhost:3000
```

### Authentication

1. Login using Auth API.
2. Copy JWT token from response.
3. Use token in Authorization header:

```http
Authorization: Bearer <JWT_TOKEN>
```

### Import Postman Collection

Import:

```text
Leave Management System.postman_collection.json
```

### Test Flow

#### Employee Flow

1. Login as Employee
2. Get Employee Profile
3. View Leave Balance
4. Apply Leave
5. View Leave History
6. Cancel Leave

#### Manager Flow

1. Login as Manager
2. View Team Members
3. View Employee Leave Requests
4. Approve Leave
5. Reject Leave

---

## RabbitMQ Events

Published Events:

* LEAVE_APPLIED
* LEAVE_APPROVED
* LEAVE_REJECTED

Exchange:

```text
leave.exchange
```

Queue:

```text
notification.queue
```

---

## Service Discovery

Consul is used for:

* Service Registration
* Health Checks
* Service Discovery

Access Consul UI:

```text
http://localhost:8500
```

---

## API Documentation

Refer to:

* Postman Collection
* API_DOCUMENTATION.md

---

## Demo Video

Demo Recording:

```text
<Add Demo Video Link Here>
```

---

## Author

Tushar Panja

Microservices Assessment Submission
