const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const crypto = require("crypto");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

function validRoom(room) {
  return typeof room === "string" && /^[A-Za-z0-9_-]{6,40}$/.test(room);
}

io.on("connection", socket => {
  socket.on("join-room", ({ room, role } = {}) => {
    if (!validRoom(room) || !["sender", "viewer"].includes(role)) {
      socket.emit("notice", "Código o función no válidos.");
      return;
    }
    socket.data.room = room;
    socket.data.role = role;
    socket.join(room);
    socket.to(room).emit("peer-ready", { role });
    socket.emit("joined", { room, role });
  });

  socket.on("signal", ({ room, data } = {}) => {
    if (room !== socket.data.room || !validRoom(room)) return;
    socket.to(room).emit("signal", data);
  });

  socket.on("disconnect", () => {
    if (socket.data.room) socket.to(socket.data.room).emit("peer-left");
  });
});

const port = process.env.PORT || 3000;
server.listen(port, () => console.log(`Servidor listo en puerto ${port}`));