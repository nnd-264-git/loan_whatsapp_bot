const { customers } = require('./mockData');

// In production: replace this with a real DB query (MySQL / PostgreSQL / Oracle)
function getCustomerByPhone(phone) {
  const normalized = phone.replace(/\s+/g, '');
  return customers[normalized] || null;
}

module.exports = { getCustomerByPhone };
