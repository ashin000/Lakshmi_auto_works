import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { workshopRequest } from './api.js';
import { days, defaults, directions, limits, message, validate, week, whatsapp } from './settings.js';
import { services } from './content.js';
import { Icon, Logo, external } from './shared.jsx';

function Field({ label, value, set, multi, ...props }) {
  const Control = multi ? 'textarea' : 'input';
  return <label>{label}<Control {...props} value={value} onChange={event => set(event.target.value)}/></label>;
}

const sections = ['Contact', 'Workshop', 'Hours', 'Services'];
const textLabels = { name: 'Workshop name', intro: 'Homepage introduction', street: 'Street and landmark',
  locality: 'Town and district', state: 'State', greeting: 'Quick enquiry message' };

function Translated({ field, data, change }) {
  return <div className="fields">
    {['', 'Ta'].map(suffix => <Field key={suffix} label={textLabels[field] + (suffix ? ' · தமிழ்' : '')}
      value={data[field + suffix]} required={!suffix} maxLength={limits[field]} lang={suffix ? 'ta' : 'en'}
      multi={['intro', 'greeting'].includes(field)} rows={3} set={v => change(field + suffix, v)}/>)}
  </div>;
}

function Schedule({ rows, change }) {
  function edit(index, key, value) {
    change('hours', rows.map((row, i) => i === index ? { ...row, [key]: value } : row));
  }
  return <div className="week">
    {week.map(i => {
      const row = rows[i];
      return <div className="day" key={i}>
        <strong>{days[i]}</strong>
        <select aria-label={days[i] + ' status'} value={row.mode} onChange={e => edit(i, 'mode', e.target.value)}>
          <option value="open">Open</option><option value="closed">Closed</option>
          <option value="confirm">Confirm first</option>
        </select>
        {row.mode === 'open' && <>
          <input aria-label={days[i] + ' opening time'} type="time" required value={row.open} onChange={e => edit(i, 'open', e.target.value)}/>
          <input aria-label={days[i] + ' closing time'} type="time" required value={row.close} onChange={e => edit(i, 'close', e.target.value)}/>
        </>}
      </div>;
    })}
  </div>;
}

