const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

io.on("connection", (socket) => {
    console.log("A computer connected");

    socket.on("hint", (hint) => {
        console.log("hint received:", hint);

        io.emit("hint", hint);
    });
    
    socket.on("clearHint", () => {
    io.emit("clearHint");
});

    socket.on("startGame", (duration) => {

        const startTime = Date.now();

        io.emit("gameStarted", {
            startTime: startTime,
            duration: duration
        });
    });
});

server.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});