// Black Atlas Store Bot v3 — TUNVN style, bKash deposit + manual approve + EN/BN language
// @blackatlasstore_bot — Node, no extra packages
// Render Environment: TELEGRAM_TOKEN, ADMIN_CHAT_ID
// Deposit: bKash 01780207789 — user age amount likhbe, tarpor TrxID dibe, admin Approve chaple balance add hobe.
// Language: English / Bangla — select korle puro bot oi language e cholbe.
// Referral: prottek user er link alada — https://t.me/blackatlasstore_bot?start=ref<user_id>
//   Refer kora user prothom order dile referrer ৳10 bonus pabe.
// Stock: Muse account, Token, OctoHide VPN — sob unlimited.

const https = require("https");
const fs = require("fs");
const http = require("http");

const TOKEN = process.env.TELEGRAM_TOKEN || "";
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID || "";
const API = `https://api.telegram.org/bot${TOKEN}`;
const PORT = process.env.PORT || 3000;
const DATA_FILE = __dirname + "/data.json";
const BKASH = "01780207789";

if (!TOKEN) console.log("[bot] TELEGRAM_TOKEN set kora hoy nai — Render Environment e boshao.");

let data = { users: {} };
try { data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); } catch (e) {}
function save() { try { fs.writeFileSync(DATA_FILE, JSON.stringify(data)); } catch (e) {} }
function user(id) {
  if (!data.users[id]) data.users[id] = { balance: 0, history: [], referrals: 0, lang: null, step: null, pendingAmount: 0, referredBy: null, referralBonusGiven: false };
  return data.users[id];
}

const PRODUCTS = [
  { id: "muse", en: "Muse Ai — Account", bn: "Muse Ai — Account", icon: "🤖", price: 30, descEn: "Account create help with your own personal email. Your mail, your account.", descBn: "Tomar nijer personal mail diye account khule dite help. Tomar mail, tomar account." },
  { id: "token", en: "Token — 1B", bn: "Token — 1B", icon: "🪙", price: 10, descEn: "Token 1B. Tell how many B you need in order.", descBn: "Token 1B. Koto B lagbe order e likho." },
  { id: "vpn", en: "OctoHide VPN — 3 Month", bn: "OctoHide VPN — 3 Month", icon: "🛡️", price: 70, descEn: "3 month VPN subscription on your own personal mail.", descBn: "3 masher VPN subscription, tomar nijer personal mail e." },
];

