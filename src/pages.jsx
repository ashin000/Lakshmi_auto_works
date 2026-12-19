import { useEffect, useState } from 'react';
import { address, local, interval } from './settings.js';
import { services, steps, filters } from './content.js';
import { Chat, Link, useSite } from './shared.jsx';
import { BatteryPhoto } from './home.jsx';

export function Services() {
  const { s, t } = useSite();
  const [filter, setFilter] = useState('all');
  const matches = id => filter === 'all' || services[id].topics.includes(filter);
  const visible = s.services.filter(matches);
  const activeFilters = Object.keys(filters).filter(key =>
    key === 'all' || s.services.some(id => services[id].topics.includes(key)));
  useEffect(() => {
    function reveal() {
      const id = location.hash.slice(1);
      if (!s.services.includes(id)) return;
      setFilter('all');
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    }
    reveal();
    window.addEventListener('hashchange', reveal);
    return () => window.removeEventListener('hashchange', reveal);
  }, [s.services]);
  useEffect(() => { if (!visible.length) setFilter('all'); }, [visible.length]);
  return <>
    <section className="banner parts">
      <div className="wrap">
        <p className="eyebrow">{t('Workshop services', 'பணிமனை சேவைகள்')}</p>
        <h1>{t('Electrical repairs', 'மின் பழுதுபார்ப்பு')}</h1>
        <p className="lead">{t('Choose the problem you’ve noticed to see which services to ask about. A vehicle inspection will confirm the cause.',
          'உங்கள் வாகனத்தில் உள்ள பிரச்சினையைத் தேர்ந்தெடுத்து, அதற்கான சேவைகளைப் பாருங்கள். வாகனத்தைச் சோதித்த பிறகே காரணம் தெரியவரும்.')}</p>
      </div>
    </section>
    <section className="catalogue paper pad">
      <div className="wrap">
        <div id="filters" role="group" aria-label={t('Filter by symptom', 'பிரச்சினையைத் தேர்ந்தெடுக்கவும்')}>
          {activeFilters.map(key => <button key={key} data-filter={key} aria-pressed={key === filter}
            onClick={() => setFilter(key)}>{t(...filters[key])}</button>)}
        </div>
        <p id="result-count" className="sr-only" role="status">{visible.length}{t(' matching services', ' சேவைகள்')}</p>
        <div className="cards directory">
          {visible.map(id => {
            const item = services[id];
            return <article className="service-card" key={id} id={id} data-topics={item.topics.join(' ')}>
              <img src={'assets/icons/' + id + '.svg'} width="54" height="54" alt=""/>
              <h2>{t(...item.name)}</h2>
              <p>{t(...item.issue)}</p>
              <p className="advice">{t(...item.advice)}</p>
              <Link href={'contact?service=' + id + '#enquiry'} icon="chat">
                {t('WhatsApp enquiry', 'WhatsApp விசாரணை')}
              </Link>
            </article>;
          })}
        </div>
        <div className="help">
          <h2>{t('Can’t find your issue?', 'உங்கள் பிரச்சினை பட்டியலில் இல்லையா?')}</h2>
          <Link className="button dark" href="contact#enquiry">{t('Describe the fault', 'பிரச்சினையை விவரிக்க')}</Link>
        </div>
      </div>
    </section>
  </>;
}

export function Workshop() {
  const { s, t, ta } = useSite();
  const faq = [
    [t('Where exactly is the workshop?', 'பணிமனை எங்கு உள்ளது?'), address(s, ta)],
    [t('How much will the repair cost?', 'பழுதுபார்க்க எவ்வளவு செலவாகும்?'),
      t('The price depends on your vehicle, the fault and the parts needed. Ask for an estimate covering parts and labour.',
        'வாகனம், கோளாறு மற்றும் தேவையான உதிரிபாகங்களைப் பொறுத்து விலை மாறும். உதிரிபாகங்கள் மற்றும் வேலைக் கூலி சேர்த்து மதிப்பீடு கேளுங்கள்.')],
    [t('Can I ask about a repair before travelling?', 'வருவதற்கு முன் விசாரிக்கலாமா?'),
      t('Yes. Add your vehicle and the problem on the Contact page, then review your enquiry in WhatsApp before sending.',
        'ஆம். தொடர்பு பக்கத்தில் உங்கள் வாகன விவரங்களையும் பிரச்சினையையும் எழுதி WhatsApp-ல் சரிபார்த்து அனுப்பலாம்.')],
    [t('Are you open on Sundays?', 'ஞாயிற்றுக்கிழமை திறந்திருக்குமா?'),
      t('Sunday', 'ஞாயிறு') + ' · ' + interval(s.hours[0], ta) + '. ' + t('Check holiday hours before travelling.', 'விடுமுறை நாட்களில் வருவதற்கு முன் நேரத்தை உறுதி செய்யுங்கள்.')]
  ];
  return <>
    <section className="workshop pad">
      <div className="wrap split">
        <div>
          <p className="eyebrow">{local(s, 'locality', ta)}</p>
          <h1>{t('Our workshop', 'எங்கள் பணிமனை')}</h1>
          <p className="lead">{local(s, 'name', ta)} · {address(s, ta)}. {local(s, 'intro', ta)}</p>
          <div className="actions"><Chat/><Link href="#faq">{t('FAQs', 'கேள்விகள்')}</Link></div>
        </div>
        <BatteryPhoto/>
      </div>
    </section>
    <section className="pad paper">
      <div className="wrap">
        <p className="eyebrow">{t('Planning a visit', 'வருகைக்கான தயாரிப்பு')}</p>
        <h2>{t('Before you come in', 'வருவதற்கு முன்')}</h2>
        <ol className="steps">
          {steps.map(([title, text]) => <li key={title[0]}><h3>{t(...title)}</h3><p>{t(...text)}</p></li>)}
        </ol>
      </div>
    </section>
    <section className="wrap pad faq" id="faq">
      <div>
        <p className="eyebrow">{t('Frequently asked questions', 'அடிக்கடி கேட்கப்படும் கேள்விகள்')}</p>
        <h2>{t('Good to know', 'தெரிந்து கொள்ள')}</h2>
        <Link href="contact">{t('Contact the workshop', 'தொடர்பு கொள்ள')}</Link>
      </div>
      <div>
        {faq.map(([q, a], i) => <details key={i}><summary>{q}</summary><p>{a}</p></details>)}
      </div>
    </section>
  </>;
}
