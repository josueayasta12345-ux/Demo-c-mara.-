function createPeer({role, room, video, onStatus, startButton, stopButton}) {
  const status = onStatus || (()=>{});
  if (!room || !/^[A-Za-z0-9_-]{6,40}$/.test(room)) {
    status("Código de sesión no válido. Regresa a la página principal."); return;
  }
  const socket = io();
  let pc = null, localStream = null, otherReady = false;
  const config = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };

  function makePC() {
    if (pc) return pc;
    pc = new RTCPeerConnection(config);
    pc.onicecandidate = e => {
      if (e.candidate) socket.emit("signal", {room, data:{type:"candidate", candidate:e.candidate}});
    };
    pc.onconnectionstatechange = () => status("Conexión: " + pc.connectionState);
    pc.ontrack = e => { video.srcObject = e.streams[0]; status("Transmisión recibida."); };
    return pc;
  }
  socket.on("connect", () => socket.emit("join-room", {room, role}));
  socket.on("joined", () => status("Conectado al servidor. Esperando al otro dispositivo…"));
  socket.on("notice", status);
  socket.on("peer-ready", async ({role: peerRole}) => {
    otherReady = true;
    if (role === "sender" && localStream && peerRole === "viewer") await offer();
    status("El otro dispositivo está conectado.");
  });
  socket.on("signal", async data => {
    try {
      const conn = makePC();
      if (data.type === "offer" && role === "viewer") {
        await conn.setRemoteDescription(data.description);
        const answer = await conn.createAnswer();
        await conn.setLocalDescription(answer);
        socket.emit("signal", {room, data:{type:"answer", description:conn.localDescription}});
      } else if (data.type === "answer" && role === "sender") {
        await conn.setRemoteDescription(data.description);
      } else if (data.type === "candidate" && data.candidate) {
        await conn.addIceCandidate(data.candidate);
      }
    } catch (err) { status("No se pudo establecer la conexión: " + err.message); }
  });
  socket.on("peer-left", () => status("El otro dispositivo se desconectó."));
  async function offer() {
    const conn = makePC();
    localStream.getTracks().forEach(track => conn.addTrack(track, localStream));
    const desc = await conn.createOffer();
    await conn.setLocalDescription(desc);
    socket.emit("signal", {room, data:{type:"offer", description:conn.localDescription}});
  }
  if (role === "sender") {
    startButton.disabled = false;
    stopButton.disabled = true;
    startButton.addEventListener("click", async () => {
      try {
        localStream = await navigator.mediaDevices.getUserMedia({video:true, audio:true});
        video.srcObject = localStream;
        startButton.disabled = true; stopButton.disabled = false;
        status("Cámara y micrófono activos. Puedes detenerlos cuando quieras.");
        if (otherReady) await offer();
      } catch (err) {
        status("No se concedió el permiso o no hay cámara disponible: " + err.message);
      }
    });
    stopButton.addEventListener("click", () => {
      if (localStream) localStream.getTracks().forEach(t => t.stop());
      localStream = null; video.srcObject = null;
      if (pc) { pc.close(); pc = null; }
      startButton.disabled = false; stopButton.disabled = true;
      status("Cámara y micrófono detenidos.");
    });
  }
}
