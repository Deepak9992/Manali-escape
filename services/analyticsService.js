// Simple, cookie-free pageview counter. Counts page requests only — no IPs, no
// user agents, no identifiers — so it needs no consent banner and no third party.
const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '..', 'data', 'pageviews.json');

const localDate = () => {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};

let data = { total: 0, days: {}, pages: {} };
try {
  data = Object.assign(data, JSON.parse(fs.readFileSync(FILE, 'utf8')));
} catch (err) {
  // first run, or the file is unreadable — start from zero
}

let dirty = false;

const flush = () => {
  if (!dirty) return;
  dirty = false;
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFile(FILE, JSON.stringify(data), (err) => {
    if (err) console.warn('Could not save pageview counts:', err.message);
  });
};

setInterval(flush, 15000).unref();

const record = (req) => {
  const day = localDate();
  const page = req.path;

  data.total += 1;
  data.days[day] = (data.days[day] || 0) + 1;
  data.pages[page] = (data.pages[page] || 0) + 1;
  dirty = true;
};

const summary = () => {
  const days = Object.entries(data.days).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 30);
  const pages = Object.entries(data.pages).sort((a, b) => b[1] - a[1]).slice(0, 20);
  const today = days.length && days[0][0] === localDate() ? days[0][1] : 0;
  const last7 = days.slice(0, 7).reduce((sum, [, count]) => sum + count, 0);

  return { total: data.total, today, last7, days, pages };
};

module.exports = { record, summary };
