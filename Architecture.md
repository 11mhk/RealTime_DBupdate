# ARCHITECTURE.md

# System Architecture

This project implements a realtime database update propagation system using:

- PostgreSQL
- Debezium CDC
- Apache Kafka
- Node.js
- Socket.IO

The system automatically propagates database changes to connected browser clients without polling.

---

# Architecture Diagram

![Architecture Diagram](arch.png)

---

# End-to-End Flow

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

---

# Components

## PostgreSQL

Stores the `orders` table.

Any:
- INSERT
- UPDATE
- DELETE

operation generates WAL entries.

---

## Write Ahead Log (WAL)

PostgreSQL records database changes in WAL.

Logical replication is enabled using:

```text
wal_level = logical
```

This allows Debezium to stream changes in realtime.

---

## Debezium CDC

Debezium reads PostgreSQL WAL events and converts them into structured CDC events.

Supported operations:

| Code | Meaning |
|---|---|
| c | INSERT |
| u | UPDATE |
| d | DELETE |
| r | Snapshot |

Example:

```json
{
  "op": "u",
  "before": {...},
  "after": {...}
}
```

---

## Kafka

Debezium publishes CDC events into Kafka topic:

```text
orders_server.public.orders
```

Kafka provides:
- durable event streaming
- decoupling
- scalability
- replayability

---

## Node.js Consumer

Consumes Kafka events using KafkaJS.

Responsibilities:
- parse CDC events
- extract timestamps
- broadcast websocket events

---

## Socket.IO Gateway

Provides realtime websocket communication to browser clients.

Avoids:
- HTTP polling
- repeated API requests

---

## Frontend Dashboard

Displays:
- INSERT events
- UPDATE events
- DELETE events
- lifecycle timestamps
- latency monitoring
- realtime metrics

---

# Event Lifecycle Tracking

Each event tracks timestamps across the pipeline:

| Stage | Description |
|---|---|
| Database Timestamp | PostgreSQL timestamp |
| Kafka Timestamp | Kafka receive timestamp |
| Backend Timestamp | Node.js processing timestamp |
| Frontend Timestamp | Browser receive timestamp |

This enables:
- observability
- latency tracking
- realtime monitoring

---

# End-to-End Timeline

## Estimated Latency

| Stage | Latency |
|---|---|
| PostgreSQL commit | 0.2–2 ms |
| WAL flush | 0.1–1 ms |
| Debezium CDC detect | 1–10 ms |
| Kafka publish | 1–5 ms |
| Consumer receive | 1–3 ms |
| Socket broadcast | 0.1–2 ms |
| Network to client | 5–50 ms |

Estimated total latency:

```text
10–30 ms
```

---

# Realtime Performance Standards

| Latency | Quality |
|---|---|
| <10 ms | elite |
| 10–50 ms | excellent realtime |
| 50–200 ms | good |
| >500 ms | noticeable lag |

---

# Scalability Estimate

## Approximate Single-Machine Capacity

| Layer | Capacity |
|---|---|
| PostgreSQL | 100K writes/sec |
| Debezium | 100K+ CDC/sec |
| Kafka | 1M+ msgs/sec |
| Node WebSocket | 100K–300K sockets |
| Fanout | network dependent |

---

# Throughput Formula

Overall system throughput is limited by the slowest layer:

```text
Throughput(system) =
min(
  DB writes,
  CDC events,
  Kafka throughput,
  Fanout network
)
```

---

# Why CDC Instead of Polling?

## Polling Problems

Polling causes:
- repeated database queries
- unnecessary load
- delayed updates
- scalability issues

---

## CDC Advantages

CDC provides:
- realtime updates
- event-driven architecture
- lower database overhead
- ordered event streaming

Only actual database changes generate events.

---

# Traffic Simulation

A traffic generator continuously simulates:
- inserts
- updates
- deletes

This creates realistic realtime traffic for:
- stress testing
- observability
- latency analysis
- live demos

---

# Future Improvements

Potential enhancements:
- Dockerized deployment
- Kubernetes orchestration
- Redis Socket.IO scaling
- Authentication
- Metrics dashboards
- Monitoring & alerting

---

# Conclusion

This project demonstrates a scalable realtime event-driven architecture using:

- PostgreSQL logical replication
- Debezium CDC
- Kafka streaming
- WebSocket realtime delivery

The system avoids inefficient polling and enables low-latency synchronization between database changes and connected clients.