const path = require('path');
const { sendContactEmail } = require('../services/notificationService');
const { isBot } = require('../services/validators');

const index = (req, res) => {
  res.sendFile(path.join(__dirname, '../views/contact.html'));
};

// POST /contact
const submit = async (req, res) => {
  if (isBot(req.body)) {
    return res.json({ success: true, message: 'Thank you! Your enquiry has been sent successfully.' });
  }

  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim();
  const interest = String(req.body.interest || 'General Enquiry').trim();
  const message = String(req.body.message || '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      message: 'Please fill in your name, email address and message.'
    });
  }

  if (name.length > 120 || email.length > 254 ||
      interest.length > 150 || message.length > 10000) {
    return res.status(400).json({
      success: false,
      message: 'One or more fields are too long.'
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a valid email address.'
    });
  }

  try {
    const mailResult = await sendContactEmail({
      name,
      email,
      interest,
      message
    });

    console.log('Contact enquiry email sent:', mailResult.messageId);

    // WhatsApp notification is optional and must not block email delivery.
    try {
      const sid = process.env.TWILIO_ACCOUNT_SID;
      const token = process.env.TWILIO_AUTH_TOKEN;

      if (sid && sid.startsWith('AC') && token &&
          process.env.TWILIO_PHONE_NUMBER && process.env.ADMIN_PHONE) {
        const twilio = require('twilio');
        const client = twilio(sid, token);

        const whatsappMessage =
          `📩 *New Contact Message — Manali Escape*\n\n` +
          `👤 *Name:* ${name}\n` +
          `📧 *Email:* ${email}\n` +
          `🎯 *Interest:* ${interest}\n\n` +
          `💬 *Message:*\n${message}`;

        client.messages.create({
          body: whatsappMessage,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: process.env.ADMIN_PHONE
        }).catch(err => console.warn('Contact WhatsApp notification failed:', err.message));
      }
    } catch (err) {
      console.warn('Contact WhatsApp notification error:', err.message);
    }

    return res.json({
      success: true,
      message: `Thank you, ${name}! Your enquiry has been sent successfully.`
    });

  } catch (err) {
    console.error('Contact email sending failed:', err.message);

    return res.status(502).json({
      success: false,
      message: 'We could not send your enquiry right now. Please try again or contact us by phone.'
    });
  }
};

module.exports = { index, submit };
