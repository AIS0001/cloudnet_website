/** The business runs on Bangkok time (UTC+7, no daylight saving). */
const BUSINESS = { open: 9, close: 18 };

const bangkokToday = (now = new Date()) => new Date(now.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
const bangkokDate = (date, time = '00:00') => new Date(`${date}T${time}:00+07:00`);

/** Returns a problem message, or null when the slot is a valid future viewing time. */
function checkSlot(date, time, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return 'Give the date as YYYY-MM-DD and the time as HH:MM.';
  const at = bangkokDate(date, time);
  // Rejects impossible dates such as 31 February, which Date would silently roll over.
  if (Number.isNaN(+at) || bangkokToday(at) !== date) return 'That date does not exist.';
  if (at <= now) return 'That time has already passed.';
  if (at - now > 180 * 86400_000) return 'Please choose a date within the next six months.';
  const hour = Number(time.slice(0, 2));
  if (hour < BUSINESS.open || hour > BUSINESS.close || (hour === BUSINESS.close && time.slice(3) !== '00')) return `Viewings are between ${BUSINESS.open}:00 and ${BUSINESS.close}:00 Bangkok time.`;
  return null;
}

module.exports = { BUSINESS, bangkokToday, bangkokDate, checkSlot };
