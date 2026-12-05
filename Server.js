const WebSocket = require("ws");

const server = new WebSocket.Server({
  port: process.env.PORT || 10000,
  host: "0.0.0.0"
});

const rooms = new Map();
const clients = new Map();

function send(client, data) {
  if (client.readyState === WebSocket.OPEN) {
    client.send(JSON.stringify(data));
  }
}

function roomPlayers(room) {
  return Array.from(room.players).map(([id, player]) => ({
    id,
    playerId: id,
    name: player.name
  }));
}

function broadcast(room, data) {
  for (const client of room.clients) {
    send(client, data);
  }
}

server.on("connection", (ws) => {
  const id = Math.random().toString(36).slice(2);
  clients.set(ws, { id, roomCode: null, name: "Jogador" });

  ws.on("message", (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      send(ws, { type: "error", message: "Mensagem inválida." });
      return;
    }

    const client = clients.get(ws);
    if (!client) return;

    if (msg.type === "create" || msg.type ==
