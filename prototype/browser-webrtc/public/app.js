const $ = (id) => document.getElementById(id);
const state = { socket: null, role: "tv", room: "", peerReady: false, callPending: false, accepted: false, pc: null, localStream: null, pendingIce: [] };
const rtcConfig = { iceServers: [] }; // LAN-only proof of concept; no external STUN/TURN.

function status(message) { $("connection").textContent = message; }
function callStatus(message) { $("call-status").textContent = message; }
function send(type, data = null) {
  if (!state.socket || state.socket.readyState !== WebSocket.OPEN) { callStatus("Connexion au serveur perdue."); return; }
  state.socket.send(JSON.stringify({ type, data }));
}
function setControls(active) {
  $("mute").disabled = !active;
  $("camera").disabled = !active;
  $("hangup").disabled = !active && !state.callPending;
  $("call").disabled = !state.peerReady || state.role !== "caller" || state.callPending;
}
function stopMedia() {
  if (state.localStream) for (const track of state.localStream.getTracks()) track.stop();
  state.localStream = null;
  $("local").srcObject = null;
  if (state.pc) { state.pc.ontrack = null; state.pc.onicecandidate = null; state.pc.close(); }
  state.pc = null;
  state.pendingIce = [];
  $("remote").srcObject = null;
  $("mute").disabled = true;
  $("camera").disabled = true;
  $("hangup").disabled = true;
}
async function acquireMedia() {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("Caméra/micro indisponibles. Utilisez un navigateur compatible et HTTPS ou localhost.");
  // First point in the flow that can activate camera or microphone.
  state.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: { width: { ideal: 1280 }, height: { ideal: 720 } } });
  $("local").srcObject = state.localStream;
}
function createPeerConnection() {
  state.pc = new RTCPeerConnection(rtcConfig);
  for (const track of state.localStream.getTracks()) state.pc.addTrack(track, state.localStream);
  state.pc.ontrack = (event) => { const [stream] = event.streams; if (stream) $("remote").srcObject = stream; };
  state.pc.onicecandidate = (event) => { if (event.candidate) send("ice", event.candidate); };
  state.pc.onconnectionstatechange = () => {
    const value = state.pc?.connectionState;
    if (value === "connected") callStatus("Appel vidéo connecté.");
    if (value === "failed") callStatus("Connexion impossible. Ce prototype ne dispose pas de relais TURN.");
    if (value === "disconnected") callStatus("Connexion interrompue…");
  };
}
async function flushIce() {
  if (!state.pc?.remoteDescription) return;
  const queued = state.pendingIce.splice(0);
  for (const candidate of queued) try { await state.pc.addIceCandidate(candidate); } catch (error) { console.warn("ICE candidate ignored", error); }
}
async function startAcceptedCall(isCaller) {
  try {
    callStatus("Autorisation caméra et micro…");
    await acquireMedia();
    createPeerConnection();
    setControls(true);
    if (isCaller) {
      const offer = await state.pc.createOffer();
      await state.pc.setLocalDescription(offer);
      send("offer", state.pc.localDescription);
    }
  } catch (error) {
    callStatus(error.message || "Impossible de démarrer les médias.");
    send("hangup");
    stopMedia();
    state.callPending = false;
    state.accepted = false;
    setControls(false);
  }
}
function resetCall(message) {
  stopMedia();
  state.callPending = false;
  state.accepted = false;
  $("incoming").hidden = true;
  $("outgoing").hidden = true;
  setControls(false);
  callStatus(message);
}
function connect() {
  if (state.socket) state.socket.close();
  state.role = document.querySelector('input[name="role"]:checked').value;
  state.room = $("room").value.trim().toUpperCase();
  if (!/^[A-Z0-9]{4,12}$/.test(state.room)) { status("Le code doit contenir 4 à 12 lettres ou chiffres."); return; }
  const protocol = location.protocol === "https:" ? "wss:" : "ws:";
  const socket = new WebSocket(protocol + "//" + location.host);
  state.socket = socket;
  status("Connexion…");
  socket.addEventListener("open", () => socket.send(JSON.stringify({ type: "join", room: state.room, role: state.role })));
  socket.addEventListener("message", async (event) => {
    let message;
    try { message = JSON.parse(event.data); } catch { return; }
    switch (message.type) {
      case "joined":
        status("Connecté · salon " + state.room + " · " + (state.role === "tv" ? "Télévision" : "Proche"));
        state.peerReady = message.peers > 0;
        setControls(false);
        break;
      case "peer-joined":
        state.peerReady = true;
        status("Un autre appareil a rejoint le salon.");
        setControls(false);
        break;
      case "peer-left":
        state.peerReady = false;
        resetCall("L'autre appareil a quitté le salon.");
        status("L'autre appareil s'est déconnecté.");
        break;
      case "call-request":
        if (state.role === "tv" && !state.callPending) {
          state.callPending = true;
          $("incoming").hidden = false;
          callStatus("Appel entrant. Caméra et micro éteints.");
          setControls(false);
        } else send("rejected");
        break;
      case "accepted":
        if (state.role === "caller" && state.callPending) {
          state.accepted = true;
          $("outgoing").hidden = true;
          callStatus("Appel accepté. Démarrage de la caméra et du micro.");
          await startAcceptedCall(true);
        }
        break;
      case "rejected":
        resetCall("Appel refusé.");
        break;
      case "offer":
        if (state.role === "tv" && state.accepted && state.pc) {
          await state.pc.setRemoteDescription(message.data);
          await flushIce();
          const answer = await state.pc.createAnswer();
          await state.pc.setLocalDescription(answer);
          send("answer", state.pc.localDescription);
        }
        break;
      case "answer":
        if (state.role === "caller" && state.pc) {
          await state.pc.setRemoteDescription(message.data);
          await flushIce();
        }
        break;
      case "ice":
        if (state.pc && state.pc.remoteDescription) {
          try { await state.pc.addIceCandidate(message.data); } catch (error) { console.warn("ICE candidate ignored", error); }
        } else state.pendingIce.push(message.data);
        break;
      case "hangup":
        resetCall("L'appel est terminé.");
        break;
      case "error":
        status(message.message || "Erreur de connexion.");
        break;
    }
  });
  socket.addEventListener("close", () => {
    state.peerReady = false;
    status("Déconnecté.");
    resetCall("Aucun appel en cours.");
  });
  socket.addEventListener("error", () => status("Erreur de connexion au serveur."));
}
$("join").addEventListener("click", connect);
$("call").addEventListener("click", () => {
  if (!state.peerReady || state.role !== "caller" || state.callPending) return;
  state.callPending = true;
  $("outgoing").hidden = false;
  callStatus("Demande envoyée. La télévision doit accepter avant toute activation des médias.");
  setControls(false);
  send("call-request");
});
$("accept").addEventListener("click", async () => {
  if (state.role !== "tv" || !state.callPending) return;
  state.accepted = true;
  $("incoming").hidden = true;
  callStatus("Appel accepté. Autorisation caméra et micro…");
  // Prepare the receiver after the human accepts, then notify the caller.
  // This prevents an offer arriving before the TV peer connection exists.
  await startAcceptedCall(false);
  if (state.pc) send("accepted");
});
$("reject").addEventListener("click", () => { send("rejected"); resetCall("Appel refusé."); });
$("hangup").addEventListener("click", () => { send("hangup"); resetCall("Vous avez raccroché."); });
$("mute").addEventListener("click", () => {
  const track = state.localStream?.getAudioTracks()[0];
  if (!track) return;
  track.enabled = !track.enabled;
  $("mute").textContent = track.enabled ? "Couper le micro" : "Réactiver le micro";
});
$("camera").addEventListener("click", () => {
  const track = state.localStream?.getVideoTracks()[0];
  if (!track) return;
  track.enabled = !track.enabled;
  $("camera").textContent = track.enabled ? "Couper la caméra" : "Réactiver la caméra";
});