const T = {
  en: {
    welcome: "Welcome to <b>Black Atlas Store</b>! 👋\n\nChoose your language first:",
    menu: "Black Atlas Store — choose an option:",
    shop: "🛍 <b>Shop</b> — Choose a product to buy:",
    balance: "💰 Your Balance: <b>৳{b}</b>",
    depositAskAmount: "💳 <b>Deposit</b>\n\nbKash: <code>{bk}</code>\n\nFirst, send the amount you deposited.\nExample: <code>100</code>",
    depositAskTrx: "✅ Amount: ৳{a}\n\nNow send your bKash TrxID.\nExample: <code>DNK297HE</code>",
    depositReceived: "✅ Deposit request received — ৳{a}, TrxID: {t}\nAfrah will approve it, then your balance will be added.",
    depositWrong: "Please send only the amount in numbers, example: 100",
    depositTrxWrong: "Please send your TrxID, example: DNK297HE",
    history: "📜 <b>History</b>\n{h}",
    noHistory: "No history yet.",
    referral: "🎁 <b>Referral</b>\n\nYour invite link:\nhttps://t.me/blackatlasstore_bot?start=ref{id}\n\nSuccessful invites: {r}\nWhen a friend joins with your link and makes their first order, you get ৳10 bonus.",
    support: "💬 Support: write your message here. WhatsApp: +8801619246175",
    insufficient: "❌ Low balance! {name} costs ৳{p}, your balance is ৳{b}.\n\nDeposit first, then tap Buy Now.",
    orderOk: "✅ <b>Order placed!</b>\n\n{name} — ৳{p}\nRemaining balance: ৳{b}\n\nAfrah will deliver it. Please send your mail / details here.",
    language: "🌐 <b>Language</b>\nChoose your language:",
    langSet: "Language set to English. ✅",
    back: "⬅ Back",
  },
  bn: {
    welcome: "<b>Black Atlas Store</b> e welcome! 👋\n\nAge tomar language select koro:",
    menu: "Black Atlas Store — option select koro:",
    shop: "🛍 <b>Shop</b> — kinte product select koro:",
    balance: "💰 Tomar Balance: <b>৳{b}</b>",
    depositAskAmount: "💳 <b>Deposit</b>\n\nbKash: <code>{bk}</code>\n\nAge koto taka deposit korso, oita likho.\nExample: <code>100</code>",
    depositAskTrx: "✅ Amount: ৳{a}\n\nEbar tomar bKash TrxID ta dao.\nExample: <code>DNK297HE</code>",
    depositReceived: "✅ Deposit request peyechi — ৳{a}, TrxID: {t}\nAfrah approve korle balance add hoye jabe.",
    depositWrong: "Sudhu amount ta number e likho, example: 100",
    depositTrxWrong: "Tomar TrxID ta dao, example: DNK297HE",
    history: "📜 <b>History</b>\n{h}",
    noHistory: "Kono history nai.",
    referral: "🎁 <b>Referral</b>\n\nTomar invite link:\nhttps://t.me/blackatlasstore_bot?start=ref{id}\n\nSuccessful invites: {r}\nBondhu tomar link diye join kore prothom order dile tumi ৳10 bonus paba.",
    support: "💬 Support: ekhanei message likho. WhatsApp: +8801619246175",
    insufficient: "❌ Balance kom! {name} er dam ৳{p}, tomar balance ৳{b}.\n\nAge Deposit koro, tarpor Buy Now chap dao.",
    orderOk: "✅ <b>Order hoye geche!</b>\n\n{name} — ৳{p}\nBalance baki: ৳{b}\n\nAfrah delivery dibe. Tomar mail / details ta ekhane likhe pathao.",
    language: "🌐 <b>Language</b>\nTomar language select koro:",
    langSet: "Language Bangla set hoyeche. ✅",
    back: "⬅ Back",
  },
};
function t(u, key, vars) {
  let s = (T[u.lang || "en"] || T.en)[key] || key;
  if (vars) for (const k in vars) s = s.replaceAll("{" + k + "}", vars[k]);
  return s;
}
function fmt(n) { return String(n); }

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
function mainMenu(u) {
  return inline([
    [{ text: "🛍 Shop", callback_data: "shop" }, { text: "💰 Balance", callback_data: "balance" }],
    [{ text: "💳 Deposit", callback_data: "deposit" }, { text: "📜 History", callback_data: "history" }],
    [{ text: "🌐 Language", callback_data: "language" }, { text: "🎁 Referral", callback_data: "referral" }],
    [{ text: "💬 Support", callback_data: "support" }],
  ]);
}
function langKeyboard() {
  return inline([
    [{ text: "🇬🇧 English", callback_data: "lang_en" }, { text: "🇧🇩 বাংলা", callback_data: "lang_bn" }],
  ]);
}
function shopKeyboard(u) {
  return inline(PRODUCTS.map((p) => [
    { text: `${p.icon} ${p.en} — ৳${p.price} (in stock ∞)`, callback_data: "buy_" + p.id },
  ]).concat([[{ text: t(u, "back"), callback_data: "menu" }]]));
}
function notifyAdmin(text, keyboard) {
  if (ADMIN_CHAT_ID) {
    const body = { chat_id: ADMIN_CHAT_ID, text };
    if (keyboard) body.reply_markup = keyboard;
    tg("/sendMessage", body);
  }
}

