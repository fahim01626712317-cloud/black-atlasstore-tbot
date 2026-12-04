// Black Atlas Store Bot v4 — TUNVN style
// @blackatlasstore_bot — Node, no extra packages
// Render Environment: TELEGRAM_TOKEN, ADMIN_CHAT_ID, CHANNEL_USERNAME (optional, example: @blackatlas71)
//   CHANNEL_USERNAME set thakle /start e channel join + Verify korte hobe — fake refer bondho korte.
//   Na set thakle join check skip hobe.
// Deposit: bKash 01780207789 — bKash button -> amount choose -> tk pathao -> TrxID -> admin Approve/Reject.
// Buy: product select -> email dite hobe -> order confirm, email soho admin er kache jabe.
// Referral: refer korlei (join korlei) referrer ৳4.5 bonus pabe — order/deposit lagbe na.
//   Prottek user er link alada: https://t.me/blackatlasstore_bot?start=ref<user_id>
// Stock unlimited. Muse er real logo Telegram button e deya jay na — button e emoji use hoy;
//   Muse product er detail e logo hisebe 🤖 deya ache, bot er DP te real Muse logo bosale seta dekhabe.

const https = require("https");
const fs = require("fs");
const http = require("http");

const TOKEN = process.env.TELEGRAM_TOKEN || "";
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID || "";
const CHANNEL = (process.env.CHANNEL_USERNAME || "").replace(/^@/, "");
const API = `https://api.telegram.org/bot${TOKEN}`;
const PORT = process.env.PORT || 3000;
const DATA_FILE = __dirname + "/data.json";
const BKASH = "01780207789";

if (!TOKEN) console.log("[bot] TELEGRAM_TOKEN set kora hoy nai — Render Environment e boshao.");

let data = { users: {} };
try { data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); } catch (e) {}
function save() { try { fs.writeFileSync(DATA_FILE, JSON.stringify(data)); } catch (e) {} }
function user(id) {
  if (!data.users[id]) data.users[id] = { balance: 0, history: [], referrals: 0, lang: null, step: null, pendingAmount: 0, pendingProduct: null, referredBy: null, referralBonusGiven: false, verified: false };
  return data.users[id];
}

const PRODUCTS = [
  { id: "muse", en: "Muse Ai — Account", bn: "Muse Ai — Account", icon: "🤖", price: 30 },
  { id: "token", en: "Token — 1B", bn: "Token — 1B", icon: "🪙", price: 10 },
  { id: "vpn", en: "OctoHide VPN — 3 Month", bn: "OctoHide VPN — 3 Month", icon: "🛡️", price: 70 },
];
const AMOUNTS = [30, 50, 100, 200, 500, 1000];

