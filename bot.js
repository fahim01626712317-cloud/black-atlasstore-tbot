// Black Atlas Store Bot v2 — auto-order style shop (Node, no extra packages)
// @blackatlasstore_bot
// BotFather token Render Environment e TELEGRAM_TOKEN hishebe boshao. Token chat e pathaio na.
// ADMIN_CHAT_ID = tomar Telegram user id — order / deposit er message ekhane jabe.
// Stock: sob product unlimited (Afrah er kotha moto).
// Balance / History data.json file e save hoy. Render free te restart hole data harate pare,
// tai boro amount er age backup rakho. Payment: bKash / Nagad — TrxID diye deposit request,
// admin /addbalance diye balance add kore.

const https = require("https");
const fs = require("fs");

const TOKEN = process.env.TELEGRAM_TOKEN || "";
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID || "";
const API = `https://api.telegram.org/bot${TOKEN}`;
const PORT = process.env.PORT || 3000;
const DATA_FILE = __dirname + "/data.json";

if (!TOKEN) console.log("[bot] TELEGRAM_TOKEN set kora hoy nai — Render Environment e boshao.");

let data = { users: {} };
try { data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); } catch (e) {}
function save() { try { fs.writeFileSync(DATA_FILE, JSON.stringify(data)); } catch (e) {} }
function user(id) {
  if (!data.users[id]) data.users[id] = { balance: 0, history: [], referrals: 0 };
  return data.users[id];
}

const PRODUCTS = [
  { id: "muse", name: "Muse Ai — Account Create Help", price: 30, desc: "Tomar nijer personal mail diye Muse account khule dite help. Tomar mail, tomar account." },
  { id: "token", name: "Token — 1B", price: 10, desc: "Token 1B. Koto B lagbe order e likho." },
  { id: "vpn", name: "OctoHide VPN — 3 Month (Personal Mail)", price: 70, desc: "3 masher VPN subscription, tomar nijer personal mail e." },
];

function tg(method, body) {
  return new Promise((resolve) => {
    const d = JSON.stringify(body || {});
    const req = https.request(API + method,
      { method: "POST", headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(d) } },
      (res) => { let x = ""; res.on("data", (c) => (x += c)); res.on("end", () => resolve(x)); });
    req.on("error", (e) => { console.log("[bot] Telegram error:", e.message); resolve(""); });
    req.write(d); req.end();
  });
}
function send(chatId, text, keyboard) {
  const body = { chat_id: chatId, text, parse_mode: "HTML" };
  if (keyboard) body.reply_markup = keyboard;
  return tg("/sendMessage", body);
}
function inline(rows) { return { inline_keyboard: rows }; }
const MAIN_MENU = inline([
  [{ text: "🛍 Shop", callback_data: "shop" }, { text: "💰 Balance", callback_data: "balance" }],
  [{ text: "💳 Deposit", callback_data: "deposit" }, { text: "📜 History", callback_data: "history" }],
  [{ text: "🎁 Referral", callback_data: "referral" }, { text: "💬 Support", callback_data: "support" }],
]);
function shopKeyboard() {
  return inline(PRODUCTS.map((p) => [
    { text: `${p.name} — ৳${p.price} (in stock ∞)`, callback_data: "buy_" + p.id },
  ]).concat([[{ text: "⬅ Back", callback_data: "menu" }]]));
}
function notifyAdmin(text) {
  if (ADMIN_CHAT_ID) tg("/sendMessage", { chat_id: ADMIN_CHAT_ID, text });
}

