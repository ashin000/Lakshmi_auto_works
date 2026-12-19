import { useEffect, useRef, useState } from 'react';
import { local } from './settings.js';
import { services } from './content.js';
import { Chat, Icon, Link, useSite } from './shared.jsx';

const photos = [
  ['headlamp', 'LED headlamp', 'முன்விளக்கு'],
  ['battery-test', 'Battery testing', 'பேட்டரி சோதனை'],
  ['alternator', 'Alternator', 'ஆல்டர்னேட்டர்']
];

function Gallery({ index }) {
  const [id] = photos[index];
  // Only the visible slide has an image URL in the document.
  return <div className="slides" aria-hidden="true">
    <picture key={id}>
      {index === 0 && <source media="(max-width: 760px)" srcSet="assets/images/headlamp-mobile.webp"/>}
      <img src={'assets/images/' + id + '.webp'} className={'slide ' + id}
        alt="" fetchPriority="high" width="1600" height="667"/>
    </picture>
  </div>;
}

export function BatteryPhoto({ defer = false }) {
  const box = useRef(null);
  const [show, setShow] = useState(!defer);
  useEffect(() => {
    if (show) return;
    if (!('IntersectionObserver' in window)) { setShow(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setShow(true);
    }, { rootMargin: '180px' });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [show]);
  return <div className="photo-box" ref={box}>
    {show && <img className="photo" src="assets/images/battery-test.webp" width="900" height="600"
      alt="Testing a car battery terminal with a multimeter" loading={defer ? 'lazy' : 'eager'}/>}
  </div>;
}

function Hero() {
  const { s, ta, t, status } = useSite();
  const [index, setIndex] = useState(0);
  const words = local(s, 'name', ta).split(/\s+/);
  const split = words.length > 2 ? 2 : 1;
  const step = by => setIndex((index + by + photos.length) % photos.length);
  return <section className="hero">
    <Gallery index={index}/>
    <div className="wrap hero-content">
      <div className="intro">
        <p className="location"><Icon name="pin"/><span>{local(s, 'locality', ta)}</span></p>
        <h1><span>{words.slice(0, split).join(' ')}</span>{' '}<strong>{words.slice(split).join(' ')}</strong></h1>
        <p className="lead">{local(s, 'intro', ta)}</p>
        <div className="actions">
          <Chat/>
          <Link href="services" className="button outline">{t('Our services', 'சேவைகள்')}</Link>
        </div>
      </div>
      <div className="hero-bottom">
        <a className="today" href="contact#hours">
          <Icon name="clock"/><span data-hours="">{status.label}</span><Icon name="diagonal"/>
        </a>
        <div className="slider" role="group" aria-label={t('Service photos', 'சேவைப் படங்கள்')}>
          <span className="counter" aria-hidden="true"><b id="number">0{index + 1}</b>
            <span className="meter" style={{ '--progress': (index + 1) * 100 / photos.length + '%' }}/>03
          </span>
          <button id="prev" aria-label={t('Previous photo', 'முந்தைய படம்')} onClick={() => step(-1)}><Icon name="back"/></button>
          <button id="next" aria-label={t('Next photo', 'அடுத்த படம்')} onClick={() => step(1)}><Icon name="forward"/></button>
          <span className="sr-only" aria-live="polite">{photos[index][ta ? 2 : 1]}</span>
        </div>
      </div>
    </div>
  </section>;
}

export function Home() {
  const { s, t } = useSite();
  return <>
    <Hero/>
    <section className="pad paper">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="eyebrow">{t('Our services', 'எங்கள் சேவைகள்')}</p>
            <h2>{t('What we repair', 'நாங்கள் சரிசெய்வது')}</h2>
          </div>
          <Link href="services">{t('View all services', 'அனைத்து சேவைகள்')}</Link>
        </div>
        <div className="cards featured">
          {s.services.slice(0, 4).map(id => <a key={id} className="service-card" href={'services#' + id}>
            <img src={'assets/icons/' + id + '.svg'} width="54" height="54" alt=""/>
            <h3>{t(...services[id].name)}</h3>
            <p>{t(...services[id].issue)}</p>
            <Icon name="diagonal"/>
          </a>)}
        </div>
      </div>
    </section>
    <section className="pad wrap split">
      <BatteryPhoto defer/>
      <div>
        <p className="eyebrow">{t('At the workshop', 'பணிமனையில்')}</p>
        <h2>{t('Tell us what changed', 'என்ன மாறியது என்று சொல்லுங்கள்')}</h2>
        <p className="lead">{t('Maybe the starter only clicks in the morning. Maybe the lights dim when the AC comes on. Details like these help us narrow down the fault.',
          'காலையில் மட்டும் ஸ்டார்டர் சத்தம் வருகிறதா? ஏசி போடும்போது விளக்கு மங்குகிறதா? இதுபோன்ற விவரங்கள் பிரச்சினையைக் கண்டறிய உதவும்.')}</p>
        <Link href="workshop" className="button dark">{t('Plan your visit', 'வருகைக்கான விவரங்கள்')}</Link>
      </div>
    </section>
  </>;
}
