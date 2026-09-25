const socket = io();

const message = document.getElementById("message");
const timer = document.getElementById("timer");

socket.on("testMessage", (text) => {
    message.textContent = text;
});

socket.on("gameStarted", (game) => {


    const startTime = game.startTime;
    const duration = game.duration;

    const timerInterval = setInterval(() => {

        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const remaining = duration - elapsed;

        if (remaining <= 0) {
            timer.textContent = "00:00";
            clearInterval(timerInterval);
            return;
        }

        const minutes = Math.floor(remaining / 60);
        const seconds = remaining % 60;

        timer.textContent =
            String(minutes).padStart(2, "0") + ":" +
            String(seconds).padStart(2, "0");

    }, 1000);
});