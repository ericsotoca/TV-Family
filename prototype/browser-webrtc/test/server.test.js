const { spawn } = require("node:child_process");
const { once } = require("node:events");
const path = require("node:path");
const { after, before, test } = require("node:test");
const assert = require("node:assert/strict");
const WebSocket = require("ws");

const PORT = 4174;
const URL = "ws://127.0.0.1:" + PORT;
let server;
const clients = [];

function connect() {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(URL);
    clients.push(socket);
    socket.once("open", () => resolve(socket));
    socket.once("error", reject);
  });
}

function receive(socket) {
  return new Promise((resolve, reject) => {
    const onMessage = (raw) => {
      socket.off("error", onError);
      resolve(JSON.parse(raw.toString()));
    };
    const onError = (error) => {
      socket.off("message", onMessage);
      reject(error);
    };
    socket.once("message", onMessage);
    socket.once("error", onError);
  });
}

function join(socket, room, role) {
  const incoming = receive(socket);
  socket.send(JSON.stringify({ type: "join", room, role }));
  return incoming;
}

before(async () => {
  server = spawn(process.execPath, ["server.js"], {
    cwd: path.join(__dirname, ".."),
    env: { ...process.env, HOST: "127.0.0.1", PORT: String(PORT) },
    stdio: ["ignore", "pipe", "pipe"]
  });
  await new Promise((resolve, reject) => {
    let output = "";
    server.stdout.on("data", (chunk) => {
      output += chunk.toString();
      if (output.includes("listening on")) resolve();
    });
    server.stderr.on("data", (chunk) => { output += chunk.toString(); });
    server.once("error", reject);
    server.once("exit", (code) => reject(new Error("Server exited before startup: " + code + " " + output)));
  });
});

after(async () => {
  for (const socket of clients) {
    if (socket.readyState === WebSocket.OPEN) socket.close();
  }
  if (server && server.exitCode === null) {
    server.kill("SIGINT");
    await once(server, "exit");
  }
});

test("rooms enforce two distinct roles and relay call signalling", async () => {
  const tv = await connect();
  const caller = await connect();

  assert.deepEqual(await join(tv, "TEST1234", "tv"), { type: "joined", role: "tv", peers: 0 });

  const tvPeerJoined = receive(tv);
  assert.deepEqual(await join(caller, "TEST1234", "caller"), { type: "joined", role: "caller", peers: 1 });
  assert.deepEqual(await tvPeerJoined, { type: "peer-joined", role: "caller" });

  const callerRoleError = receive(caller);
  caller.send(JSON.stringify({ type: "accepted" }));
  assert.deepEqual(await callerRoleError, {
    type: "error", message: "Message non autorisé pour ce rôle."
  });

  const tvRoleError = receive(tv);
  tv.send(JSON.stringify({ type: "call-request" }));
  assert.deepEqual(await tvRoleError, {
    type: "error", message: "Message non autorisé pour ce rôle."
  });

  const incomingCall = receive(tv);
  caller.send(JSON.stringify({ type: "call-request" }));
  assert.deepEqual(await incomingCall, { type: "call-request", data: null });

  const accepted = receive(caller);
  tv.send(JSON.stringify({ type: "accepted" }));
  assert.deepEqual(await accepted, { type: "accepted", data: null });

  const third = await connect();
  assert.deepEqual(await join(third, "TEST1234", "tv"), {
    type: "error",
    message: "Ce salon est déjà complet."
  });

  const duplicateRoleRoomA = await connect();
  const duplicateRoleRoomB = await connect();
  assert.deepEqual(await join(duplicateRoleRoomA, "ROOM5678", "tv"), {
    type: "joined", role: "tv", peers: 0
  });
  assert.deepEqual(await join(duplicateRoleRoomB, "ROOM5678", "tv"), {
    type: "error",
    message: "Un appareil utilise déjà ce rôle."
  });
});
