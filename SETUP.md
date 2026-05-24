# Local Setup Guide

## Prerequisites

1. Install PostgreSQL 16 and pgAdmin
2. Install Kafka (version 4.3.0)
3. Install Debezium

---

## PostgreSQL Configuration

### Step 1: Configure PostgreSQL Settings

1. Open `C:\Program Files\PostgreSQL\16\data\postgresql.conf` in VS Code
2. Make the following changes:
   - Change `#wal_level = replica` to `wal_level = logical`
   - Remove hashtags from each line you modify
   - Set the following parameters:
     ```
     max_replication_slots = 4
     max_wal_senders = 4
     listen_addresses = '*'
     ```

### Step 2: Restart PostgreSQL

1. Open PowerShell as administrator
2. Run:
   ```powershell
   net stop postgresql-x64-16
   net start postgresql-x64-16
   ```
3. Restart pgAdmin

### Step 3: Verify PostgreSQL Changes

Open PSQL tool and run:
```sql
SHOW wal_level;
```

**Expected output:** `logical`

### Step 4: Configure pg_hba.conf

1. Open `C:\Program Files\PostgreSQL\16\data\pg_hba.conf` in VS Code
2. Add the following lines:
   ```
   host replication debezium 127.0.0.1/32 md5
   host all debezium 127.0.0.1/32 md5
   ```
3. Restart PostgreSQL (same steps as Step 2)

### Step 5: Verify pg_hba.conf Changes

Open PSQL tool and run:
```sql
SELECT *
FROM pg_hba_file_rules;
```

**Expected output:**
```
 host  | {replication} | {debezium} | 127.0.0.1 | 255.255.255.255 | md5           |         |
 host  | {all}         | {debezium} | 127.0.0.1 | 255.255.255.255 | md5           |         |
```

### Step 6: Create Database and Tables

In pgAdmin, create a database named `orders_db`.

Open PSQL tool for `orders_db` and run:
```sql
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    customer_name VARCHAR(255),
    product_name VARCHAR(255),
    status VARCHAR(50),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE ROLE debezium WITH REPLICATION LOGIN PASSWORD 'dbz';

GRANT ALL PRIVILEGES ON DATABASE orders_db TO debezium;
```

---

## Kafka Setup

### Step 1: Download Kafka

