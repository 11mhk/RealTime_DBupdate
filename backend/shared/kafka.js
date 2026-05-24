const { Kafka } = require("kafkajs");

const kafka = new Kafka({
  clientId: "realtime-orders-app",
  brokers: ["localhost:9092"],
});

module.exports = kafka;