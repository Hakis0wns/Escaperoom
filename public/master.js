const socket = io();

const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const startButton = document.getElementById("startButton");

sendButton.addEventListener("click", () => {
    const message = messageInput.value;

    socket.emit("testMessage", message);
});

startButton.addEventListener("click", () => {

    const duration = 60;

    socket.emit("startGame", duration);
});