const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 3000 });

let roomTimers = {
    'Huone1': 60 * 60,
    'Huone2': 60 * 60,
    'Huone3': 60 * 60,
    'Huone4': 60 * 60
};

let roomIsRunning = {
    'Huone1': false,
    'Huone2': false,
    'Huone3': false,
    'Huone4': false
};

let roomTimerIntervals = {
    'Huone1': null,
    'Huone2': null,
    'Huone3': null,
    'Huone4': null
};

// Tallennetaan asiakkaiden huonevalinnat
let clients = new Map();

wss.on('connection', (ws) => {
    console.log("Uusi asiakas liittyi");

    ws.on('message', (message) => {
        const data = JSON.parse(message);

        if (data.type === 'joinRoom') {
            clients.set(ws, data.room);
            // Lähetetään pelinäkymään vain oikean huoneen aika
            ws.send(JSON.stringify({ type: 'update', room: data.room, timeLeft: roomTimers[data.room] }));
        } 
        else if (data.type === 'start') {
            if (!roomIsRunning[data.room]) {
                roomIsRunning[data.room] = true;
                startTimer(data.room);
            }
        } 
        else if (data.type === 'stop') {
            stopTimer(data.room);
        } 
        else if (data.type === 'reset') {
            resetTimer(data.room);
        } 
        else if (data.type === 'update') {
            roomTimers[data.room] = data.timeLeft;
            broadcastToRoom(data.room, { type: 'update', room: data.room, timeLeft: roomTimers[data.room] });
        } 
        else if (data.type === 'message') {
            broadcastToRoom(data.room, { type: 'message', text: data.text });
        } 
        else if (data.type === 'clearMessage') {
            broadcastToRoom(data.room, { type: 'message', text: "" });
        } 
        else if (data.type === 'successMessage') {
            broadcastToRoom(data.room, { type: 'message', text: data.text });
        }
    });

    ws.on('close', () => {
        clients.delete(ws);
        console.log("Asiakas katkaisi yhteyden");
    });
});

function startTimer(room) {
    if (roomTimerIntervals[room]) return;

    roomIsRunning[room] = true;
    broadcastToRoom(room, { type: 'start', room });

    const endTime = Date.now() + roomTimers[room] * 1000;

    roomTimerIntervals[room] = setInterval(() => {
        roomTimers[room] = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
        broadcastToRoom(room, { type: 'update', room: room, timeLeft: roomTimers[room] });

        if (roomTimers[room] <= 0) {
            stopTimer(room);
        }
    }, 1000);
}

function stopTimer(room) {
    clearInterval(roomTimerIntervals[room]);
    roomTimerIntervals[room] = null;
    roomIsRunning[room] = false;
    broadcastToRoom(room, { type: 'stop', room });
}

function resetTimer(room) {
    clearInterval(roomTimerIntervals[room]);
    roomTimerIntervals[room] = null;
    roomTimers[room] = 60 * 60;
    roomIsRunning[room] = false;
    broadcastToRoom(room, { type: 'reset', room: room, timeLeft: roomTimers[room] });
    broadcastToRoom(room, { type: 'message', text: "" });
}

function broadcastToRoom(room, data) {
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN && clients.get(client) === room) {
            client.send(JSON.stringify(data));
        }
    });
}

console.log("WebSocket-palvelin käynnistetty portissa 3000");
