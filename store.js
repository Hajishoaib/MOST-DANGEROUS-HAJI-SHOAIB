const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "..", "..", "data");
const file = path.join(dir, "settings.json");

function readStore() {
  try {
    fs.mkdirSync(dir, { recursive: true });
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return { mode: process.env.BOT_MODE || "both", vip: [], blocked: [] };
  }
}
function writeStore(data) {
  fs.mkdirSync(dir, { recursive: true });
  const temp = `${file}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(data, null, 2));
  fs.renameSync(temp, file);
}
module.exports = { readStore, writeStore };
