import { useEffect, useRef, useState } from 'react';
import { services } from './content.js';
import { address, days, daysTa, interval, local, message, week, whatsapp } from './settings.js';
import { Call, Chat, Directions, external, Icon, useSite } from './shared.jsx';

function Copy({ id, children }) {
  const { t } = useSite();
  const [status, setStatus] = useState('');
  async function copy() {
    const field = document.getElementById(id);
    try {
      await navigator.clipboard.writeText(field.value || field.textContent);
      setStatus(t('Copied', 'நகலெடுக்கப்பட்டது'));
    } catch {
      if (field.select) field.select();
      else window.getSelection()?.selectAllChildren(field);
      setStatus(t('Text selected. Use Copy on your device.', 'தேர்ந்தெடுத்த உரையை நகலெடுக்கவும்.'));
    }
    setTimeout(() => setStatus(''), 3200);
  }
  return <button type="button" className="text-link" data-copy={id} onClick={copy}>
    <Icon name="copy"/><span aria-live="polite">{status || children}</span>
  </button>;
}

function Schedule() {
  const { s, ta, t, status } = useSite();
  const groups = [];
  for (const d of week) {
    const value = interval(s.hours[d], ta);
    if (groups.at(-1)?.value === value) groups.at(-1).indices.push(d);
    else groups.push({ indices: [d], value });
  }
  const names = ta ? daysTa : days;
  return <section id="hours">
    <h2><Icon name="clock"/>{t('Workshop hours', 'வேலை நேரம்')}</h2>
    <p className="hours-status" data-hours="">{status.label}</p>
    <dl className="schedule">
      {groups.map(({ indices, value }) => <div key={indices[0]} data-days={indices.join('')}
        className={indices.includes(status.day) ? 'current' : ''}>
        <dt>{names[indices[0]]}{indices.length > 1 && ' – ' + names[indices.at(-1)]}</dt>
        <dd>{value}</dd>
      </div>)}
    </dl>
    <p className="small">{t('Local time (IST). Please check holiday hours before travelling.',
      'இந்திய நேரம். விடுமுறை நாட்களில் வருவதற்கு முன் நேரத்தை உறுதி செய்யுங்கள்.')}</p>
  </section>;
}

function Enquiry() {
  const { s, t, ta } = useSite();
  const [selected, setSelected] = useState('');
  const [details, setDetails] = useState(null);
  const issue = useRef(null);
  const vehicle = useRef(null);
  useEffect(() => {
    setSelected(new URLSearchParams(location.search).get('service') || '');
  }, []);
  const id = s.services.includes(selected) ? selected : '';
  const body = details && message(s, ta, { ...details, service: id ? t(...services[id].name) : '' });
  const url = body && whatsapp(s, body);

  function prepare(e) {
    e.preventDefault();
    for (const field of [vehicle.current, issue.current]) {
      if (!field.value.trim()) {
        field.setCustomValidity(t('Enter a few details.', 'விவரங்களை நிரப்பவும்.'));
        field.reportValidity();
        return;
      }
    }
    setDetails({ vehicle: vehicle.current.value, issue: issue.current.value });
    requestAnimationFrame(() => document.querySelector('#draft a')?.focus());
  }
  function edit() {
    setDetails(null);
    requestAnimationFrame(() => vehicle.current?.focus());
  }
  return <section id="enquiry" className="enquiry">
    <p className="eyebrow">{t('Repair enquiry', 'சேவை விசாரணை')}</p>
    <h2>{t('WhatsApp enquiry', 'WhatsApp விசாரணை')}</h2>
    <p>{t('Tell us about your vehicle. You can check the message before sending it on WhatsApp.',
      'உங்கள் வாகன விவரங்களை எழுதுங்கள். WhatsApp-ல் அனுப்பும் முன் செய்தியைச் சரிபார்க்கலாம்.')}</p>
    <form id="message-form" onSubmit={prepare} hidden={!!details} onInput={e => e.target.setCustomValidity('')}>
      <label htmlFor="vehicle">{t('Vehicle make and model', 'வாகனத்தின் நிறுவனம் மற்றும் மாடல்')}</label>
      <input id="vehicle" ref={vehicle} maxLength="90" required placeholder={t('e.g. Maruti Suzuki Swift', 'எ.கா. மாருதி சுசூகி ஸ்விஃப்ட்')}/>
      <label htmlFor="service">{t('Service', 'சேவை')}</label>
      <select id="service" value={id} onChange={e => setSelected(e.target.value)}>
        <option value="">{t('Not sure yet', 'இன்னும் தெரியவில்லை')}</option>
        {s.services.map(key => <option key={key} value={key}>{t(...services[key].name)}</option>)}
      </select>
      <label htmlFor="issue">{t('What’s happening?', 'என்ன பிரச்சினை?')}</label>
      <textarea ref={issue} id="issue" rows="4" maxLength="600" required
        placeholder={t('e.g. The car clicks but won’t start in the morning.', 'எ.கா. காலையில் கார் ஸ்டார்ட் ஆகாமல் சத்தம் மட்டும் வருகிறது.')}/>
      <button className="button gold" type="submit"><span>{t('Review message', 'செய்தியைப் பார்க்க')}</span><Icon name="forward"/></button>
    </form>
    {details && <div id="draft">
      <label htmlFor="message">{t('Your message', 'உங்கள் செய்தி')}</label>
      <textarea id="message" rows="7" value={body} readOnly/>
      {!url && <p className="small" role="status">{t('The workshop number isn’t listed yet. Choose the workshop chat manually in WhatsApp.',
        'பணிமனை எண் இன்னும் சேர்க்கப்படவில்லை. WhatsApp-ல் பணிமனை எண்ணை நீங்களே தேர்ந்தெடுக்கவும்.')}</p>}
      <a className="button gold" href={url || 'https://wa.me/?text=' + encodeURIComponent(body)} {...external}>
        <Icon name="chat"/><span>{url ? t('Open WhatsApp', 'WhatsApp திறக்க') : t('Choose chat in WhatsApp', 'WhatsApp-ல் தேர்ந்தெடுக்க')}</span>
      </a>
      <div className="actions">
        <Copy id="message">{t('Copy message', 'செய்தியை நகலெடு')}</Copy>
        <button type="button" id="edit" className="text-link" onClick={edit}>{t('Edit details', 'திருத்து')}</button>
      </div>
    </div>}
  </section>;
}

export function Contact() {
  const { s, t, ta } = useSite();
  return <section className="contact-page paper">
    <div className="wrap">
      <p className="eyebrow">{local(s, 'locality', ta)}</p>
      <h1>{t('Contact & directions', 'தொடர்பு மற்றும் வழி')}</h1>
      <div className="contact-grid">
        <div className="contact-details">
          {(s.phone || s.whatsapp) && <section>
            <h2><Icon name="phone"/>{t('Contact the workshop', 'பணிமனையைத் தொடர்புகொள்ள')}</h2>
            <div className="actions">
              <Call/>{s.whatsapp && <Chat className="text-link"/>}
            </div>
          </section>}
          <section>
            <h2><Icon name="pin"/>{t('Visit the workshop', 'பணிமனை முகவரி')}</h2>
            <address id="address">{address(s, ta)}</address>
            <div className="actions"><Directions/><Copy id="address">{t('Copy address', 'முகவரியை நகலெடு')}</Copy></div>
          </section>
          <Schedule/>
        </div>
        <Enquiry/>
      </div>
    </div>
  </section>;
}
