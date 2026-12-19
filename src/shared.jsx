import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { directions, local, message, number, pretty, whatsapp } from './settings.js';

export const Site = createContext(null);
export const useSite = () => useContext(Site);
export const external = { target: '_blank', rel: 'noopener noreferrer' };
const paths = {
  forward: 'M4 12h16m-7-7 7 7-7 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  up: 'M12 20V4m-7 7 7-7 7 7',
  diagonal: 'M5 19 19 5M5 5h14v14',
  directions: 'M3 10 21 3l-7 18-3-8Z',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 6v6l4 2',
  lang: 'M2 5h12M8 2v3M4 8q2 5 8 8M12 5Q10 14 3 18m10 3 5-12 5 12m-8-4h6',
  phone: 'M5 3h4l1 5-2 2c1 3 3 5 6 6l2-2 5 1v4c0 1-1 2-2 2A18 18 0 0 1 3 5c0-1 1-2 2-2Z',
  chat: 'M3 21l1.4-5a9.4 9.4 0 1 1 3.6 3.6L3 21Zm5-14c-2 2 0 5 2 7 2 2 5 3 6 1l.6-1.3-3-1.4-1 1.1q-2.1-1.1-3-3.1l1-1L9.3 7Z',
  copy: 'M8 8h12v13H8zM4 16V3h11',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
  done: 'M4 12l5 5L20 6'
};

export function Icon({ name }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]}/></svg>;
}
export function Logo({ name, href = './' }) {
  const [first, ...rest] = name.split(/\s+/);
  return <a className="logo" href={href} aria-label={name}>
    <img src="assets/icons/bolt.svg" width="52" height="46" alt=""/>
    <span>{first}{rest.length > 0 && <small>{rest.join(' ')}</small>}</span>
  </a>;
}
export function Link({ href, children, className = 'text-link', icon = 'forward', ...props }) {
  return <a className={className} href={href} {...props}><span>{children}</span><Icon name={icon}/></a>;
}
export function Directions({ color = 'gold' }) {
  const { s, t } = useSite();
  return <a className={'button ' + color} href={directions(s)} {...external}>
    <Icon name="directions"/><span>{t('Get directions', 'வழிகாட்டு')}</span>
  </a>;
}

export function Chat({ className = 'button gold' }) {
  const { s, ta, t } = useSite();
  const url = whatsapp(s, message(s, ta));
  return <a className={className} href={url || 'contact#enquiry'} {...(url ? external : {})}>
    <Icon name="chat"/><span>{t('WhatsApp enquiry', 'WhatsApp விசாரணை')}</span>
  </a>;
}

export function Call({ className = 'text-link' }) {
  const { s, t } = useSite();
  const digits = number(s.phone || s.whatsapp);
  if (!digits) return null;
  return <a className={className} href={'tel:+' + digits} aria-label={t('Call ', 'அழைக்க ') + pretty(digits)}>
    <Icon name="phone"/><span>{pretty(digits)}</span>
  </a>;
}

export const pages = {
  index: ['Home', 'முகப்பு'],
  services: ['Services', 'சேவைகள்'],
  workshop: ['Workshop', 'பணிமனை'],
  contact: ['Contact', 'தொடர்பு']
};
function Nav({ header, open }) {
  const { page, t } = useSite();
  return <nav id={header ? 'primary' : undefined} className={open ? 'open' : ''}
    aria-label={header ? t('Main', 'முதன்மை') : t('Footer', 'அடிக்குறிப்பு')}>
    {Object.entries(pages).map(([key, label]) =>
      <a key={key} href={key === 'index' ? './' : key} aria-current={page === key ? 'page' : undefined}>{t(...label)}</a>)}
  </nav>;
}

export function Header({ toggle }) {
  const { s, ta, t } = useSite();
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const head = useRef(null);
  useEffect(() => {
    if (!open) return;
    function dismiss(e) {
      if (e.key === 'Escape') { setOpen(false); menu.current.focus(); }
      else if (e.type !== 'keydown' && (!head.current.contains(e.target) || (e.type === 'click' && e.target.closest('a')))) setOpen(false);
    }
    const events = ['click', 'focusin', 'keydown'];
    events.forEach(key => document.addEventListener(key, dismiss));
    head.current.querySelector('nav a').focus();
    return () => events.forEach(key => document.removeEventListener(key, dismiss));
  }, [open]);
  return <header className="masthead" ref={head}>
    <div className="wrap bar">
      <Logo name={s.name}/>
      <Nav header open={open}/>
      <div className="controls">
        <button type="button" className="language" id="language" onClick={() => { setOpen(false); toggle(); }}>
          <Icon name="lang"/><span lang={ta ? 'en' : 'ta'}>{t('தமிழ்', 'English')}</span>
        </button>
        <Directions/>
        <button type="button" className="menu" id="menu" ref={menu} onClick={() => setOpen(!open)}
          aria-expanded={open} aria-controls="primary" aria-label={open ? t('Close menu', 'மூடு') : t('Open menu', 'பட்டியல்')}>
          <span/><span/><span/>
        </button>
      </div>
    </div>
  </header>;
}

export function Visit() {
  const { s, ta, t } = useSite();
  return <section className="strip">
    <div className="wrap">
      <div>
        <p className="eyebrow">{t('Visit the workshop', 'பணிமனைக்கு வாருங்கள்')}</p>
        <h2>{local(s, 'street', ta)}</h2>
        <p>{local(s, 'locality', ta)}, {local(s, 'state', ta)} {s.pin}</p>
      </div>
      <div className="actions">
        <Directions color="dark"/>
        <Link href="contact#hours">{t('Opening hours', 'வேலை நேரம்')}</Link>
      </div>
    </div>
  </section>;
}

export function Footer() {
  const { s, ta, t } = useSite();
  return <footer className="footer">
    <div className="wrap">
      <div className="footer-main">
        <Logo name={s.name}/><Nav/>
        <Link href="#main" icon="up">{t('Back to top', 'மேலே செல்ல')}</Link>
      </div>
      <div className="fineprint">
        <span>© {local(s, 'name', ta)}</span>
        <Call/>
        <a href="admin" className="admin-link"><Icon name="lock"/>{t('Admin', 'நிர்வாகம்')}</a>
      </div>
    </div>
  </footer>;
}
