const { readStore } = require("../utils/store");
const { addLog } = require("../utils/logger");

const OWNER = (process.env.OWNER_NUMBER || "").replace(/\D/g, "");
const jidNumber = jid => String(jid || "").split("@")[0].split(":")[0].replace(/\D/g, "");

async function handleMessage(sock, msg) {
  if (!msg.message || msg.key.fromMe) return;
  const jid = msg.key.remoteJid;
  if (!jid || jid === "status@broadcast" || jid.endsWith("@g.us") && msg.key.participant?.endsWith("@lid")) return;

  const body = msg.message.conversation ||
    msg.message.extendedTextMessage?.text ||
    msg.message.imageMessage?.caption ||
    msg.message.videoMessage?.caption || "";
  if (!body.startsWith("!")) return;

  const sender = jidNumber(msg.key.participant || jid);
  const isOwner = OWNER && sender === OWNER;
  const mode = readStore().mode || process.env.BOT_MODE || "both";
  if (mode === "private" && !isOwner) return;

  const [command, ...args] = body.slice(1).trim().split(/\s+/);
  const cmd = (command || "").toLowerCase();
  let reply = "";

  if (cmd === "menu") {
    reply = `☠️ *MOST DANGEROUS HAJI SHOAIB V5.0*\n\n!menu - Show commands\n!ping - Check response\n!alive - Bot status\n${isOwner ? "!mode public|private|both - Change access mode" : ""}\n\nMode: ${mode}`;
  } else if (cmd === "ping") {
    reply = "Pong! ⚡ DARKNESS is online.";
  } else if (cmd === "alive") {
    reply = "☠️ MOST DANGEROUS HAJI SHOAIB V5.0 is active.";
  } else if (cmd === "mode" && isOwner) {
    const next = (args[0] || "").toLowerCase();
    if (!["public", "private", "both"].includes(next)) {
      reply = "Usage: !mode public|private|both";
    } else {
      const store = readStore();
      store.mode = next;
      require("../utils/store").writeStore(store);
      reply = `Access mode changed to *${next}*.`;
      addLog("info", `Mode changed by owner to ${next}`);
    }
  } else {
    reply = "Unknown command. Send !menu.";
  }

  if (reply) {
    await sock.sendMessage(jid, { text: reply }, { quoted: msg });
    addLog("info", `Command !${cmd} from ${sender || "unknown"}`);
  }
}
module.exports = { handleMessage };
