# Chat / Messaging Microservice

**Ride Sharing Application — ESPRIT University Group Project**

---

## Purpose

Allows drivers and passengers to communicate privately about their shared ride.
Each (ride, passenger) pair has exactly one conversation. A ride with multiple passengers
produces multiple independent conversations — one per passenger with the driver.

---

## Technology Stack

| Technology | Version |
|---|---|
| Java | 17 |
| Spring Boot | 3.2.5 |
| Spring Cloud | 2023.0.3 |
| Spring Web | — |
| Spring Data JPA | — |
| Spring WebSocket (STOMP) | — |
| Spring Cloud Netflix Eureka Client | — |
| Hibernate | bundled with Spring Boot |
| MySQL | 8.x (XAMPP) |
| Maven | 3.x |

---

## Project Structure

```
tn.esprit.autoloc.chatservice
│
├── Entities
│   ├── Conversation.java        — JPA entity (conversations table)
│   └── Message.java             — JPA entity (messages table)
│
├── Repository
│   ├── ConversationRepository.java
│   └── MessageRepository.java
│
├── Services
│   ├── ConversationService.java
│   └── MessageService.java
│
├── controllers
│   ├── ConversationController.java   — REST /api/conversations
│   └── MessageController.java        — REST /api/messages
│
├── dto
│   ├── ConversationRequest.java
│   ├── ConversationResponse.java
│   ├── MessageRequest.java
│   └── MessageResponse.java
│
├── websocket
│   ├── WebSocketConfig.java           — STOMP broker configuration
│   └── ChatWebSocketController.java   — @MessageMapping handler
│
├── exception
│   ├── GlobalExceptionHandler.java
│   ├── ResourceNotFoundException.java
│   ├── ConversationAlreadyExistsException.java
│   └── UnauthorizedParticipantException.java
│
└── ChatServiceApplication.java
```

---

## Database Configuration (XAMPP MySQL)

1. Start XAMPP and ensure Apache + MySQL are running.
2. The database `chat_db` is created automatically on first start
   (`createDatabaseIfNotExist=true` in the datasource URL).
3. Tables (`conversations`, `messages`) are created/updated automatically
   via Hibernate (`ddl-auto=update`).

**Default `application.properties` values:**

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/chat_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=
```

If your XAMPP MySQL uses a password, update `spring.datasource.password`.

---

## How to Run

```bash
# 1. Make sure XAMPP MySQL is running on port 3306
# 2. Make sure the team Eureka Server is running on port 8761
# 3. Build and start this service
mvn spring-boot:run
```

The service starts on **port 8083**.

---

## Eureka Integration

**This service does NOT contain a Eureka Server.**

It registers itself as a Eureka Client with the team shared Eureka Server.

| Property | Value |
|---|---|
| Service name in Eureka | `CHAT-SERVICE` |
| Eureka Server URL | `http://localhost:8761/eureka` |
| This service's port | `8083` |

After starting, `CHAT-SERVICE` appears in the Eureka dashboard at:
`http://localhost:8761`

---

## API Gateway Integration

**This service does NOT contain an API Gateway.**

Your colleague who owns the Gateway (`BackEnd/ApiGateway`) must add these two routes
to their `application.properties`:

```properties
# --- Route 5 : Chat Service (REST) ---
spring.cloud.gateway.routes[5].id=chat-service-rest
spring.cloud.gateway.routes[5].uri=lb://CHAT-SERVICE
spring.cloud.gateway.routes[5].predicates[0]=Path=/api/conversations/**,/api/messages/**

# --- Route 6 : Chat Service (WebSocket / STOMP) ---
spring.cloud.gateway.routes[6].id=chat-service-ws
spring.cloud.gateway.routes[6].uri=lb://CHAT-SERVICE
spring.cloud.gateway.routes[6].predicates[0]=Path=/ws/**,/ws-sockjs/**
```

**Important:** Spring Cloud Gateway (reactive) supports WebSocket proxying natively.
No extra dependency is needed in the Gateway.

After this change, the full application URLs via the Gateway (port 8086) are:

- REST: `http://localhost:8086/api/conversations/...`
- WebSocket: `ws://localhost:8086/ws`

---

## REST API Endpoints

### Conversations

| Method | URL | Description |
|---|---|---|
| POST | `/api/conversations` | Create a conversation |
| GET | `/api/conversations/{id}` | Get conversation by ID |
| GET | `/api/conversations/driver/{driverId}` | Conversations of a driver |
| GET | `/api/conversations/passenger/{passengerId}` | Conversations of a passenger |
| GET | `/api/conversations/ride/{rideId}` | Conversations linked to a ride |

