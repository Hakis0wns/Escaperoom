const socket = io();

const message = document.getElementById("message");
const timer = document.getElementById("timer");

let timerInterval = null;
let startTime = null;
let duration = null;

socket.on("hint", (text) => {
    message.textContent = text;
});
socket.on("clearHint", () => {
    message.textContent = "";
});

socket.on("gameStarted", (game) => {

    // Stop the previous timer
    if (timerInterval !== null) {
        clearInterval(timerInterval);
    }

    startTime = game.startTime;
    duration = game.duration;

    updateTimer();

    timerInterval = setInterval(updateTimer, 250);
});

socket.on("gameState", (state) => {
    if (state.hint !== "") {
        message.textContent = state.hint;
    } else {
        message.textContent = "";
    }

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