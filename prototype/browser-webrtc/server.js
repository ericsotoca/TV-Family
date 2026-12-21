const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { WebSocketServer, WebSocket } = require("ws");

const ROOT = path.join(__dirname, "public");
const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 4173);
const rooms = new Map();

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8"
};

function send(socket, payload) {
  if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(payload));
}

function removeFromRoom(socket) {
  if (!socket.room) return;
  const members = rooms.get(socket.room);
  if (members) {
    members.delete(socket);
    for (const peer of members) send(peer, { type: "peer-left" });
    if (members.size === 0) rooms.delete(socket.room);
  }
  socket.room = null;
}

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;
  const requested = pathname === "/" ? "index.html" : pathname.slice(1);
  const target = path.resolve(ROOT, requested);
  if (!target.startsWith(ROOT + path.sep) && target !== path.join(ROOT, "index.html")) {
    res.writeHead(403).end("Forbidden");
    return;
  }
  fs.readFile(target, (error, data) => {
    if (error) {
      res.writeHead(error.code === "ENOENT" ? 404 : 500).end("Not found");
      return;
    }
    res.writeHead(200, {
      "Content-Type": mime[path.extname(target)] || "application/octet-stream",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy": "default-src 'self'; connect-src 'self' ws: wss:; media-src 'self' blob:; style-src 'self'; script-src 'self'; base-uri 'none'; frame-ancestors 'none'"
    });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server, maxPayload: 16 * 1024 });
wss.on("connection", (socket) => {
  socket.on("message", (raw) => {
    let message;
    try { message = JSON.parse(raw.toString()); }
    catch { send(socket, { type: "error", message: "Message invalide." }); return; }

    if (message.type === "join") {
      const room = String(message.room || "").trim().toUpperCase();
      const role = message.role;
      if (!/^[A-Z0-9]{4,12}$/.test(room) || !["caller", "tv"].includes(role)) {
        send(socket, { type: "error", message: "Code ou rôle invalide." }); return;
      }
      removeFromRoom(socket);
      const members = rooms.get(room) || new Set();
      if (members.size >= 2) {
        send(socket, { type: "error", message: "Ce salon est déjà complet." }); return;
      }
      if ([...members].some((peer) => peer.role === role)) {
        send(socket, { type: "error", message: "Un appareil utilise déjà ce rôle." }); return;
      }
      socket.room = room;
      socket.role = role;
      members.add(socket);
      rooms.set(room, members);
      send(socket, { type: "joined", role, peers: members.size - 1 });
      for (const peer of members) if (peer !== socket) send(peer, { type: "peer-joined", role });
      return;
    }

    if (!socket.room) {
      send(socket, { type: "error", message: "Rejoignez d'abord un salon." }); return;
    }
    const allowedByRole = {
      caller: new Set(["call-request", "offer", "ice", "hangup"]),
      tv: new Set(["accepted", "rejected", "answer", "ice", "hangup"])
    };
    if (!allowedByRole[socket.role]?.has(message.type)) {
      send(socket, { type: "error", message: "Message non autorisé pour ce rôle." }); return;
    }
    const members = rooms.get(socket.room) || new Set();
    if (members.size !== 2) {
      send(socket, { type: "error", message: "L'autre appareil n'est pas connecté." }); return;
    }
    for (const peer of members) {
      if (peer !== socket) send(peer, { type: message.type, data: message.data || null });
    }
  });
  socket.on("close", () => removeFromRoom(socket));
  socket.on("error", () => removeFromRoom(socket));
});

server.listen(PORT, HOST, () => {
  console.log("TV Family prototype listening on http://" + HOST + ":" + PORT);
  console.log("Local development only. Do not expose this server to the Internet.");
});
process.on("SIGINT", () => {
  for (const socket of wss.clients) socket.close();
  server.close(() => process.exit(0));
});
