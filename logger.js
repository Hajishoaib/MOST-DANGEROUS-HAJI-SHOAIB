const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "..", "..", "logs");
const file = path.join(dir, "activity.log");

function addLog(level, message) {
  fs.mkdirSync(dir, { recursive: true });
  const line = `${new Date().toISOString()} [${String(level).toUpperCase()}] ${String(message).replace(/[\r\n]/g, " ")}\n`;
  fs.appendFileSync(file, line);
}
function getLogs(limit = 100) {
  try { return fs.readFileSync(file, "utf8").trim().split("\n").filter(Boolean).slice(-limit); }
  catch { return []; }
}
module.exports = { addLog, getLogs };
