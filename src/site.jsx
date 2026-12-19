import { useEffect, useState } from 'react';
import { useNavigation } from './navigation.js';
import { workshopRequest } from './api.js';
import { defaults, hours, local, schema } from './settings.js';
import { Footer, Header, pages, Site, Visit } from './shared.jsx';
import { Home } from './home.jsx';
import { Services, Workshop } from './pages.jsx';
import { Contact } from './contact.jsx';

const components = { index: Home, services: Services, workshop: Workshop, contact: Contact };
export function title(s, page, ta) {
  const name = local(s, 'name', ta);
  return page === 'index' ? name + ' | ' + local(s, 'locality', ta) : pages[page][ta ? 1 : 0] + ' | ' + name;
}

export function App({ page: entry, initial = defaults }) {
  const { page, path } = useNavigation(entry);
  const [ta, setTamil] = useState(false);
  const [s, setSettings] = useState(initial);
  const [now, setNow] = useState(null);
  useEffect(() => {
    try { setTamil(localStorage.getItem('lekshmi-lang') === 'ta'); } catch {}
    const refresh = () => setNow(new Date());
    refresh();
    const timer = setInterval(refresh, 60000);
    let pending;
    let last = 0;
    function update() {
      if (document.hidden || Date.now() - last < 750) return;
      last = Date.now();
      refresh();
      pending?.abort();
      pending = new AbortController();
      workshopRequest({ signal: pending.signal }).then(({ settings }) => {
          setSettings(old => JSON.stringify(old) === JSON.stringify(settings) ? old : settings);
        })
        .catch(() => { /* Keep the pre-rendered page available if the network fails. */ });
    }
    update();
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      clearInterval(timer);
      pending?.abort();
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('focus', update);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = ta ? 'ta' : 'en-IN';
    document.title = title(s, page, ta);
    document.querySelector('#workshop-data').textContent = JSON.stringify(schema(s));
    document.querySelector('[property="og:title"]').content = document.title;
    for (const element of document.querySelectorAll('[name="description"],[property="og:description"]')) {
      element.content = local(s, 'intro', ta);
    }
  }, [s, ta, page]);
  function toggle() {
    try { localStorage.setItem('lekshmi-lang', ta ? 'en' : 'ta'); } catch {}
    setTamil(!ta);
  }
  const t = (en, tamil) => ta ? tamil : en;
  const Page = components[page];
  return <Site.Provider value={{ page, s, ta, t, status: hours(s, now, ta) }}>
    <a className="skip" href="#main">{t('Skip to content', 'உள்ளடக்கத்திற்குச் செல்ல')}</a>
    <Header toggle={toggle}/>
    <main id="main"><Page key={path}/>{page !== 'contact' && <Visit/>}</main>
    <Footer/>
  </Site.Provider>;
}
