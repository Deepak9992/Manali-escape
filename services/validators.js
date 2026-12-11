const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+]?[\d\s()-]{7,20}$/;

const str = (value) => String(value == null ? '' : value).trim();

const isEmail = (value) => value.length <= 254 && EMAIL_RE.test(value);

const isPhone = (value) => PHONE_RE.test(value);

const isDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

const today = () => {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};

const count = (value, min, max) => {
  const n = parseInt(value, 10);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
};

// Hidden field that only automated form fillers populate.
const isBot = (body) => str(body && body.website).length > 0;

module.exports = { str, isEmail, isPhone, isDate, today, count, isBot };
