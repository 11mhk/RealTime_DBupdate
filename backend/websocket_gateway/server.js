const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

io.on("connection", (socket) => {

  console.log("Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected");
  });

});

function emitOrderUpdate(data) {

  io.emit("order_updated", data);

}

server.listen(4000, () => {

  console.log("WebSocket server running on port 4000");

});

module.exports = {
  emitOrderUpdate,
};