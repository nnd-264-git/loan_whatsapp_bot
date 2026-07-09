# NBFC WhatsApp Loan Bot — Sahayak 🤖
## Demo Setup Guide (30 minutes)

---

## STEP 1 — Get Claude API Key (5 min)

1. Go to **https://console.anthropic.com**
2. Sign up / Log in
3. Click **"API Keys"** → **"Create Key"**
4. Copy the key (starts with `sk-ant-...`)

---

## STEP 2 — Get Twilio Account (5 min)

1. Go to **https://www.twilio.com** → Sign up free
2. Verify your phone number
3. From Twilio Console, copy:
   - **Account SID** (starts with `AC...`)
   - **Auth Token**
4. Go to **Messaging → Try it out → Send a WhatsApp message**
5. Follow instructions to activate the **WhatsApp Sandbox**
   - Twilio will show a number like `+1 415 523 8886`
   - It will say: *"Send 'join <word-word>' to this number"*
   - Send that message from the phone you want to demo on

---

## STEP 3 — Get Ngrok (2 min)

1. Go to **https://ngrok.com** → Sign up free
2. Download and install ngrok
3. Run: `ngrok authtoken YOUR_TOKEN` (one time only)

---

## STEP 4 — Setup Project

```bash
# In the project folder
cd whats

# Copy env file
copy .env.example .env

# Edit .env and fill in your keys
notepad .env

# Install dependencies
npm install
```

---

## STEP 5 — Run the Bot

**Terminal 1 — Start the bot:**
```bash
npm start
```

**Terminal 2 — Expose to internet:**
```bash
ngrok http 3000
```

Ngrok will show a URL like:
```
Forwarding  https://abc123.ngrok.io -> http://localhost:3000
```

Copy that URL: `https://abc123.ngrok.io`

---

## STEP 6 — Connect Twilio to Your Bot

1. Go to Twilio Console → **Messaging → Try it out → WhatsApp**
2. In **"When a message comes in"** field, paste:
   ```
   https://abc123.ngrok.io/webhook
   ```
3. Set method to **HTTP POST**
4. Click **Save**

---

## STEP 7 — Test on Real WhatsApp!

Send a WhatsApp message from your phone (the one you joined sandbox from) to **+1 415 523 8886**

Try these messages:
- `Mera loan status kya hai?`
- `Kitni EMI baaki hai?`
- `Mera home loan ka outstanding kitna hai?`
- `How much do I owe?`
- `Next EMI kab hai?`

---

## Demo Customer Numbers

The mock database has 3 sample customers.
To demo with a specific customer, add their phone number to the mock data in `src/mockData.js`.

| Name | Phone | Loans |
|------|-------|-------|
| Ramesh Kumar | +91 98765 43210 | Home Loan + Personal Loan |
| Priya Sharma | +91 87654 32109 | Business Loan |
| Suresh Patel | +91 76543 21098 | Personal Loan + Gold Loan (closed) |

**To add your own number for demo:**
Open `src/mockData.js` and add your phone number as a new customer key.

---

## Project Structure

```
whats/
├── src/
│   ├── server.js      ← Express webhook (entry point)
│   ├── claude.js      ← Claude AI with Hindi/Hinglish prompts
│   ├── whatsapp.js    ← Twilio message sender
│   ├── database.js    ← Customer lookup
│   └── mockData.js    ← Sample loan data (replace with real DB)
├── .env               ← Your API keys (never commit this)
├── .env.example       ← Template
└── package.json
```

---

## Sample Conversation

```
Customer: mera loan status kya hai?

Bot: Namaskar Ramesh ji! 🙏

Aapke 2 active loan hain:

1. 🏠 Home Loan (HL-2023-001)
   • Baaki rashi: ₹21,80,000
   • EMI baaki: 213
   • Agli EMI: 15 May 2026 — ₹18,500

2. 💳 Personal Loan (PL-2024-001)
   • Baaki rashi: ₹1,24,000
   • EMI baaki: 14
   • Agli EMI: 01 May 2026 — ₹9,800

Koi aur jaankari chahiye? 😊
```
