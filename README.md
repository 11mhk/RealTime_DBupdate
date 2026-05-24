# Realtime Database Update Streaming System

A realtime database update propagation system using:

- PostgreSQL
- Debezium CDC
- Apache Kafka
- Node.js
- Socket.IO

The system automatically pushes database changes to connected browser clients without polling.

---

# Features

- Realtime INSERT / UPDATE / DELETE propagation
- PostgreSQL WAL-based CDC
- Debezium integration
- Kafka event streaming
- WebSocket realtime delivery
- Event lifecycle timestamp tracking
- End-to-end latency monitoring
- Live realtime dashboard
- Traffic simulation generator
- Modular backend architecture

---

# Tech Stack

| Component | Technology |
|---|---|
| Database | PostgreSQL |
| CDC Engine | Debezium |
| Event Streaming | Apache Kafka |
| Backend | Node.js |
| Realtime Communication | Socket.IO |
| Frontend | HTML / JavaScript |

---

# Architecture Overview

```text
PostgreSQL
    ↓
Write Ahead Log (WAL)
    ↓
Debezium CDC
    ↓
Kafka Topic
    ↓
Node.js Consumer
    ↓
Socket.IO Gateway
    ↓
Realtime Browser Clients
```

Detailed architecture explanation available in:

```text
ARCHITECTURE.md
```

---

# Folder Structure

```text
db_update_project/
├── backend
│   ├── consumer
│   ├── shared
│   ├── traffic
│   └── websocket_gateway
│
├── client
│
├── misc
│   └── register-postgres.json
│
├── README.md
├── SETUP.md
└── ARCHITECTURE.md
```

---

# Backend Structure

| Folder | Purpose |
|---|---|
| consumer | Kafka CDC consumer |
| websocket_gateway | Socket.IO realtime server |
| shared | Shared Kafka configuration |
| traffic | Traffic generator and DB cleanup scripts |

---

# Realtime Dashboard Features

The frontend dashboard displays:

- INSERT events
- UPDATE events
- DELETE events
- Database timestamps
- Kafka timestamps
- Backend timestamps
- Frontend timestamps
- End-to-end latency
- Live event counters

---

# Event Lifecycle Tracking

Each event tracks timestamps across the entire pipeline:

| Stage | Description |
|---|---|
| Database Timestamp | PostgreSQL timestamp |
| Kafka Timestamp | Kafka receive timestamp |
| Backend Timestamp | Node.js processing timestamp |
| Frontend Timestamp | Browser receive timestamp |

This provides:
- realtime observability
- propagation tracking
- latency analysis

---

# Supported CDC Operations

| Operation | Description |
|---|---|
| INSERT | New order created |
| UPDATE | Existing order modified |
| DELETE | Order removed |

Debezium operation codes:

| Code | Meaning |
|---|---|
| c | create |
| u | update |
| d | delete |
| r | snapshot |

---

# Traffic Generator

A traffic generator continuously simulates:

- inserts
- updates
- deletes

This creates realistic realtime database traffic for:
- stress testing
- observability
- latency visualization
- live demos

---

# Scalability Considerations

The architecture is event-driven and horizontally scalable.

Potential scaling strategies:

- Multiple Kafka consumers
- Separate websocket gateway instances
- Kafka partition scaling
- Stateless backend services
- Load-balanced websocket servers

CDC avoids repeated database polling and significantly reduces database load.

---

# Why CDC Instead of Polling?

## Polling Problems

Polling introduces:
- unnecessary database load
- delayed updates
- scalability limitations

---

## CDC Advantages

CDC provides:
- realtime updates
- event-driven architecture
- ordered event streaming
- low database overhead

Only actual database changes generate events.

---

# Setup Instructions

Detailed local setup instructions available in:

```text
SETUP.md
```

---

# Demo Flow

1. Start PostgreSQL
2. Start Kafka
3. Start Kafka Connect
4. Start backend consumer
5. Open realtime dashboard
6. Start traffic generator
7. Observe realtime updates instantly

---

# Challenges Faced

- Configuring PostgreSQL logical replication
- Setting up Debezium connector
- Kafka event parsing
- Realtime event synchronization
- Distributed timestamp tracking

---

# Learnings

This project helped explore:

- Change Data Capture (CDC)
- Event-driven architectures
- Distributed event streaming
- WebSocket-based realtime systems
- Kafka consumer patterns
- Realtime observability concepts

---

# Future Improvements

Potential enhancements:

- Dockerized infrastructure
- Kubernetes deployment
- Redis-based Socket.IO scaling
- Authentication & authorization
- Metrics dashboards
- Monitoring & alerting

---

# Conclusion

This project demonstrates a scalable realtime event-driven architecture using:

- PostgreSQL logical replication
- Debezium CDC
- Kafka event streaming
- WebSocket realtime delivery

The system avoids inefficient polling and enables low-latency synchronization between database changes and connected clients.