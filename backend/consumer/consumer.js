const kafka = require("../shared/kafka");

const {
  emitOrderUpdate,
} = require("../websocket_gateway/server");

const consumer = kafka.consumer({
  groupId: "orders-websocket-group",
});

async function startConsumer() {

  await consumer.connect();

  console.log("[KAFKA] Consumer connected");

  await consumer.subscribe({
    topic: "orders_server.public.orders",
    fromBeginning: false,
  });

  await consumer.run({

    eachMessage: async ({ message }) => {

      try {

        const raw = message.value.toString();

        const parsed = JSON.parse(raw);

        const operation = parsed.payload.op;

        const beforeData = parsed.payload.before;

        const afterData = parsed.payload.after;

        const kafkaTimestamp =
          new Date(Number(message.timestamp)).toISOString();

        const backendTimestamp =
          new Date().toISOString();

        let finalData = null;

        if (operation === "d") {

          finalData = beforeData;

        } else {

          finalData = afterData;

        }

        const realtimeEvent = {

          operation,

          data: finalData,

          lifecycle: {

            databaseTimestamp:
              finalData?.updated_at || null,

            kafkaTimestamp,

            backendTimestamp,

          },

        };

        console.log(
          "[CDC EVENT]",
          JSON.stringify(realtimeEvent, null, 2)
        );

        emitOrderUpdate(realtimeEvent);

      } catch (error) {

        console.error(
          "[ERROR PROCESSING EVENT]",
          error
        );

      }

    },

  });

}

startConsumer();