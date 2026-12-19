const path = require("path");
const pino = require("pino");
const qrcode = require("qrcode-terminal");
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion
} = require("@whiskeysockets/baileys");
const { addLog } = require("../utils/logger");
const { handleMessage } = require("./messages");

let currentSocket = null;

async function startWhatsApp(state) {
  if (state.connecting) return;
  state.connecting = true;
  const authDir = path.join(__dirname, "..", "..", "auth_info");
  const { state: authState, saveCreds } = await useMultiFileAuthState(authDir);
  let version;
  try {
    const latest = await fetchLatestBaileysVersion();
    version = latest.version;
  } catch (err) {
    addLog("warn", `Could not fetch latest WA version: ${err.message}`);
  }

  const sock = makeWASocket({
    version,
    auth: authState,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false,
    browser: ["DARKNESS OFFICIAL", "Chrome", "1.0.0"],
    markOnlineOnConnect: false,
    syncFullHistory: false
  });
  currentSocket = sock;
  global.requestPairingCode = async (phone) => {
    if (sock.authState.creds.registered) throw new Error("This WhatsApp session is already registered.");
    return sock.requestPairingCode(phone);
  };

  sock.ev.on("creds.update", saveCreds);
  sock.ev.on("connection.update", async update => {
    const { connection, lastDisconnect, qr } = update;
    if (qr) {
      qrcode.generate(qr, { small: true });
      addLog("info", "WhatsApp QR generated. Scan it from Linked devices.");
    }
    if (connection === "connecting") {
      state.connecting = true;
      addLog("info", "WhatsApp connecting...");
    }
    if (connection === "open") {
      state.connected = true;
      state.connecting = false;
      state.user = sock.user?.id || null;
      state.lastDisconnect = null;
      addLog("info", `WhatsApp connected as ${state.user || "unknown"}`);
    }
    if (connection === "close") {
      state.connected = false;
      state.connecting = false;
      state.lastDisconnect = lastDisconnect?.error?.message || "Connection closed";
      addLog("warn", `WhatsApp disconnected: ${state.lastDisconnect}`);
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code !== DisconnectReason.loggedOut) {
        setTimeout(() => startWhatsApp(state).catch(err => addLog("error", err.message)), 3000);
      } else {
        addLog("error", "Session logged out. Remove auth_info only if you intend to pair again.");
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;
    for (const message of messages) {
      try { await handleMessage(sock, message); }
      catch (err) { addLog("error", `Message handler: ${err.message}`); }
    }
  });
  return sock;
}

module.exports = { startWhatsApp, getSocket: () => currentSocket };
