const path = require('path');
const { notifyBooking } = require('../services/notificationService');
const { str, isEmail, isPhone, isDate, today, count, isBot } = require('../services/validators');

const bookings = []; // in-memory store (swap for a DB in production)

const DESTINATIONS = ['Manali', 'Shimla', 'Spiti Valley', 'Dharamshala', 'Kasol', 'Bir Billing'];

const index = (req, res) => {
  res.sendFile(path.join(__dirname, '../views/booking.html'));
};

// POST /api/book
const create = async (req, res) => {
  if (isBot(req.body)) {
    return res.json({ success: true, bookingId: 'HP' + Date.now(), message: 'Booking received.' });
  }

  const name        = str(req.body.name);
  const email       = str(req.body.email);
  const phone       = str(req.body.phone);
  const destination = str(req.body.destination);
  const startDate   = str(req.body.startDate);
  const endDate     = str(req.body.endDate);
  const travelers   = count(req.body.travelers, 1, 50);

  if (!name || !email || !destination || !startDate || !endDate || travelers === null) {
    return res.status(400).json({ success: false, message: 'All required fields must be filled.' });
  }

  if (name.length < 2 || name.length > 120) {
    return res.status(400).json({ success: false, message: 'Please enter your full name (2–120 characters).' });
  }

  if (!isEmail(email)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }

  if (phone && !isPhone(phone)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid phone number.' });
  }

  if (!DESTINATIONS.includes(destination)) {
    return res.status(400).json({ success: false, message: 'Please choose a destination from the list.' });
  }

  if (!isDate(startDate) || !isDate(endDate)) {
    return res.status(400).json({ success: false, message: 'Please enter valid travel dates.' });
  }

  if (startDate < today()) {
    return res.status(400).json({ success: false, message: 'Your start date cannot be in the past.' });
  }

  if (endDate < startDate) {
    return res.status(400).json({ success: false, message: 'Your return date must be on or after the start date.' });
  }

  const booking = {
    id:         'HP' + Date.now(),
    name, email, phone,
    destination, startDate, endDate,
    travelers,
    tripType:   str(req.body.tripType) || 'leisure',
    budget:     str(req.body.budget)   || 'moderate',
    createdAt:  new Date().toISOString()
  };

  bookings.push(booking);
  console.log('New booking created:', booking.id);
  console.log('─────────────────────────────────────────');
  console.log('📱 WhatsApp link to notify admin:');
  const waMsg = encodeURIComponent(
    '🏔 New Booking — Manali Escape\n' +
    'ID: ' + booking.id + '\n' +
    'Name: ' + booking.name + '\n' +
    'Destination: ' + booking.destination + '\n' +
    'Dates: ' + booking.startDate + ' → ' + booking.endDate + '\n' +
    'Travelers: ' + booking.travelers + '\n' +
    'Email: ' + booking.email
  );
  console.log('https://wa.me/919805549992?text=' + waMsg);
  console.log('─────────────────────────────────────────');

  // Fire notifications (non-blocking — don't fail the response if Twilio/email errors)
  notifyBooking(booking).catch(err => console.error('Notification dispatch error:', err));

  return res.json({
    success:   true,
    bookingId: booking.id,
    message:   `Booking confirmed! Your ID is ${booking.id}. A confirmation SMS and email have been sent.`
  });
};

module.exports = { index, create };