function Editor({ snapshot, save, busy, error, clear, signOut, offline }) {
  const [data, setData] = useState(snapshot.settings);
  const [notice, setNotice] = useState('');
  const dirty = data !== snapshot.settings;
  useEffect(() => {
    if (!dirty) return;
    const warn = e => { e.preventDefault(); e.returnValue = true; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  function change(key, value) {
    setData(old => ({ ...old, [key]: value }));
    setNotice('');
    clear();
  }
  function reset() { setData(snapshot.settings); clear(); setNotice(''); }
  async function publish(e) {
    e.preventDefault();
    setNotice('');
    const result = await save(data);
    if (result) {
      setData(result.settings);
      setNotice(offline ? 'File ready. Replace src/defaults.json in GitHub and redeploy to publish.'
        : 'Changes published. Refresh the website to see them.');
    }
  }
  const pair = field => <Translated field={field} key={field} data={data} change={change}/>;
  const chat = whatsapp(data, message(data, false));
  let map;
  try { map = directions(validate({ ...defaults, ...Object.fromEntries(['name','street','locality','state','pin','maps'].map(k => [k, data[k]])) })); } catch {}
  return <main className="manage wrap">
    <div className="admin-heading">
      <div>
        <p className="eyebrow">{offline ? 'Offline editor' : 'Workshop admin'}</p>
        <h1>Website settings</h1>
      </div>
      <button className="text-link" onClick={() => { if (!dirty || confirm('Discard unsaved changes?')) signOut(); }}>
        {offline ? 'Close editor' : 'Sign out'}
      </button>
    </div>
    {offline && <p className="offline">Export only. This editor can prepare website settings but cannot publish them to the server.</p>}
    <div className="admin-grid">
      <aside>
        <nav aria-label="Settings sections">
          {sections.map((name, i) => <a key={name} href={'#' + name.toLowerCase()}><span>0{i + 1}</span>{name}</a>)}
        </nav>
        <p>Only public workshop information belongs here. Customer messages stay on their devices until they open WhatsApp.</p>
      </aside>
      <form onSubmit={publish} id="settings">
        <fieldset disabled={busy}>
          <section id="contact">
            <h2>Contact</h2>
            <p>Use 10 Indian digits or a number with its country code. Leave the call number blank to use WhatsApp for calls too.</p>
            <div className="fields">
              <Field label="WhatsApp number" type="tel" id="whatsapp" placeholder="+91" maxLength={28} value={data.whatsapp} set={v => change('whatsapp', v)}/>
              <Field label="Call number" type="tel" id="phone" placeholder="Same as WhatsApp" maxLength={28} value={data.phone} set={v => change('phone', v)}/>
            </div>
            {!chat && <p className="warning">{data.whatsapp ? 'Enter a valid WhatsApp number.' : 'Add a number to send visitors directly to the workshop chat.'}</p>}
            {pair('greeting')}
            {chat && <a className="text-link" href={chat} {...external}><Icon name="chat"/><span>Test WhatsApp link</span></a>}
          </section>
          <section id="workshop">
            <h2>Workshop</h2>
            <p>Clear an optional Tamil field to use its English text in both languages.</p>
            {['name', 'intro', 'street', 'locality', 'state'].map(pair)}
            <div className="fields">
              <Field label="PIN code" value={data.pin} required pattern="[1-9][0-9]{5}" inputMode="numeric" maxLength={6} set={v => change('pin', v)}/>
              <Field label="Google Maps link (optional)" value={data.maps} placeholder="Auto from address" type="url" maxLength={1200} set={v => change('maps', v)}/>
            </div>
            {map && <a className="text-link" href={map} {...external}><Icon name="directions"/><span>Check directions</span></a>}
          </section>
          <section id="hours">
            <h2>Opening hours</h2>
            <p>Set opening and closing times in Indian Standard Time. Choose “Confirm first” for uncertain days.</p>
            <Schedule rows={data.hours} change={change}/>
          </section>
          <section id="services">
            <h2>Services</h2>
            <p>Choose what appears on the site and enquiry form. The first four selected services appear on the homepage.</p>
            <div className="fields service-options">
              {defaults.services.map(id => <label key={id}>
                <input type="checkbox" checked={data.services.includes(id)} onChange={event => change('services',
                  event.target.checked ? [...data.services, id] : data.services.filter(item => item !== id))}/>
                {services[id].name[0]}
              </label>)}
            </div>
          </section>
        </fieldset>
        <div className="save-bar">
          <div role="status" className={error ? 'error' : ''}>{error || notice || (dirty ? 'Unsaved changes' : offline ? 'Export mode' : 'Up to date')}</div>
          <button className="text-link" type="button" disabled={busy || !dirty} onClick={reset}>Discard</button>
          <button className="button gold" type="submit" disabled={busy || (!dirty && !offline)}>
            {busy ? 'Saving…' : offline ? 'Export settings' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  </main>;
}

function Admin() {
  const [available, setAvailable] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const password = useRef('');
  const initial = useRef({ settings: defaults, revision: 0 });
  useEffect(() => {
    workshopRequest().then(result => { initial.current = result; setAvailable(result.configured); })
      .catch(() => setAvailable(false));
  }, []);
  async function login(event) {
    event.preventDefault();
    const field = event.currentTarget.elements.password;
    const value = field.value;
    setBusy(true);
    setError('');
    try {
      const result = await workshopRequest({ password: value });
      password.current = value;
      field.value = '';
      setSnapshot(result);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function save(values) {
    setBusy(true);
    setError('');
    try {
      const settings = validate(values);
      if (!available) {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([JSON.stringify(settings, null, 2) + '\n'], { type: 'application/json' }));
        link.download = 'defaults.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 10000);
        return { settings: values };
      }
      const result = await workshopRequest({ password: password.current, data: { settings, revision: snapshot.revision } });
      setSnapshot(result);
      return result;
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  function signOut() { password.current = ''; setError(''); setSnapshot(null); }
  return <>
    <header className="masthead">
      <div className="wrap bar">
        <Logo name={snapshot?.settings.name || initial.current.settings.name}/>
        <a className="text-link" href="./" {...external}><span>View site</span><Icon name="diagonal"/></a>
      </div>
    </header>
    {snapshot ? <Editor {...{ snapshot, save, busy, error, signOut }} offline={!available} clear={() => setError('')}/> :
      <main className="sign-in wrap">
        <section>
          <p className="eyebrow">Workshop admin</p>
          <h1>{available === false ? 'Set up publishing' : 'Sign in'}</h1>
          {available === null ? <p role="status">Checking connection…</p> : available ?
            <form onSubmit={login} method="post">
              <label>Admin password<input name="password" type="password" autoComplete="current-password" required/></label>
              <p className="error" role="alert">{error}</p>
              <button className="button gold" disabled={busy}><Icon name="lock"/><span>{busy ? 'Signing in…' : 'Sign in'}</span></button>
            </form> : <>
              <p>Online saving is unavailable. Check the server connection, WORKSHOP_DB binding and ADMIN_PASSWORD secret, then redeploy.</p>
              <p>You can still prepare a settings file. Publishing it requires access to the repository.</p>
              <button className="button gold" onClick={() => setSnapshot(initial.current)}>Open offline editor</button>
            </>}
        </section>
      </main>}
  </>;
}

createRoot(document.getElementById('app')).render(<Admin/>);
