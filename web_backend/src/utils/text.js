/** Input cleaning shared by the services. Everything stored here can end up in the website's <head>. */
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;
const str = (v, max) => String(v ?? '').replace(CONTROL, '').trim().slice(0, max);
const oneLine = (v, max) => str(v, max).replace(/\s+/g, ' ');
const lines = (v, count, each) => str(v, count * each + count).split(/\r?\n/).map((l) => oneLine(l, each)).filter(Boolean).slice(0, count).join('\n');
const isEmail = (v) => /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/.test(v);

module.exports = { str, oneLine, lines, isEmail };
