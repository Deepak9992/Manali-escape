require('dotenv').config();
const express = require('express');
const path = require('path');
const routes = require('./routes/index');
const { record: recordPageview } = require('./services/analyticsService');

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');

// Security headers
app.use((req, res, next) => {
  res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  next();
});

// Middleware
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'views')));

// Serve sitemap and robots with correct content-type (must be before catch-all routes)
app.get('/sitemap.xml', (req, res) => {
  res.setHeader('Content-Type', 'application/xml');
  res.sendFile(path.join(__dirname, 'public', 'sitemap.xml'));
});

app.get('/robots.txt', (req, res) => {
  res.setHeader('Content-Type', 'text/plain');
  res.sendFile(path.join(__dirname, 'public', 'robots.txt'));
});

app.get('/ads.txt', (req, res) => {
  res.setHeader('Content-Type', 'text/plain');
  res.sendFile(path.join(__dirname, 'public', 'ads.txt'));
});


app.get('/articles/rohtang-pass-2026', (req, res) => {
  res.sendFile(path.join(__dirname, 'views/articles/rohtang-pass-2026.html'));

});

// Count page views (pages only — no assets, no API calls, no bots, no errors)
app.use((req, res, next) => {
  const isPage = req.method === 'GET' &&
    !req.path.includes('.') &&
    !req.path.startsWith('/api/') &&
    !req.path.startsWith('/admin/') &&
    !/bot|crawl|spider/i.test(req.headers['user-agent'] || '');

  if (isPage) res.on('finish', () => { if (res.statusCode === 200) recordPageview(req); });
  next();
});

// Routes
app.use('/', routes);

// 404 handler
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'views', '404.html'));
});

app.listen(PORT, () => {
  console.log(`Manali Escape server running at http://localhost:${PORT}`);
});

module.exports = app;
