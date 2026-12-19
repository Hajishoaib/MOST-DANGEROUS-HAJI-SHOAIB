require("dotenv").config();
const express = require("express");
const pino = require("pino");
const path = require("path");
const { startWhatsApp } = require("./whatsapp/client");
const { auth } = require("./middleware/auth");
const { readStore, writeStore } = require("./utils/store");
const { addLog, getLogs } = require("./utils/logger");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const logger = pino({ level: process.env.LOG_LEVEL || "info" });
const state = { connected: false, connecting: false, user: null, lastDisconnect: null };

app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "MOST DANGEROUS HAJI SHOAIB V5.0" }));
app.get("/api/status", auth, (_req, res) => {
  res.json({
    name: process.env.BOT_NAME || "DARKNESS OFFICIAL",
    mode: readStore().mode || process.env.BOT_MODE || "both",
    connected: state.connected,
    connecting: state.connecting,
    user: state.user,
    lastDisconnect: state.lastDisconnect
  });
});
app.get("/api/logs", auth, (_req, res) => res.json({ logs: getLogs(100) }));

app.post("/api/pair", auth, async (req, res) => {
  const phone = String(req.body?.phone || "").replace(/\D/g, "");
  if (!/^[1-9]\d{7,14}$/.test(phone)) {
    return res.status(400).json({ error: "Provide phone in international format, digits only." });
  }
  try {
    const code = await global.requestPairingCode(phone);
    res.json({ code, message: "Enter this code in WhatsApp > Linked devices > Link with phone number." });
  } catch (err) {
    addLog("error", `Pair code failed: ${err.message}`);
    res.status(409).json({ error: err.message || "Pairing code unavailable. Check connection state." });
  }
});

app.post("/api/mode", auth, (req, res) => {
  const mode = String(req.body?.mode || "").toLowerCase();
  if (!["public", "private", "both"].includes(mode)) {
    return res.status(400).json({ error: "Mode must be public, private, or both." });
  }
  const store = readStore();
  store.mode = mode;
  writeStore(store);
  addLog("info", `Bot mode changed to ${mode}`);
  res.json({ ok: true, mode });
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "..", "public", "index.html")));

app.listen(PORT, () => {
  addLog("info", `Dashboard listening on port ${PORT}`);
  logger.info(`MOST DANGEROUS HAJI SHOAIB dashboard listening on ${PORT}`);
  startWhatsApp(state).catch(err => {
    state.connecting = false;
    addLog("error", `WhatsApp startup failed: ${err.message}`);
    logger.error(err);
  });
});