const T = {
  en: {
    welcome: "Welcome to <b>Black Atlas Store</b>! 👋\n\nChoose your language first:",
    joinFirst: "Please join our channel first, then tap Verify ✅\n\nChannel: @{ch}",
    joinOk: "✅ Verified! Welcome.",
    menu: "Black Atlas Store — choose an option:",
    shop: "🛍 <b>Shop</b> — Choose a product to buy:",
    balance: "💰 Your Balance: <b>৳{b}</b>",
    depositMethod: "💳 <b>Deposit</b>\n\nChoose payment method:",
    depositBkash: "💗 <b>bKash</b>\n\nNumber: <code>{bk}</code>\n\nFirst choose how much you will deposit:",
    depositAskTrx: "✅ Amount: ৳{a}\n\nSend money to bKash {bk} first, then send your TrxID here.\nExample: <code>DNK297HE</code>",
    depositReceived: "✅ Deposit request received — ৳{a}, TrxID: {t}\nAfrah will approve it, then your balance will be added.",
    depositTrxWrong: "Please send your TrxID, example: DNK297HE",
    askEmail: "📧 <b>{name}</b> — ৳{p}\n\nPlease send your email for delivery.\nExample: <code>you@gmail.com</code>",
    emailWrong: "Please send a valid email, example: you@gmail.com",
    orderOk: "✅ <b>Order placed!</b>\n\n{name} — ৳{p}\nEmail: {email}\nRemaining balance: ৳{b}\n\nAfrah will deliver it, inshaAllah.",
    history: "📜 <b>History</b>\n{h}",
    noHistory: "No history yet.",
    referral: "🎁 <b>Referral</b>\n\nYour invite link:\nhttps://t.me/blackatlasstore_bot?start=ref{id}\n\nSuccessful invites: {r}\nWhen a friend joins with your link, you get ৳4.5 bonus instantly.",
    support: "💬 Support: write your message here. WhatsApp: +8801619246175",
    insufficient: "❌ Low balance! {name} costs ৳{p}, your balance is ৳{b}.\n\nDeposit first, then tap Buy Now.",
    language: "🌐 <b>Language</b>\nChoose your language:",
    langSet: "Language set to English. ✅",
    back: "⬅ Back",
    verify: "✅ Verify",
    joinChannel: "📢 Join Channel",
    customAmount: "✏️ Custom amount",
  },
  bn: {
    welcome: "<b>Black Atlas Store</b> e welcome! 👋\n\nAge tomar language select koro:",
    joinFirst: "Age amader channel e join koro, tarpor Verify chap dao ✅\n\nChannel: @{ch}",
    joinOk: "✅ Verify hoyeche! Welcome.",
    menu: "Black Atlas Store — option select koro:",
    shop: "🛍 <b>Shop</b> — kinte product select koro:",
    balance: "💰 Tomar Balance: <b>৳{b}</b>",
    depositMethod: "💳 <b>Deposit</b>\n\nPayment method select koro:",
    depositBkash: "💗 <b>bKash</b>\n\nNumber: <code>{bk}</code>\n\nAge koto deposit korba, oita choose koro:",
    depositAskTrx: "✅ Amount: ৳{a}\n\nAge bKash {bk} e taka pathao, tarpor TrxID ta ekhane dao.\nExample: <code>DNK297HE</code>",
    depositReceived: "✅ Deposit request peyechi — ৳{a}, TrxID: {t}\nAfrah approve korle balance add hoye jabe.",
    depositTrxWrong: "Tomar TrxID ta dao, example: DNK297HE",
    askEmail: "📧 <b>{name}</b> — ৳{p}\n\nDelivery er jonno tomar email ta dao.\nExample: <code>you@gmail.com</code>",
    emailWrong: "Sothik email dao, example: you@gmail.com",
    orderOk: "✅ <b>Order hoye geche!</b>\n\n{name} — ৳{p}\nEmail: {email}\nBalance baki: ৳{b}\n\nAfrah delivery dibe, inshaAllah.",
    history: "📜 <b>History</b>\n{h}",
    noHistory: "Kono history nai.",
    referral: "🎁 <b>Referral</b>\n\nTomar invite link:\nhttps://t.me/blackatlasstore_bot?start=ref{id}\n\nSuccessful invites: {r}\nBondhu tomar link diye join korlei tumi ৳4.5 bonus paba.",
    support: "💬 Support: ekhanei message likho. WhatsApp: +8801619246175",
    insufficient: "❌ Balance kom! {name} er dam ৳{p}, tomar balance ৳{b}.\n\nAge Deposit koro, tarpor Buy Now chap dao.",
    language: "🌐 <b>Language</b>\nTomar language select koro:",
    langSet: "Language Bangla set hoyeche. ✅",
    back: "⬅ Back",
    verify: "✅ Verify",
    joinChannel: "📢 Join Channel",
    customAmount: "✏️ Nijer amount likho",
  },
};
function t(u, key, vars) {
  let s = (T[u.lang || "en"] || T.en)[key] || key;
  if (vars) for (const k in vars) s = s.replaceAll("{" + k + "}", vars[k]);
  return s;
}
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
async function tgJson(method, body) { try { return JSON.parse(await tg(method, body)); } catch (e) { return {}; } }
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
  return inline([[{ text: "🇬🇧 English", callback_data: "lang_en" }, { text: "🇧🇩 বাংলা", callback_data: "lang_bn" }]]);
}
function shopKeyboard(u) {
  return inline(PRODUCTS.map((p) => [
    { text: `${p.icon} ${p.en} — ৳${p.price} (in stock ∞)`, callback_data: "buy_" + p.id },
  ]).concat([[{ text: t(u, "back"), callback_data: "menu" }]]));
}
function depositMethodKeyboard(u) {
  return inline([
    [{ text: "💗 bKash", callback_data: "dep_bkash" }],
    [{ text: t(u, "back"), callback_data: "menu" }],
  ]);
}
function amountKeyboard(u) {
  const rows = [];
  for (let i = 0; i < AMOUNTS.length; i += 2) {
    rows.push([
      { text: `৳${AMOUNTS[i]}`, callback_data: `depamt_${AMOUNTS[i]}` },
      ...(AMOUNTS[i + 1] ? [{ text: `৳${AMOUNTS[i + 1]}`, callback_data: `depamt_${AMOUNTS[i + 1]}` }] : []),
    ]);
  }
  rows.push([{ text: t(u, "customAmount"), callback_data: "depamt_custom" }]);
  rows.push([{ text: t(u, "back"), callback_data: "menu" }]);
  return inline(rows);
}
function joinKeyboard(u) {
  const rows = [];
  if (CHANNEL) rows.push([{ text: t(u, "joinChannel"), url: `https://t.me/${CHANNEL}` }]);
  rows.push([{ text: t(u, "verify"), callback_data: "verify_join" }]);
  return inline(rows);
}
function notifyAdmin(text, keyboard) {
  if (ADMIN_CHAT_ID) {
    const body = { chat_id: ADMIN_CHAT_ID, text };
    if (keyboard) body.reply_markup = keyboard;
    tg("/sendMessage", body);
  }
}
async function isChannelMember(chatId) {
  if (!CHANNEL) return true;
  const r = await tgJson("/getChatMember", { chat_id: "@" + CHANNEL, user_id: Number(chatId) });
  return r.ok && ["member", "administrator", "creator"].includes(r.result?.status);
}

