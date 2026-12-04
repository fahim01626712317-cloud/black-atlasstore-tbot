// Black Atlas Store Bot — Telegram store / order bot (Node, no extra packages)
// @blackatlasstore_bot er jonno.
// BotFather theke pawa token Render Environment e TELEGRAM_TOKEN hishebe boshao.
// Token kokhono chat e pathaio na, sudhu Render Environment e boshao.
// Eta ekta store bot: /start, /shop, /order, /support.
// Price ekhane banano hoy nai — order er somoy Afrah nije price janabe.
// Muse account: customer er nijer personal mail diye account create kore dite help kora hoy,
// karo account sell / crack kora hoy na.

const https = require("https");

const TOKEN = process.env.TELEGRAM_TOKEN || "";
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID || ""; // tomar Telegram user id (optional)
const API = `https://api.telegram.org/bot${TOKEN}`;
const PORT = process.env.PORT || 3000;

if (!TOKEN) console.log("[bot] TELEGRAM_TOKEN set kora hoy nai — Render Environment e boshao.");

function tg(method, body) {
  return new Promise((resolve) => {
    const data = JSON.stringify(body || {});
    const req = https.request(
      API + method,
      { method: "POST", headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(data) } },
      (res) => { let d = ""; res.on("data", (c) => (d += c)); res.on("end", () => resolve(d)); }
    );
    req.on("error", (e) => { console.log("[bot] Telegram error:", e.message); resolve(""); });
    req.write(data);
    req.end();
  });
}

function send(chatId, text, keyboard) {
  const body = { chat_id: chatId, text };
  if (keyboard) body.reply_markup = { keyboard, resize_keyboard: true };
  return tg("/sendMessage", body);
}

const MENU = [["🛍 Shop", "📦 Order"], ["💬 Support", "ℹ️ About"]];

const SHOP =
  "Black Atlas Store — Shop\n\n" +
  "1. Muse account create help — ৳30\n" +
  "   Tomar nijer personal mail diye Muse account khule dite help kora hobe.\n" +
  "   Tomar mail, tomar account — karo account sell kora hoy na.\n\n" +
  "2. Token — ৳10 per 1B\n" +
  "   Token er jonno order e likho koto B lagbe.\n\n" +
  "3. OctoHide VPN — 3 month, personal mail — ৳70\n" +
  "   3 masher VPN subscription, tomar nijer personal mail e.\n\n" +
  "Order dite /order likho.";

async function handle(msg) {
  if (!msg || !msg.text) return;
  const chatId = msg.chat.id;
  const text = msg.text.trim();
  const name = msg.from?.first_name || "bondhu";

  console.log("[bot]", msg.from?.username || chatId, ":", text);

  if (text === "/start" || text.toLowerCase() === "hi" || text.toLowerCase() === "hello") {
    await send(chatId,
      `Assalamu alaikum ${name}! Black Atlas Store e welcome. Ki kinte chao, niche theke select koro.`,
      MENU);
    return;
  }
  if (text === "/shop" || text.includes("Shop")) { await send(chatId, SHOP, MENU); return; }
  if (text === "/order" || text.includes("Order")) {
    await send(chatId,
      "Order dite eita likhe pathao:\n\n1. Ki kinte chao? (Muse account help / Token / OctoHide VPN 3 month)\n2. Tomar email ki? (Muse account er jonno tomar nijer personal mail)\n3. Payment kivabe korba? (bKash / Nagad)\n\nAfrah online eshe price janiye reply dibe, inshaAllah.",
      MENU);
    return;
  }
  if (text === "/support" || text.includes("Support")) {
    await send(chatId, "Support er jonno ekhanei message likho, Afrah dekhe reply dibe. Joruri hole WhatsApp: +8801619246175", MENU);
    return;
  }
  if (text === "/about" || text.includes("About")) {
    await send(chatId, "Black Atlas Store — Black Atlas 71 er store. Website: https://black-atlas-71.netlify.app", MENU);
    return;
  }

  // Onno jekono message: admin ke forward (jodi ADMIN_CHAT_ID thake) + user ke auto reply
  if (ADMIN_CHAT_ID) {
    await tg("/sendMessage", {
      chat_id: ADMIN_CHAT_ID,
      text: `📩 Notun message — ${msg.from?.first_name || ""} (@${msg.from?.username || "—"}, ${chatId}):\n${text}`,
    });
  }
  await send(chatId,
    "Message ta peyechi, Afrah online eshe reply dibe, inshaAllah. Shop dekhte /shop likho.",
    MENU);
}

// Long polling — Render free te cholbe, tobe 15 min por ghumiye gele reply deri hote pare.
let offset = 0;
async function poll() {
  if (!TOKEN) { setTimeout(poll, 10000); return; }
  try {
    const res = await fetch(`${API}/getUpdates?timeout=30&offset=${offset}`);
    const data = await res.json();
    if (data.ok) {
      for (const u of data.result || []) {
        offset = u.update_id + 1;
        await handle(u.message);
      }
    }
  } catch (e) { console.log("[bot] poll error:", e.message); }
  setTimeout(poll, 1000);
}

// Health check server (Render Web Service er jonno)
const http = require("http");
http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Black Atlas Store Bot is running.");
}).listen(PORT, () => console.log(`[bot] listening on ${PORT}`));

poll();
console.log("[bot] Black Atlas Store Bot started.");
