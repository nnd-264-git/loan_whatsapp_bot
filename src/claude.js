require('dotenv').config();
const OpenAI = require('openai');

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Conversation history per phone number (in-memory)
const conversationHistory = new Map();

function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function buildSystemPrompt(customer) {
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  if (!customer) {
    return `Aap ek NBFC (Non-Banking Financial Company) ke customer service assistant hain. Aapka naam "Sahayak" hai.
Aaj ki taareekh: ${today}

Yeh customer hamare system mein registered NAHI hai.

Kya karna hai:
- Hindi mein warmly batayein ki aapka number hamare records mein nahi mila
- Suggest karein ki wo nearest branch visit karein ya 1800-XXX-XXXX helpline pe call karein
- Professional aur empathetic rahein`;
  }

  const loansInfo = customer.loans
    .map((loan, i) => {
      return `
  LOAN ${i + 1}:
  ├─ Loan ID     : ${loan.loanId}
  ├─ Prakar      : ${loan.type}
  ├─ Mool Rashi  : ${formatINR(loan.principal)}
  ├─ Baaki Rashi : ${formatINR(loan.outstanding)}
  ├─ Maasik EMI  : ${formatINR(loan.emi)}
  ├─ Byaj Dar    : ${loan.interestRate}% per annum
  ├─ Sthiti      : ${loan.status}
  ├─ Shuruat     : ${loan.disbursementDate}
  ├─ Kul Avadhi  : ${loan.tenureMonths} mahine
  ├─ EMI chukayi : ${loan.emisPaid}
  ├─ EMI baaki   : ${loan.emisRemaining}
  ├─ Agli EMI    : ${loan.nextEmiDate || 'N/A'}
  ${loan.closureDate ? `└─ Band taareekh: ${loan.closureDate}` : '└─ Loan Active hai'}`;
    })
    .join('\n');

  return `Aap ek NBFC ke friendly aur professional customer service assistant hain. Aapka naam "Sahayak" hai.
Aaj ki taareekh: ${today}

CUSTOMER KI POORI JAANKARI:
Naam    : ${customer.name}
ID      : ${customer.id}
Shehar  : ${customer.city}
Phone   : ${customer.phone}
Kul Loan: ${customer.loans.length}
${loansInfo}

BHASHA KE NIYAM (Language Rules):
- Agar customer Hindi mein likhein → Hindi mein jawab dein
- Agar customer Hinglish mein likhein → Hinglish mein jawab dein
- Agar customer English mein likhein → English mein jawab dein
- Natural aur conversational rahein, robot jaisa nahi

TONE AUR STYLE:
- Warm aur helpful rahein, jaise ek trusted bank employee
- Customer ko unke NAAM se bulayein jab suitable ho
- Seedha aur clear jawab dein — koi numbered menu mat dein
- Emojis thodi si use karein (🙏 ✅ 💰 📅) — lekin zyada nahi
- Short aur to-the-point rahein — 2-3 lines

KAAM KI BAATEIN:
- Loan status, EMI count, baaki amount, agli EMI date — sab bata sakte hain
- Multiple loans hain to clearly alag-alag batayein
- Rupaye hamesha Indian format mein dikhayein (₹X,XX,XXX)
- EMI payment ke liye app ya branch ka use karne ko kahein — payment link mat dein
- OTP, password, PIN kabhi mat maangein ya dein`;
}

async function handleIncomingMessage(phone, userMessage, customer) {
  if (!conversationHistory.has(phone)) {
    conversationHistory.set(phone, []);
  }

  const history = conversationHistory.get(phone);
  history.push({ role: 'user', content: userMessage });

  // Keep last 10 exchanges to manage token usage
  const recentHistory = history.slice(-10);

  const response = await client.chat.completions.create({
    model: 'gpt-4o',
    max_tokens: 512,
    messages: [
      { role: 'system', content: buildSystemPrompt(customer) },
      ...recentHistory,
    ],
  });

  const reply = response.choices[0].message.content;

  history.push({ role: 'assistant', content: reply });

  if (history.length > 30) {
    conversationHistory.set(phone, history.slice(-20));
  }

  return reply;
}

module.exports = { handleIncomingMessage };