1. Download Kafka from [Apache Kafka Downloads](https://kafka.apache.org/community/downloads/)
2. Select version 4.3.0 Binary download: `kafka_2.13-4.3.0.tgz`
3. Extract to `C:\`

### Step 2: Generate Kafka Cluster ID

1. Open PowerShell and navigate to the Kafka directory:
   ```powershell
   cd C:\kafka_2.13-4.3.0
   ```
2. Run:
   ```powershell
   .\bin\windows\kafka-storage.bat random-uuid
   ```
3. **Copy the output** (e.g., `M7zXxLkDR0W8Q1Y6l7rQ5A`)

### Step 3: Format Kafka Storage

Run in `C:\kafka_2.13-4.3.0\`:
```powershell
.\bin\windows\kafka-storage.bat format `
--standalone `
-t YOUR_CLUSTER_ID `
-c .\config\server.properties
```

Replace `YOUR_CLUSTER_ID` with the UUID from Step 2.

    *Start Kafka Server*

    Run:
    ```powershell
    $env:KAFKA_HEAP_OPTS="-Xmx1G -Xms1G"
    
    .\bin\windows\kafka-server-start.bat .\config\server.properties
    ```
    
    **Keep this terminal open.**
    
    **Expected output (when successful):**
    ```
    Transitioning from RECOVERY to RUNNING
    Kafka Server started
    ```
    
*Create topic* 

### Step 5: Create Kafka Topic

1. Open a **NEW PowerShell window**
2. Navigate to Kafka directory:
   ```powershell
   cd C:\kafka_2.13-4.3.0
   
   $env:KAFKA_HEAP_OPTS="-Xmx1G -Xms1G"
   ```
3. Create the topic:
   ```powershell
   .\bin\windows\kafka-topics.bat `
   --create `
   --topic test-topic `
   --bootstrap-server localhost:9092
   ```

**Expected output:** `Created topic test-topic`

### Step 6: Create Kafka Producer (Test)

1. Open a **NEW PowerShell window**
2. Run:
   ```powershell
   $env:KAFKA_HEAP_OPTS="-Xmx1G -Xms1G"
   
   cd C:\kafka_2.13-4.3.0
   
   .\bin\windows\kafka-console-producer.bat `
   --topic test-topic `
   --bootstrap-server localhost:9092
   ```
3. Type `hello` and press Enter

### Step 7: Create Kafka Consumer (Test)

1. Open **ANOTHER PowerShell window**
2. Run:
   ```powershell
   cd C:\kafka_2.13-4.3.0
   
   .\bin\windows\kafka-console-consumer.bat `
   --topic test-topic `
   --from-beginning `
   --bootstrap-server localhost:9092
   ```

**Expected output:** `hello`

---

## Debezium Setup

### Step 1: Download Debezium

1. Download from [Debezium Releases 3.5](https://debezium.io/releases/3.5/)
2. Go to version 3.5.1 Final and select the PostgreSQL plugin

### Step 2: Extract and Configure Debezium

1. Extract to `C:\kafka_2.13-4.3.0\plugins\debezium`
2. Your directory structure should look like:
   ```
   C:\kafka_2.13-4.3.0
   │
   ├── plugins
   │   └── debezium
   │       ├── debezium-connector-postgres
   │       └── *.jar
   ```
3. Open `C:\kafka_2.13-4.3.0\config\connect-distributed.properties`
4. Add:
   ```
   plugin.path=C:/kafka_2.13-4.3.0/plugins
   ```

### Step 3: Start Kafka Connect

1. Open a **NEW PowerShell window**
2. Navigate to Kafka directory:
   ```powershell
   cd C:\kafka_2.13-4.3.0
   
   $env:KAFKA_HEAP_OPTS="-Xmx1G -Xms1G"
   ```
3. Start Kafka Connect:
   ```powershell
   .\bin\windows\connect-distributed.bat .\config\connect-distributed.properties
   ```

**Keep this terminal open.**

### Step 4: Verify Kafka Connect

Open your browser and navigate to: `http://localhost:8083`

**Expected response:**
```json
{
  "version": "...",
  "commit": "...",
  "kafka_cluster_id": "..."
}
```

✅ Kafka Connect server is running

### Step 5: Create Debezium Connector Configuration

**In PSQL tool, run:**
```sql
CREATE PUBLICATION dbz_publication
FOR TABLE orders;
```

**Expected output:** `CREATE PUBLICATION`

**In VS Code terminal (in the project directory):**
```powershell
cd misc

curl.exe -X POST http://localhost:8083/connectors `
-H "Content-Type: application/json" `
-d "@register-postgres.json"
```

**Expected response:**
```json
{
  "name":"orders-connector",
  "config":{
    "connector.class":"io.debezium.connector.postgresql.PostgresConnector",
    "database.hostname":"localhost",
    "database.port":"5432",
    "database.user":"debezium",
    "database.password":"dbz",
    "database.dbname":"orders_db",
    "topic.prefix":"orders_server",
    "plugin.name":"pgoutput",
    "table.include.list":"public.orders",
    "name":"orders-connector"
  },
  "tasks":[],
  "type":"source"
}
```

### Step 6: Verify Debezium Connector

**In your browser, visit:**
- `http://localhost:8083/connectors`

**Expected output:** `["orders-connector"]`

**Then visit:** `http://localhost:8083/connectors/orders-connector/status`

**Expected output:**
```json
{
  "name":"orders-connector",
  "connector":{
    "state":"RUNNING",
    "worker_id":"192.168.102.1:8083",
    "version":"3.5.1.Final"
  },
  "tasks":[{
    "id":0,
    "state":"RUNNING",
    "worker_id":"192.168.102.1:8083",
    "version":"3.5.1.Final"
  }],
  "type":"source"
}
```

### Step 7: Grant Debezium Permissions

**In PSQL tool, run:**
```sql
GRANT SELECT ON TABLE orders TO debezium;
GRANT USAGE ON SCHEMA public TO debezium;
```

### Step 8: Verify Replication Slot

**In PSQL, run:**
```sql
SELECT slot_name, plugin, active
FROM pg_replication_slots;
```

**Expected output:**
```
 slot_name |  plugin  | active
-----------+----------+--------
 debezium  | pgoutput | t
(1 row)
```

### Step 9: Test CDC (Change Data Capture)

1. Open a **NEW PowerShell window**
2. Run:
   ```powershell
   cd C:\kafka_2.13-4.3.0
   
   .\bin\windows\kafka-console-consumer.bat --bootstrap-server localhost:9092 --topic orders_server.public.orders --from-beginning
   ```

**Expected output:** Logs including the data from the orders table

---

## Application Setup

### Step 1: Install Backend Dependencies

In the project's `backend` folder:
```bash
npm install
```

### Step 2: Add PostgreSQL Credentials

1. Edit `backend/traffic/traffic_generator.js`
2. Edit `backend/traffic/clear_db.js`
3. Update the password field with your PostgreSQL user's password

### Step 3: Start the Consumer

In a **NEW VS Code terminal**:
```bash
cd backend/consumer
node consumer.js
```

**Expected output:**
```
WebSocket server running on port 4000. Kafka consumer connected
```

### Step 4: Serve the Client

1. Install the Live Server extension in VS Code (if not already installed)
2. Right-click on `client.html`
3. Select "Open with Live Server"

### Step 5: Run Traffic Generator

In a **NEW VS Code terminal**, navigate to backend traffic:
```bash
cd backend/traffic

node traffic.js
```

This will insert, update, and delete records in your database. Changes will be reflected in real-time on your `client.html` page in the browser.

---

## Cleanup

### Stop All Services

Press `Ctrl+C` in all terminal windows to stop all services.

### Clear Database

Run the clear script:
```bash
node backend/traffic/clear_db.js
```

This removes all values from the database.

