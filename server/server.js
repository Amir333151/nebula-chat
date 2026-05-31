require("dotenv").config();

const mongoose = require("mongoose");

const Message = require("./Message");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();

app.use(cors());
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
  })
  .catch((err) => {
    console.log(err);
  });
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const users = {};

app.get("/", (req, res) => {
  res.send("Nebula Server Running");
});

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  socket.on("join", (username) => {
    users[socket.id] = {
      username,
      socketId: socket.id,
      lastSeen: Date.now(),
    };

    io.emit("online_users", Object.values(users));

    io.emit("receive_message", {
      author: "System",
      message: `${username} joined Nebula`,
      target: "Global Chat",
      system: true,
      time: new Date().toLocaleTimeString(),
    });
  });

  socket.on("typing", (data) => {
    socket.broadcast.emit("typing", {
      username: data.username,
      target: data.target,
    });
  });

  socket.on("send_message", (data) => {
    Message.create({
  author: data.author,
  message: data.message,
  target: data.target,
  private: data.target !== "Global Chat",
});
    if (data.target === "Global Chat") {
      io.emit("receive_message", {
        ...data,
        private: false,
      });

      return;
    }

    const targetUser = Object.values(users).find(
      (u) => u.username === data.target
    );

    if (!targetUser) return;

    const payload = {
      ...data,
      private: true,
    };

    io.to(targetUser.socketId).emit(
      "receive_message",
      payload
    );

    socket.emit(
      "receive_message",
      payload
    );
  });

  socket.on("disconnect", () => {
    const user = users[socket.id];

    if (user) {
      io.emit("receive_message", {
        author: "System",
        message: `${user.username} left Nebula`,
        target: "Global Chat",
        system: true,
        time: new Date().toLocaleTimeString(),
      });
    }

    delete users[socket.id];

    io.emit(
      "online_users",
      Object.values(users)
    );

    console.log("Disconnected:", socket.id);
  });
});

server.listen(3001, () => {
  console.log(
    "🚀 Nebula V5 Running On Port 3001"
  );
});