async function handleMessage(msg) {
  if (!msg || !msg.text) return;
  const chatId = String(msg.chat.id);
  const text = msg.text.trim();
  const u = user(chatId);
  const name = msg.from?.first_name || "friend";
  console.log("[bot]", msg.from?.username || chatId, ":", text);

  // Admin manual approve via command too: /addbalance <user_id> <amount>
  if (text.startsWith("/addbalance") && String(msg.from.id) === ADMIN_CHAT_ID) {
    const parts = text.split(/\s+/);
    const target = parts[1], amt = Number(parts[2] || 0);
    if (target && amt > 0) {
      const tu = user(target); tu.balance += amt;
      tu.history.push(`Deposit +৳${amt}`); save();
      await send(chatId, `✅ ${target} ke ৳${amt} add kora hoyeche. Balance: ৳${tu.balance}`);
      await send(target, `✅ ৳${amt} added to your balance. Balance: ৳${tu.balance}`, mainMenu(tu));
    } else await send(chatId, "Use: /addbalance <user_id> <amount>");
    return;
  }

  // Language not chosen yet — /start asks language first
  if (text.startsWith("/start")) {
    const ref = text.split(/\s+/)[1] || "";
    if (ref.startsWith("ref") && ref.slice(3) !== chatId && !u.referredBy) {
      u.referredBy = ref.slice(3);
      const ru = user(u.referredBy); ru.referrals = (ru.referrals || 0) + 1; save();
      notifyAdmin(`🎁 New referral join — user ${chatId} joined via ${u.referredBy}`);
    }
    if (!u.lang) {
      await send(chatId, T.en.welcome, langKeyboard());
      return;
    }
    await send(chatId, t(u, "menu"), mainMenu(u));
    return;
  }

  if (!u.lang) { await send(chatId, T.en.welcome, langKeyboard()); return; }

  // Deposit steps: amount, then TrxID
  if (u.step === "amount") {
    const amt = Number(text.replace(/[^\d]/g, ""));
    if (!amt || amt <= 0) { await send(chatId, t(u, "depositWrong")); return; }
    u.pendingAmount = amt; u.step = "trxid"; save();
    await send(chatId, t(u, "depositAskTrx", { a: amt }));
    return;
  }
  if (u.step === "trxid") {
    if (text.length < 5) { await send(chatId, t(u, "depositTrxWrong")); return; }
    const amt = u.pendingAmount; u.step = null; u.pendingAmount = 0; save();
    u.history.push(`Deposit request ৳${amt} — ${text}`); save();
    await send(chatId, t(u, "depositReceived", { a: amt, t: text }), mainMenu(u));
    notifyAdmin(
      `💳 Deposit request — ${name} (@${msg.from?.username || "—"}, ${chatId}):\nAmount: ৳${amt}\nTrxID: ${text}\n\nApprove korle balance add hobe.`,
      inline([[{ text: "✅ Approve", callback_data: `approve_${chatId}_${amt}` }, { text: "❌ Reject", callback_data: `reject_${chatId}_${amt}` }]])
    );
    return;
  }

  if (text === "/shop") { await send(chatId, t(u, "shop"), shopKeyboard(u)); return; }
  if (text === "/balance") { await send(chatId, t(u, "balance", { b: u.balance }), mainMenu(u)); return; }
  if (text === "/deposit") { u.step = "amount"; save(); await send(chatId, t(u, "depositAskAmount", { bk: BKASH }), mainMenu(u)); return; }
  if (text === "/history") {
    const h = u.history.length ? u.history.slice(-10).join("\n") : t(u, "noHistory");
    await send(chatId, t(u, "history", { h }), mainMenu(u)); return;
  }
  if (text === "/language") { await send(chatId, t(u, "language"), langKeyboard()); return; }
  if (text === "/referral") { await send(chatId, t(u, "referral", { id: chatId, r: u.referrals || 0 }), mainMenu(u)); return; }
  if (text === "/support") { await send(chatId, t(u, "support"), mainMenu(u)); return; }

  notifyAdmin(`📩 Message — ${name} (@${msg.from?.username || "—"}, ${chatId}):\n${text}`);
  await send(chatId, t(u, "menu"), mainMenu(u));
}

