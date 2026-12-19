// Keep time and enquiry logic independent of the DOM so it can be tested in Node.
const Workshop = (() => {
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });

  function hours(now, tamil) {
    const parts = Object.fromEntries(clock.formatToParts(now).map(({type, value}) => [type, value]));
    const day = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(parts.weekday);
    const minutes = Number(parts.hour) * 60 + Number(parts.minute);
    const openAt = day === 1 ? 555 : 540;
    let label;
    if (day === 0) {
      label = tamil ? 'இன்று அழைத்து உறுதி செய்யவும்' : 'Sunday · Call to confirm';
    } else if (minutes < openAt) {
      const time = day === 1 ? '9:15' : '9:00';
      label = tamil ? 'இன்று காலை ' + time + ' மணிக்குத் திறக்கும்' : 'Opens at ' + time + ' am today';
    } else if (minutes < 1200) {
      label = tamil ? 'இரவு 8 மணி வரை திறந்திருக்கும்' : 'Open today until 8:00 pm';
    } else if (day === 6) {
      label = tamil ? 'இன்று மூடப்பட்டது' : 'Closed · Check Sunday hours';
    } else {
      label = tamil ? 'நாளை காலை 9 மணிக்குத் திறக்கும்' : 'Closed · Opens at 9:00 am';
    }
    return { day, label };
  }

  function makeMessage(vehicle, service, issue, tamil) {
    const model = vehicle.trim();
    const details = issue.trim();
    if (!model || !details) return '';
    const lines = tamil ? [
      'வணக்கம் லெக்ஷ்மி ஆட்டோ எலெக்ட்ரிக்கல் ஒர்க்ஸ்,',
      'வாகனம் – ' + model,
      service && 'சேவை – ' + service,
      'பிரச்சினை – ' + details,
      'எப்போது வாகனத்தைக் கொண்டு வரலாம்? பரிசோதனைக் கட்டணம் எவ்வளவு?'
    ] : [
      'Hello Lekshmi Auto Electrical Works,',
      'Vehicle – ' + model,
      service && 'Service – ' + service,
      'Issue – ' + details,
      'When can I bring the vehicle in? Is there an inspection fee?'
    ];
    return lines.filter(Boolean).join('\n');
  }

  return { hours, makeMessage };
})();

if (typeof module !== 'undefined') module.exports = Workshop;
