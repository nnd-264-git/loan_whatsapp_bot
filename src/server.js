require('dotenv').config();
const express = require('express');
const { handleIncomingMessage } = require('./claude');
const { sendWhatsAppMessage } = require('./whatsapp');
const { getCustomerByPhone } = require('./database');

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

const PORT = process.env.PORT || 3000;

app.post('/webhook', async (req, res) => {
  const from = req.body.From;   // "whatsapp:+919876543210"
  const messageBody = req.body.Body;

  if (!from || !messageBody) {
    return res.status(400).send('Bad Request');
  }

  const phone = from.replace('whatsapp:', '');
  const time = new Date().toLocaleTimeString('en-IN');

  console.log(`\n[${time}] 📩 FROM: ${phone}`);
  console.log(`         MSG : "${messageBody}"`);

  try {
    const customer = getCustomerByPhone(phone);

    if (customer) {
      console.log(`         👤  Customer: ${customer.name} (${customer.loans.length} loans)`);
    } else {
      console.log(`         ⚠️  Customer NOT found in system`);
    }

    const reply = await handleIncomingMessage(phone, messageBody, customer);

    await sendWhatsAppMessage(from, reply);
    console.log(`[${time}] ✅ SENT: "${reply.substring(0, 80)}${reply.length > 80 ? '...' : ''}"`);
  } catch (err) {
    console.error(`[${time}] ❌ ERROR:`, err.message);
    try {
      await sendWhatsAppMessage(
        from,
        'Maafi karein, abhi kuch technical samasya aa rahi hai. Thodi der baad dobara try karein. 🙏'
      );
    } catch (_) {
      // ignore send error
    }
  }

  // Always respond 200 to Twilio immediately
  res.status(200).send('OK');
});

app.get('/', (req, res) => {
  res.send(`
    <h2>NBFC WhatsApp Bot is running! 🤖</h2>
    <p>Webhook endpoint: <code>POST /webhook</code></p>
    <p>Set this URL in Twilio Sandbox settings.</p>
  `);
});

app.listen(PORT, () => {
  console.log('\n╔══════════════════════════════════════════╗');
  console.log('║   NBFC WhatsApp Loan Bot — Sahayak 🤖    ║');
  console.log('╚══════════════════════════════════════════╝');
  console.log(`\n✅ Server running on port ${PORT}`);
  console.log(`📡 Webhook URL  : http://localhost:${PORT}/webhook`);
  console.log(`\n📋 Demo Numbers (send messages from these phones):`);
  console.log(`   +91 98765 43210  →  Ramesh Kumar  (Home + Personal Loan)`);
  console.log(`   +91 87654 32109  →  Priya Sharma  (Business Loan)`);
  console.log(`   +91 76543 21098  →  Suresh Patel  (Personal + Gold Loan)`);
  console.log(`\n⏳ Waiting for WhatsApp messages...\n`);
});
