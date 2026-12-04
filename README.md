# Black Atlas Store Bot — @blackatlasstore_bot

Telegram store / order bot for Black Atlas 71. No extra packages, Node 18+.

## Ki kore
- /start — welcome + menu
- /shop — Muse account create help (customer er nijer personal mail diye), Token, OctoHide VPN 3 month
- /order — order er format dekhay, customer er message admin ke forward kore
- /support — WhatsApp +8801619246175
- Price ekhane banano hoy nai — Afrah order er somoy nije janabe.

## Setup — phone diye
1. Telegram e @BotFather khulo, /mybots → @blackatlasstore_bot → API Token copy koro.
   Token kokhono chat e pathaio na.
2. GitHub e notun repo banao (jemon black-atlas-store-bot), ei folder er bot.js ar package.json upload koro.
3. Render (render.com) e New Web Service → oi repo select koro.
   - Build Command: `npm install`
   - Start Command: `node bot.js`
   - Environment: `TELEGRAM_TOKEN` = BotFather er token (sudhu Render e boshao)
   - Optional: `ADMIN_CHAT_ID` = tomar Telegram user id (order / message pete). @userinfobot e giye id ta paba.
4. Deploy hoye gele bot e /start likhe test koro.
   Render free te 15 min por ghumiye gele prothom reply 30-60 sec deri hote pare.

## Note
- Muse account: customer er nijer personal mail diye create kore dite help kora hoy. Karo account sell / crack kora hoy na.
- Token / VPN er price Afrah nije order er somoy janabe.