async function handleMessage(msg) {
  if (!msg || !msg.text) return;
  const chatId = String(msg.chat.id);
  const text = msg.text.trim();
  const u = user(chatId);
  const name = msg.from?.first_name || "bondhu";
  console.log("[bot]", msg.from?.username || chatId, ":", text);

  // Admin: /addbalance <user_id> <amount>
  if (text.startsWith("/addbalance") && String(msg.from.id) === ADMIN_CHAT_ID) {
    const parts = text.split(/\s+/);
    const target = parts[1], amt = Number(parts[2] || 0);
    if (target && amt > 0) {
      const tu = user(target); tu.balance += amt;
      tu.history.push(`Deposit +৳${amt}`); save();
      await send(chatId, `✅ ${target} ke ৳${amt} add kora hoyeche. Balance: ৳${tu.balance}`);
      await send(target, `✅ Tomar balance e ৳${amt} add hoyeche. Balance: ৳${tu.balance}`);
    } else await send(chatId, "Use: /addbalance <user_id> <amount>");
    return;
  }

  if (text === "/start" || text.toLowerCase() === "hi" || text.toLowerCase() === "hello") {
    if (msg.text.includes(" ")) {} // referral code thakle pore add hobe
    await send(chatId, `Assalamu alaikum ${name}! 👋\n<b>Black Atlas Store</b> e welcome.\n\n🛍 Shop • 💰 Balance • 💳 Deposit — niche theke select koro.`, MAIN_MENU);
    return;
  }
  if (text === "/shop") { await send(chatId, "🛍 <b>Shop</b> — Choose a product to buy:", shopKeyboard()); return; }
  if (text === "/balance") { await send(chatId, `💰 Tomar Balance: <b>৳${u.balance}</b>`, MAIN_MENU); return; }
  if (text === "/deposit") {
    await send(chatId, "💳 <b>Deposit</b>\n\nbKash 01780207789 e taka pathao, tarpor ekhane likhe pathao:\n<code>Deposit 100 TrxID123</code>\n\nAfrah confirm kore balance add kore dibe.", MAIN_MENU);
    return;
  }
  if (text.toLowerCase().startsWith("deposit ")) {
    await send(chatId, "✅ Deposit request peyechi, Afrah confirm kore balance add kore dibe, inshaAllah.", MAIN_MENU);
    notifyAdmin(`💳 Deposit request — ${msg.from?.first_name || ""} (@${msg.from?.username || "—"}, ${chatId}):\n${text}`);
    return;
  }
  if (text === "/history") {
    const h = u.history.length ? u.history.slice(-10).join("\n") : "Kono history nai.";
    await send(chatId, `📜 <b>History</b>\n${h}`, MAIN_MENU); return;
  }
  if (text === "/support") { await send(chatId, "💬 Support er jonno ekhanei message likho. Joruri hole WhatsApp: +8801619246175", MAIN_MENU); return; }

  // Onno message: admin ke forward
  notifyAdmin(`📩 Message — ${msg.from?.first_name || ""} (@${msg.from?.username || "—"}, ${chatId}):\n${text}`);
  await send(chatId, "Message ta peyechi, Afrah online eshe reply dibe, inshaAllah. Shop dekhte /shop likho.", MAIN_MENU);
}

async function handleCallback(cb) {
  const chatId = String(cb.message.chat.id);
  const d = cb.data || "";
  const u = user(chatId);
  const msgId = cb.message.message_id;
  await tg("/answerCallbackQuery", { callback_query_id: cb.id });
  console.log("[bot]", cb.from?.username || chatId, ":", d);

  if (d === "menu") { await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: "Black Atlas Store — niche theke select koro.", reply_markup: MAIN_MENU }); return; }
  if (d === "shop") { await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: "🛍 Shop — Choose a product to buy:", reply_markup: shopKeyboard() }); return; }
  if (d === "balance") { await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: `💰 Tomar Balance: ৳${u.balance}`, reply_markup: MAIN_MENU }); return; }
  if (d === "deposit") { await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: "💳 Deposit\n\nbKash 01780207789 e taka pathao, tarpor chat e likho:\nDeposit 100 TrxID123\n\nAfrah confirm kore balance add kore dibe.", reply_markup: MAIN_MENU }); return; }
  if (d === "history") {
    const h = u.history.length ? u.history.slice(-10).join("\n") : "Kono history nai.";
    await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: `📜 History\n${h}`, reply_markup: MAIN_MENU }); return;
  }
  if (d === "referral") {
    await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: "🎁 Referral\n\nBondhu der invite koro, tara order dile tumi bonus paba. Invite link: https://t.me/blackatlasstore_bot", reply_markup: MAIN_MENU }); return;
  }
  if (d === "support") { await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: "💬 Support: ekhanei message likho. WhatsApp: +8801619246175", reply_markup: MAIN_MENU }); return; }

  if (d.startsWith("buy_")) {
    const p = PRODUCTS.find((x) => x.id === d.slice(4));
    if (!p) return;
    if (u.balance < p.price) {
      await send(chatId, `❌ Balance kom! ${p.name} er dam ৳${p.price}, tomar balance ৳${u.balance}.\n\nAge Deposit koro, tarpor Buy Now chap dao.`, MAIN_MENU);
      return;
    }
    u.balance -= p.price;
    u.history.push(`Bought ${p.name} — ৳${p.price}`); save();
    await send(chatId, `✅ <b>Order hoye geche!</b>\n\n${p.name} — ৳${p.price}\nBalance baki: ৳${u.balance}\n\nAfrah delivery dibe, inshaAllah. Tomar mail / details ta ekhane likhe pathao.`, MAIN_MENU);
    notifyAdmin(`🛒 NEW ORDER — ${cb.from?.first_name || ""} (@${cb.from?.username || "—"}, ${chatId}):\n${p.name} — ৳${p.price}\nBalance baki: ৳${u.balance}`);
    return;
  }
}

let offset = 0;
async function poll() {
  if (!TOKEN) { setTimeout(poll, 10000); return; }
  try {
    const res = await fetch(`${API}/getUpdates?timeout=30&offset=${offset}`);
    const data = await res.json();
    if (data.ok) {
      for (const upd of data.result || []) {
        offset = upd.update_id + 1;
        if (upd.message) await handleMessage(upd.message);
        if (upd.callback_query) await handleCallback(upd.callback_query);
      }
    }
  } catch (e) { console.log("[bot] poll error:", e.message); }
  setTimeout(poll, 1000);
}

const http = require("http");
http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Black Atlas Store Bot is running.");
}).listen(PORT, () => console.log(`[bot] listening on ${PORT}`));

poll();
console.log("[bot] Black Atlas Store Bot v2 started.");
