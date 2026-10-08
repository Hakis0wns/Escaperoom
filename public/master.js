

const socket = io();

const timeInput = document.getElementById("timeInput");
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const startButton = document.getElementById("startButton");
const timer = document.getElementById("timer");
const clearButton = document.getElementById("clearButton");
const stopButton = document.getElementById("stopButton");

let timerInterval = null;
let startTime = null;
let duration = null;

sendButton.addEventListener("click", () => {
    const hint = messageInput.value;

    socket.emit("hint", hint);
});
clearButton.addEventListener("click", () => {
    socket.emit("clearHint");
});
stopButton.addEventListener("click", () => {
    socket.emit("stopGame");
});
socket.on("clearHint", () => {
    messageInput.value = "";
});

startButton.addEventListener("click", () => {

    const minutes = Number(timeInput.value);

    const duration = minutes * 60;

    socket.emit("startGame", duration);
});

socket.on("gameStarted", (game) => {
    console.log("GAME STARTED RECEIVED");

    if (timerInterval !== null) {
        clearInterval(timerInterval);
    }

    startTime = game.startTime;
    duration = game.duration;

    updateTimer();

    timerInterval = setInterval(updateTimer, 250);
});

socket.on("gameState", (state) => {
    if (state.started) {
        startTime = state.startTime;
        duration = state.duration;

        if (timerInterval !== null) {
            clearInterval(timerInterval);
        }

        updateTimer();

        timerInterval = setInterval(updateTimer, 250);
    }
});
socket.on("gameStopped", (game) => {
    if (timerInterval !== null) {
        clearInterval(timerInterval);
        timerInterval = null;
    }

    const minutes = Math.floor(game.remaining / 60);
    const seconds = game.remaining % 60;

    timer.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
});

function updateTimer() {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const remaining = duration - elapsed;

    if (remaining <= 0) {
        timer.textContent = "00:00";

        clearInterval(timerInterval);
        timerInterval = null;

        return;
    }

    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;

    timer.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}