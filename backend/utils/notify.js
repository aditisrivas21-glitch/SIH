// Notification hook — Member 5 (SMS/notifications) should replace the body
// of this function with the real SMS/WhatsApp API call.
// Everywhere in the codebase that a booking's status changes, this function
// is called automatically — so Member 5 only needs to edit this ONE file.

async function notifyFarmer(phone, message) {
  // TODO(Member 5): plug in real SMS provider here (e.g. Twilio, Fast2SMS, MSG91)
  console.log(`[MOCK SMS] To: ${phone} | Message: ${message}`);
  return true;
}

module.exports = { notifyFarmer };
