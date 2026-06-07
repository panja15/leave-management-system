# Leave Management System - Design Document

## 1. Introduction

The Leave Management System is a microservices-based application designed to manage employee leave requests, approvals, leave balances, and notifications.

The solution follows domain-driven service separation, asynchronous event-driven communication, service discovery, and resilience patterns to ensure scalability and maintainability.

---

# 2. Architecture Overview

![Architecture Diagram](./architecture-diagram.png)

## Core Components

| Component            | Responsibility                                                               |
| -------------------- | ---------------------------------------------------------------------------- |
| API Gateway          | Single entry point, authentication, authorization, routing                   |
| Auth Service         | User authentication and JWT generation                                       |
| Employee Service     | Employee profile and reporting hierarchy management                          |
| Leave Service        | Leave balances, leave applications, approvals, rejections, and cancellations |
| Notification Service | Event consumption and notification processing                                |
| RabbitMQ             | Asynchronous event messaging                                                 |
| Consul               | Service registration and discovery                                           |

---

# 3. Service Responsibilities

## API Gateway

### Responsibilities

* JWT Validation
* Role-Based Access Control (RBAC)
* Request Routing
* API Rate Limiting
* Correlation ID Generation
* Centralized Logging

---

## Auth Service

### Responsibilities

* User Authentication
* JWT Token Generation
* Credential Validation

### Exposed APIs

* Login

---

## Employee Service

### Responsibilities

* Employee Profile Management
* Team Management
* Reporting Structure Management

### Exposed APIs

* Get Employee Profile
* Get Team Members
* Get Employee By Employee Code

---

## Leave Service

### Responsibilities

* Leave Balance Management
* Leave Application Processing
* Leave Approval Workflow
* Leave Rejection Workflow
* Leave Cancellation
* Leave History Tracking

### Exposed APIs

* Apply Leave
* Approve Leave
* Reject Leave
* Cancel Leave
* Get Leave Balance
* Get Leave Requests of all employees
* Get Leave Requests of authenticated employee

---

## Notification Service

### Responsibilities

* Event Consumption
* Notification Processing
* Notification Logging

### Consumed Events

* leave.applied
* leave.approved
* leave.rejected
* leave.cancelled

---

# 4. Inter-Service Communication

## Synchronous Communication

The following communication occurs using REST APIs:

```text
Client
   ↓
API Gateway
   ↓
Auth Service

Client
   ↓
API Gateway
   ↓
Employee Service

Client
   ↓
API Gateway
   ↓
Leave Service

Leave Service
   ↓
Employee Service
```

### Purpose

The Leave Service communicates with Employee Service to validate employee information, reporting hierarchy, and leave ownership.

---

## Service Discovery

All services register themselves with Consul.

Services discover one another dynamically through Consul instead of using hardcoded URLs.

### Benefits

* Dynamic Service Registration
* Health Monitoring
* Reduced Configuration Dependencies
* Scalability

---

## Asynchronous Communication

RabbitMQ is used for event-driven communication.

### Event Publisher

**Leave Service**

### Event Consumer

**Notification Service**

### Exchange

```text
leave.exchange
```

### Queue

```text
notification.queue
```

### Routing Keys

```text
leave.applied
leave.approved
leave.rejected
leave.cancelled
```

### Event Flow

```text
Leave Service
      │
      │ Publish Event
      ▼
leave.exchange
      │
      ▼
notification.queue
      │
      │ Consume Event
      ▼
Notification Service
      │
      │ 
      ▼
Logs Message
```

---

# 5. Resilience Design

## Circuit Breaker Pattern

The Leave Service communicates with Employee Service using the Opossum Circuit Breaker.

### Purpose

Prevent cascading failures when Employee Service becomes unavailable.

### States

#### Closed

Requests flow normally.

#### Open

Requests fail immediately without calling Employee Service.

Example Response:

```json
{
  "success": false,
  "message": "Service Temporarily Unavailable",
  "errorCode": "SERVICE_UNAVAILABLE"
}
```

#### Half-Open

Limited requests are allowed to determine whether Employee Service has recovered.

---

# 6. Cross-Cutting Concerns

## Authentication

JWT-based authentication is implemented.

Tokens are issued by Auth Service and validated by API Gateway.

---

## Authorization

Role-Based Access Control (RBAC) is implemented.

Supported Roles:

* EMPLOYEE
* MANAGER

---

## Correlation ID Tracking

Every request receives a unique Correlation ID.

The Correlation ID is propagated across:

* API Gateway
* Employee Service
* Leave Service
* RabbitMQ Events
* Notification Service

This enables end-to-end request tracing.

---

## Logging

Structured logging is implemented using Winston.

Logged Information:

* Timestamp
* Correlation ID
* Service Name
* Status Code
* Error Information
* Request Metadata

---

## Service Discovery

Consul provides:

* Service Registration
* Health Checks
* Service Discovery

---

## Messaging

RabbitMQ provides asynchronous communication between Leave Service and Notification Service.

Benefits:

* Loose Coupling
* Scalability
* Reliability
* Event-Driven Architecture

---

## Containerization

All services are containerized using Docker and orchestrated using Docker Compose.

---

# 7. Assumptions

1. Employee and Manager records are seeded during application startup.

2. Leave balances are pre-seeded for all employees.

3. Managers can only approve or reject leave requests belonging to employees reporting directly to them.

4. Only leave requests in **PENDING** status can be approved.

5. Only leave requests in **PENDING** status can be rejected.

6. Only leave requests in **PENDING** status can be cancelled.

7. Saturday and Sunday are treated as non-working days and are excluded from leave calculations.

8. Leave balance validation occurs during leave application and approval workflows.

9. Notification Service logs notifications instead of sending actual emails or SMS messages.

10. Each microservice owns and manages its own data independently.

11. RabbitMQ guarantees message delivery between Leave Service and Notification Service.

12. JWT tokens are trusted once validated by API Gateway.

13. Consul is available for service registration and discovery.

14. All services run within the same Docker network.

---

# 8. Future Enhancements

* Email Notifications
* SMS Notifications
* Redis Caching
* Kubernetes Deployment
* Distributed Tracing
* Multi-Level Leave Approval Workflow

---

# 9. Conclusion

The Leave Management System follows a scalable microservices architecture utilizing REST APIs, RabbitMQ event-driven communication, Consul service discovery, and Circuit Breaker resilience patterns.

The architecture promotes separation of concerns, fault tolerance, maintainability, and future extensibility while maintaining clear service boundaries.
