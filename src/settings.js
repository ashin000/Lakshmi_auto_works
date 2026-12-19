import defaults from './defaults.json' with { type: 'json' };

export { defaults };
export const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const daysTa = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'];
export const week = [1, 2, 3, 4, 5, 6, 0];
export const limits = { name: 60, intro: 280, street: 140, locality: 90, state: 60, greeting: 240 };
export const local = (s, key, ta) => ta && s[key + 'Ta'] || s[key];

export function number(input) {
  if (typeof input !== 'string') return null;
  const raw = input.replace(/[\s().-]/g, '');
  if (!raw) return input.trim() ? null : '';
  if (/^0?[1-9]\d{9}$/.test(raw)) return '91' + raw.slice(-10);
  if (/^\+?91[1-9]\d{9}$/.test(raw)) return raw.replace('+', '');
  if (/^\+(?!91)[1-9]\d{7,14}$/.test(raw)) return raw.slice(1);
  return null;
}

export function pretty(digits) {
  return /^91\d{10}$/.test(digits) ? '+91 ' + digits.slice(2, 7) + ' ' + digits.slice(7) : '+' + digits;
}

export function mapURL(value) {
  const url = new URL(value);
  const valid = ['maps.app.goo.gl', 'maps.google.com', 'maps.google.co.in'].includes(url.hostname)
    || (['google.com', 'www.google.com', 'google.co.in', 'www.google.co.in', 'goo.gl'].includes(url.hostname)
      && /^\/maps(?:\/|$)/.test(url.pathname));
  if (!valid || url.protocol !== 'https:' || url.username || url.password || url.port) throw Error('Invalid map link');
  return url.href;
}

// The API writes only these public fields. The admin and server use the same checks.
export function validate(data) {
  if (!data || typeof data !== 'object') throw Error('Missing workshop settings.');
  const out = {};
  for (const [key, max] of Object.entries(limits)) {
    for (const suffix of ['', 'Ta']) {
      const value = data[key + suffix];
      if (typeof value !== 'string' || (!suffix && !value.trim()) || value.trim().length > max) {
        throw Error('Check ' + key + (suffix ? ' (Tamil)' : '') + ' and use up to ' + max + ' characters.');
      }
      out[key + suffix] = value.trim();
    }
  }
  if (typeof data.pin !== 'string' || !/^[1-9]\d{5}$/.test(data.pin)) throw Error('Enter a six-digit PIN code.');
  out.pin = data.pin;
  for (const key of ['phone', 'whatsapp']) {
    const digits = number(data[key]);
    if (digits === null) throw Error('Check the ' + key + ' number. Use 10 Indian digits or include + and the country code.');
    out[key] = digits ? '+' + digits : '';
  }
  try {
    if (typeof data.maps !== 'string' || data.maps.length > 1200) throw Error();
    out.maps = data.maps.trim() ? mapURL(data.maps.trim()) : '';
  } catch { throw Error('Enter an HTTPS Google Maps link or leave it blank for automatic directions.'); }
  if (!Array.isArray(data.hours) || data.hours.length !== 7) throw Error('Set hours for all seven days.');
  out.hours = data.hours.map((row, index) => {
    const valid = time => typeof time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
    if (!row || !['open', 'closed', 'confirm'].includes(row.mode) || !valid(row.open) || !valid(row.close)
      || (row.mode === 'open' && row.open >= row.close)) {
      throw Error('Check ' + days[index] + ' hours. Closing time must follow opening time on the same day.');
    }
    return { mode: row.mode, open: row.open, close: row.close };
  });
  if (!Array.isArray(data.services) || !data.services.length ||
    data.services.some(id => !defaults.services.includes(id))) throw Error('Select at least one workshop service.');
  out.services = defaults.services.filter(id => data.services.includes(id));
  return out;
}

export function address(s, ta = false) {
  return ['street', 'locality', 'state'].map(k => local(s, k, ta)).join(', ') + ' ' + s.pin;
}
export function directions(s) {
  return s.maps || 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(s.name + ', ' + address(s));
}
export function whatsapp(s, message) {
  const digits = number(s.whatsapp);
  return digits ? 'https://wa.me/' + digits + '?text=' + encodeURIComponent(message) : '';
}
export function message(s, ta, details) {
  const start = (ta ? 'வணக்கம் ' : 'Hello ') + local(s, 'name', ta) + ',';
  if (!details) return start + '\n' + local(s, 'greeting', ta);
  const { vehicle, service, issue } = details;
  if (!vehicle.trim() || !issue.trim()) return '';
  return [
    start,
    (ta ? 'வாகனம் – ' : 'Vehicle – ') + vehicle.trim(),
    service && (ta ? 'சேவை – ' : 'Service – ') + service,
    (ta ? 'பிரச்சினை – ' : 'Issue – ') + issue.trim(),
    ta ? 'எப்போது வாகனத்தைக் கொண்டு வரலாம்? பரிசோதனைக் கட்டணம் எவ்வளவு?' :
      'When can I bring the vehicle in? Is there an inspection fee?'
  ].filter(Boolean).join('\n');
}

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
function formatTime(time, ta) {
  const hour = Number(time.slice(0, 2));
  const value = (hour % 12 || 12) + time.slice(2);
  if (!ta) return value + (hour < 12 ? ' am' : ' pm');
  return (hour < 12 ? 'காலை ' : hour < 16 ? 'மதியம் ' : hour < 19 ? 'மாலை ' : 'இரவு ') + value;
}
export function interval(row, ta) {
  if (row.mode === 'closed') return ta ? 'விடுமுறை' : 'Closed';
  if (row.mode === 'confirm') return ta ? 'நேரத்தை உறுதி செய்யவும்' : 'Check before visiting';
  return formatTime(row.open, ta) + ' – ' + formatTime(row.close, ta);
}
export function hours(s, now, ta) {
  if (!now) return { day: -1, label: ta ? 'வேலை நேரம்' : 'Workshop hours' };
  const parts = Object.fromEntries(clock.formatToParts(now).map(p => [p.type, p.value]));
  const day = days.findIndex(d => d.startsWith(parts.weekday));
  const row = s.hours[day];
  const time = parts.hour + ':' + parts.minute;
  let label;
  if (row.mode === 'confirm') label = (ta ? daysTa : days)[day] + ' · ' + interval(row, ta);
  else if (row.mode === 'closed' || time >= row.close) label = ta ? 'இன்று மூடப்பட்டுள்ளது' : 'Closed for today';
  else if (time < row.open) label = ta ? 'இன்று ' + formatTime(row.open, ta) + ' மணிக்குத் திறக்கும்' : 'Opens at ' + formatTime(row.open, ta) + ' today';
  else label = ta ? formatTime(row.close, ta) + ' மணி வரை திறந்திருக்கும்' : 'Open today until ' + formatTime(row.close, ta);
  return { day, label };
}

export function schema(s) {
  return {
    '@context': 'https://schema.org', '@type': 'AutoRepair', name: s.name,
    telephone: s.phone || s.whatsapp || undefined,
    address: { '@type': 'PostalAddress', streetAddress: s.street, addressLocality: s.locality,
      addressRegion: s.state, postalCode: s.pin, addressCountry: 'IN' },
    openingHoursSpecification: week.filter(d => s.hours[d].mode === 'open').map(d => ({
      '@type': 'OpeningHoursSpecification', dayOfWeek: days[d], opens: s.hours[d].open, closes: s.hours[d].close
    }))
  };
}
