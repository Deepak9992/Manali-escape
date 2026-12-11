const express = require('express');
const path    = require('path');
const router  = express.Router();
const rateLimit = require('../middleware/rateLimit');

const homeController         = require('../controllers/homeController');
const destinationsController = require('../controllers/destinationsController');
const adventureController    = require('../controllers/adventureController');
const heritageController     = require('../controllers/heritageController');
const festivalsController    = require('../controllers/festivalsController');
const contactController      = require('../controllers/contactController');
const bookingController      = require('../controllers/bookingController');
const costController         = require('../controllers/costController');
const chatController         = require('../controllers/chatController');
const hotelController        = require('../controllers/hotelController');
const packagesController     = require('../controllers/packagesController');
const galleryController      = require('../controllers/galleryController');

const staticPage = (file) => (req, res) => res.sendFile(path.join(__dirname, '../views', file));
const notFound  = (res) => res.status(404).sendFile(path.join(__dirname, '../views/404.html'));

const limitForm = rateLimit(6);
const limitChat = rateLimit(40);

// Pages
router.get('/',               homeController.index);
router.get('/destinations',   destinationsController.index);
router.get('/adventure',      adventureController.index);
router.get('/heritage',       heritageController.index);
router.get('/festivals',      festivalsController.index);
router.get('/contact',        contactController.index);
router.get('/booking',        bookingController.index);
router.get('/hotels',         hotelController.index);
router.get('/packages',       packagesController.index);
router.get('/gallery',        galleryController.index);
router.get('/about',          staticPage('about.html'));
router.get('/privacy-policy', staticPage('privacy-policy.html'));
router.get('/terms',          staticPage('terms.html'));

// Data APIs
router.get('/api/destinations',   destinationsController.getAll);
router.get('/api/adventure',      adventureController.getAll);
router.get('/api/festivals',      festivalsController.getAll);
router.get('/api/hotels',         hotelController.getAll);
router.post('/api/hotels/book',   limitForm, hotelController.book);
router.get('/api/packages',       packagesController.getAll);
router.post('/api/packages/book', limitForm, packagesController.book);

// Booking API
router.post('/api/book', limitForm, bookingController.create);

// Cost estimate API
router.post('/api/cost-estimate', rateLimit(30), costController.estimate);

// Contact form
router.post('/contact', limitForm, contactController.submit);

// AI Chat
router.post('/api/chat', limitChat, chatController.chat);

// ── Visitor stats (private — needs STATS_TOKEN in .env) ───────────────────────
const { summary } = require('../services/analyticsService');

const statsGuard = (req, res) => {
  const token = process.env.STATS_TOKEN;
  if (!token || req.query.token !== token) return notFound(res);
  return true;
};

router.get('/admin/stats', (req, res) => {
  if (statsGuard(req, res)) res.sendFile(path.join(__dirname, '../views/admin-stats.html'));
});

router.get('/api/stats', (req, res) => {
  if (statsGuard(req, res)) res.json({ success: true, data: summary() });
});

// ── Blog API (auto-reads from blogService) ─────────────────────────────────
const { getLatestBlogs } = require('../services/blogService');

router.get('/api/blogs', (req, res) => {
  const limit = parseInt(req.query.limit) || 0;
  const blogs = getLatestBlogs(limit);
  res.json({ success: true, count: blogs.length, data: blogs });
});

// ── Blog (dynamic) ─────────────────────────────────────────────────────────────
router.get('/blog', (req, res) => {
  res.sendFile(path.join(__dirname, '../views/blogs/index.html'));
});

router.get('/blog/:slug', (req, res) => {
  const slug = req.params.slug.replace(/[^a-zA-Z0-9-_]/g, '');
  const filePath = path.join(__dirname, '../views/blogs', `${slug}.html`);
  res.sendFile(filePath, (err) => {
    if (err) notFound(res);
  });
});

module.exports = router;