async function handleMessage(msg) {
  if (!msg || !msg.text) return;
  const chatId = String(msg.chat.id);
  const text = msg.text.trim();
  const u = user(chatId);
  const name = msg.from?.first_name || "friend";
  console.log("[bot]", msg.from?.username || chatId, ":", text);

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

  if (text.startsWith("/start")) {
    const ref = text.split(/\s+/)[1] || "";
    if (ref.startsWith("ref") && ref.slice(3) !== chatId && !u.referredBy) {
      u.referredBy = ref.slice(3); save();
      // Refer bonus ৳4.5 — refer korlei, join korlei
      const ru = user(u.referredBy); ru.referrals = (ru.referrals || 0) + 1; ru.balance += 4.5;
      ru.history.push("Referral bonus +৳4.5"); save();
      await send(u.referredBy, "🎁 Referral bonus! A friend joined with your link — ৳4.5 added to your balance.", mainMenu(ru));
      notifyAdmin(`🎁 New referral — user ${chatId} joined via ${u.referredBy} (bonus ৳4.5 given)`);
    }
    if (!u.lang) { await send(chatId, T.en.welcome, langKeyboard()); return; }
    if (CHANNEL && !u.verified) {
      await send(chatId, t(u, "joinFirst", { ch: CHANNEL }), joinKeyboard(u));
      return;
    }
    await send(chatId, t(u, "menu"), mainMenu(u));
    return;
  }

  if (!u.lang) { await send(chatId, T.en.welcome, langKeyboard()); return; }

  // Email step after product select
  if (u.step && u.step.startsWith("email_")) {
    const pid = u.step.slice(6);
    const p = PRODUCTS.find((x) => x.id === pid);
    if (!p) { u.step = null; save(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) { await send(chatId, t(u, "emailWrong")); return; }
    if (u.balance < p.price) { u.step = null; save(); await send(chatId, t(u, "insufficient", { name: p.en, p: p.price, b: u.balance }), mainMenu(u)); return; }
    u.balance -= p.price; u.step = null;
    u.history.push(`Bought ${p.en} — ৳${p.price} — ${text}`); save();
    await send(chatId, t(u, "orderOk", { name: p.en, p: p.price, email: text, b: u.balance }), mainMenu(u));
    notifyAdmin(`🛒 NEW ORDER — ${name} (@${msg.from?.username || "—"}, ${chatId}):\n${p.icon} ${p.en} — ৳${p.price}\nEmail: ${text}\nBalance left: ৳${u.balance}`);
    return;
  }

  // Deposit steps
  if (u.step === "amount_custom") {
    const amt = Number(text.replace(/[^\d]/g, ""));
    if (!amt || amt <= 0) { await send(chatId, t(u, "depositAskTrx", { a: "—", bk: BKASH })); return; }
    u.pendingAmount = amt; u.step = "trxid"; save();
    await send(chatId, t(u, "depositAskTrx", { a: amt, bk: BKASH }));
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
  if (text === "/deposit") { await send(chatId, t(u, "depositMethod"), depositMethodKeyboard(u)); return; }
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
    if (CHANNEL && !u.verified) {
      await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: t(u, "langSet") + "\n\n" + t(u, "joinFirst", { ch: CHANNEL }), reply_markup: joinKeyboard(u) });
    } else {
      await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: t(u, "langSet") + "\n\n" + t(u, "menu"), reply_markup: mainMenu(u) });
    }
    return;
  }
  if (d === "verify_join") {
    if (await isChannelMember(chatId)) {
      u.verified = true; save();
      await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: t(u, "joinOk") + "\n\n" + t(u, "menu"), reply_markup: mainMenu(u) });
    } else {
      await tg("/answerCallbackQuery", { callback_query_id: cb.id, text: "Join the channel first!", show_alert: true });
    }
    return;
  }
  if (d.startsWith("approve_") || d.startsWith("reject_")) {
    if (String(cb.from.id) !== ADMIN_CHAT_ID) return;
    const parts = d.split("_");
    const target = parts[1], amt = Number(parts[2] || 0);
    const tu = user(target);
    if (d.startsWith("approve_")) {
      tu.balance += amt; tu.history.push(`Deposit +৳${amt} (approved)`); save();
      await send(target, `✅ Deposit approved! ৳${amt} added. Balance: ৳${tu.balance}`, mainMenu(tu));
      await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: `✅ Approved ৳${amt} for ${target}.` });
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
  if (d === "deposit") { await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: t(u, "depositMethod"), reply_markup: depositMethodKeyboard(u) }); return; }
  if (d === "dep_bkash") { await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: t(u, "depositBkash", { bk: BKASH }), reply_markup: amountKeyboard(u) }); return; }
  if (d.startsWith("depamt_")) {
    if (d === "depamt_custom") {
      u.step = "amount_custom"; save();
      await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: t(u, "depositBkash", { bk: BKASH }) + "\n\nSend amount in numbers, example: 100" });
      return;
    }
    const amt = Number(d.slice(7));
    u.pendingAmount = amt; u.step = "trxid"; save();
    await tg("/editMessageText", { chat_id: chatId, message_id: msgId, text: t(u, "depositAskTrx", { a: amt, bk: BKASH }) });
    return;
  }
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
    // Email age neya hobe, tarpor order confirm hobe
    u.pendingProduct = p.id; u.step = "email_" + p.id; save();
    await send(chatId, t(u, "askEmail", { name: p.en, p: p.price }));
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
console.log("[bot] Black Atlas Store Bot v4 started.");