#### POST /api/conversations — Request body
```json
{
  "rideId": 1,
  "driverId": 10,
  "passengerId": 20
}
```

#### POST /api/conversations — Response (201 Created)
```json
{
  "id": 1,
  "rideId": 1,
  "driverId": 10,
  "passengerId": 20,
  "createdAt": "2026-12-15T10:00:00",
  "messageCount": 0
}
```

---

### Messages

| Method | URL | Description |
|---|---|---|
| POST | `/api/messages/conversation/{conversationId}` | Send a message |
| GET | `/api/messages/conversation/{conversationId}` | Get conversation history |
| GET | `/api/messages/user/{senderId}` | Messages sent by a user |
| PUT | `/api/messages/conversation/{conversationId}/read/{userId}` | Mark messages as read |
| GET | `/api/messages/conversation/{conversationId}/unread/count` | Count unread messages |

#### POST /api/messages/conversation/1 — Request body
```json
{
  "senderId": 20,
  "content": "Hello, what time do you arrive?"
}
```

#### Response (201 Created)
```json
{
  "id": 1,
  "conversationId": 1,
  "senderId": 20,
  "content": "Hello, what time do you arrive?",
  "sentAt": "2026-12-15T10:05:00",
  "read": false
}
```

---

## WebSocket / STOMP

### Connection

| Transport | URL |
|---|---|
| Native WebSocket | `ws://localhost:8083/ws` |
| SockJS (browser fallback) | `http://localhost:8083/ws-sockjs` |

Via Gateway: `ws://localhost:8086/ws`

### Subscribe (receive messages)
```
SUBSCRIBE /topic/conversation/{conversationId}
```

### Send a message
```
SEND /app/chat.send/{conversationId}
Content-Type: application/json

{"senderId": 20, "content": "Hello!"}
```

### Error channel (per conversation)
```
SUBSCRIBE /topic/conversation/{conversationId}/error
```

### JavaScript (SockJS + STOMP.js) example
```javascript
const socket = new SockJS('http://localhost:8083/ws-sockjs');
const stompClient = Stomp.over(socket);

stompClient.connect({}, () => {
  // Subscribe to receive messages
  stompClient.subscribe('/topic/conversation/1', (frame) => {
    const message = JSON.parse(frame.body);
    console.log('New message:', message);
  });

  // Send a message
  stompClient.send('/app/chat.send/1', {}, JSON.stringify({
    senderId: 20,
    content: 'Hello from passenger!'
  }));
});
```

---

## Postman Testing Examples

### 1 — Create a conversation
```
POST http://localhost:8083/api/conversations
Content-Type: application/json

{
  "rideId": 1,
  "driverId": 10,
  "passengerId": 20
}
```

### 2 — Send a message via REST
```
POST http://localhost:8083/api/messages/conversation/1
Content-Type: application/json

{
  "senderId": 20,
  "content": "What time do you arrive?"
}
```

### 3 — Get conversation history
```
GET http://localhost:8083/api/messages/conversation/1
```

### 4 — Mark messages as read (driver reads passenger's messages)
```
PUT http://localhost:8083/api/messages/conversation/1/read/10
```

### 5 — Count unread messages
```
GET http://localhost:8083/api/messages/conversation/1/unread/count
```

### 6 — Get driver conversations
```
GET http://localhost:8083/api/conversations/driver/10
```

### 7 — Get conversations by ride
```
GET http://localhost:8083/api/conversations/ride/1
```

---

## Security Notes

- Sender ID validation: every message sender is verified against the conversation participants.
- An unauthorized user (not driver or passenger) receives HTTP 403.
- A missing conversation returns HTTP 404.
- A duplicate conversation returns HTTP 409.
- Empty messages are rejected with HTTP 400.

### Preparing for JWT / Keycloak

The payment service already uses Keycloak JWT (`spring.security.oauth2.resourceserver.jwt.issuer-uri`).
When the team integrates authentication:

1. Add `spring-boot-starter-oauth2-resource-server` to `pom.xml`.
2. Add `spring.security.oauth2.resourceserver.jwt.issuer-uri=http://localhost:8080/realms/rideshare`.
3. Create a `SecurityConfig` that extracts the user ID from the JWT claim instead of trusting the request body.
4. Remove `senderId` from request bodies — derive it from the authenticated principal.

---

## Port Reference (Full Team)

| Service | Port |
|---|---|
| Eureka Server | 8761 |
| API Gateway | 8086 |
| Payment Service | 8085 |
| Rating Service | 8087 |
| Offre Trajet | 8089 |
| SOS / Demande Course | 8090 |
| **Chat Service** | **8083** |
