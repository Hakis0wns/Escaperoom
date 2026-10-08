const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

let gameState = {
    started: false,
    startTime: null,
    duration: 0,
    hint: ""
};

app.use(express.static("public"));

io.on("connection", (socket) => {
    console.log("A computer connected");

    socket.emit("gameState", gameState);

    socket.on("hint", (hint) => {
        console.log("hint received:", hint);

        gameState.hint = hint;

        io.emit("hint", hint);
    });

    socket.on("clearHint", () => {
        gameState.hint = "";

        io.emit("clearHint");
    });

    socket.on("startGame", (duration) => {
        const startTime = Date.now();

        gameState.started = true;
        gameState.startTime = startTime;
        gameState.duration = duration;
        gameState.hint = "";

        io.emit("gameStarted", {
            startTime: startTime,
            duration: duration
        });

        io.emit("clearHint");
    });
    socket.on("stopGame", () => {
        if (!gameState.started) {
            return;
        }

        const elapsed = Math.floor((Date.now() - gameState.startTime) / 1000);
        const remaining = Math.max(0, gameState.duration - elapsed);

        gameState.started = false;
        gameState.remaining = remaining;

        io.emit("gameStopped", {
            remaining: remaining
        });
    });
});

server.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});