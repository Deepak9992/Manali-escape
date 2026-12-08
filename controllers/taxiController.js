const path = require('path');

const index = (req, res) => {
  res.sendFile(path.join(__dirname, '../views/taxi.html'));
};

const drivers = [
  { name: 'Manali Escape – Primary Contact', phone: '+919805549992', displayPhone: '+91 98055 49992', type: 'Business', note: 'Contact Manali Escape for taxi bookings and travel enquiries.' },
  { name: 'Manali Escape – Alternate Contact', phone: '+919459312329', displayPhone: '+91 94593 12329', type: 'Business', note: 'Alternate Manali Escape contact for taxi bookings and travel enquiries.' },
];

const getAll = (req, res) => res.json({ success: true, data: drivers });
const getByDestination = (req, res) => res.json({ success: true, data: drivers });

module.exports = { index, getByDestination, getAll };
