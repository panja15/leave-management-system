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

## Documentation

| Document | Purpose |
|-----------|----------|
| `README.md` | Project setup and execution guide |
| `docs/DESIGN_DOCUMENT.md` | Architecture, assumptions, and inter-service communication |
| `docs/API_DOCUMENTATION.pdf` | Complete API reference with request/response samples |
| `docs/Leave Management System.postman_collection.json` | Postman collection for API testing |
| `docs/DOCKER_LINKS` | Docker image links |
| `docs/architecture-diagram.png` | System architecture diagram |                                                                                      |

---

## Design Documentation

For detailed system design and architecture information, refer to:

```text
docs/DESIGN_DOCUMENT.md
```

This document covers:

* Architecture Overview
* Service Responsibilities
* Inter-Service Communication
* RabbitMQ Event Flow
* Circuit Breaker Design
* Cross-Cutting Concerns
* Assumptions
* Future Enhancements

---

## Postman Collection

The Postman collection is also included for API testing and validation:

```text
docs/Leave Management System.postman_collection.json
```

The collection includes:

* Authentication APIs
* Employee APIs
* Leave Management APIs
* Request Examples
* Success Responses
* Error Responses
* Authorization Requirements
* Business Use Cases

Import the collection into Postman and use the generated documentation view for detailed endpoint information.

---

## Architecture Diagram

The architecture diagram can be found at:

```text
docs/architecture-diagram.png
```

The diagram illustrates:

* API Gateway
* Auth Service
* Employee Service
* Leave Service
* Notification Service
* Consul Service Discovery
* RabbitMQ Event-Driven Communication
* Circuit Breaker Integration
* Database Ownership
* Request Flow
* Event Flow

---


## Setup Instructions

### Prerequisites

* Docker Desktop or Docker installed in WSL
* Docker Compose
* Git

### Clone Repository

```bash
git clone https://github.com/panja15/leave-management-system.git
cd leave-management-system
```

### Create Environment Files

Copy the example environment files for each service:

```
Refer docs/CONFIG.md
* create a file .env.development and update the config
* save the file in location ./<service-name>/src/config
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

* Refer `docs/CONFIG.md`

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
https://drive.google.com/file/d/1gSWXALMRQXW_ODzoY5erzUNuK8RclGdv/view?usp=sharing
```

---

## Author

Tushar Panja

Microservices Assessment Submission