async function handleCallback(cb) {
  const chatId = String(cb.message.chat.id);
  const d = cb.data || "";
  const u = user(chatId);
  const msgId = cb.message.message_id;
  await tg("/answerCallbackQuery", { callback_query_id: cb.id });
  console.log("[bot]", cb.from?.username || chatId, ":", d);

  if (d === "lang_en" || d === "lang_bn") {
    u.lang = d === "lang_en" ? "en" : "bn"; save();
    await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: t(u, "langSet") + "\n\n" + t(u, "menu"), reply_markup: mainMenu(u) });
    return;
  }
  // Admin approve / reject deposit
  if (d.startsWith("approve_") || d.startsWith("reject_")) {
    if (String(cb.from.id) !== ADMIN_CHAT_ID) return;
    const parts = d.split("_");
    const target = parts[1], amt = Number(parts[2] || 0);
    const tu = user(target);
    if (d.startsWith("approve_")) {
      tu.balance += amt; tu.history.push(`Deposit +৳${amt} (approved)`); save();
      await send(target, `✅ Deposit approved! ৳${amt} added. Balance: ৳${tu.balance}`, mainMenu(tu));
      await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: `✅ Approved ৳${amt} for ${target}.` });
      // Referral bonus on first order is given at buy time, not here.
    } else {
      await send(target, `❌ Deposit rejected. Please check TrxID / amount and try again.`, mainMenu(tu));
      await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: `❌ Rejected deposit for ${target}.` });
    }
    return;
  }

  if (!u.lang) { await send(chatId, T.en.welcome, langKeyboard()); return; }
  if (d === "menu") { await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: t(u, "menu"), reply_markup: mainMenu(u) }); return; }
  if (d === "shop") { await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: t(u, "shop"), reply_markup: shopKeyboard(u) }); return; }
  if (d === "balance") { await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: t(u, "balance", { b: u.balance }), reply_markup: mainMenu(u) }); return; }
  if (d === "deposit") { u.step = "amount"; save(); await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: t(u, "depositAskAmount", { bk: BKASH }), reply_markup: mainMenu(u) }); return; }
  if (d === "history") {
    const h = u.history.length ? u.history.slice(-10).join("\n") : t(u, "noHistory");
    await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: t(u, "history", { h }), reply_markup: mainMenu(u) }); return;
  }
  if (d === "language") { await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: t(u, "language"), reply_markup: langKeyboard() }); return; }
  if (d === "referral") { await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: t(u, "referral", { id: chatId, r: u.referrals || 0 }), reply_markup: mainMenu(u) }); return; }
  if (d === "support") { await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: t(u, "support"), reply_markup: mainMenu(u) }); return; }

  if (d.startsWith("buy_")) {
    const p = PRODUCTS.find((x) => x.id === d.slice(4));
    if (!p) return;
    if (u.balance < p.price) {
      await send(chatId, t(u, "insufficient", { name: p.en, p: p.price, b: u.balance }), mainMenu(u));
      return;
    }
    u.balance -= p.price;
    u.history.push(`Bought ${p.en} — ৳${p.price}`); save();
    // Referral bonus: first order by a referred user gives referrer ৳10
    if (u.referredBy && !u.referralBonusGiven) {
      u.referralBonusGiven = true; save();
      const ru = user(u.referredBy); ru.balance += 10; ru.history.push("Referral bonus +৳10"); save();
      await send(u.referredBy, "🎁 Referral bonus! Your friend made their first order — ৳10 added to your balance.", mainMenu(ru));
    }
    await send(chatId, t(u, "orderOk", { name: p.en, p: p.price, b: u.balance }), mainMenu(u));
    notifyAdmin(`🛒 NEW ORDER — ${cb.from?.first_name || ""} (@${cb.from?.username || "—"}, ${chatId}):\n${p.icon} ${p.en} — ৳${p.price}\nBalance left: ৳${u.balance}`);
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

http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Black Atlas Store Bot is running.");
}).listen(PORT, () => console.log(`[bot] listening on ${PORT}`));

poll();
console.log("[bot] Black Atlas Store Bot v3 started.");
