/* Shared data and booking logic for the three polyclinic concepts.
   Change the clinic's details here once; all three sites pick them up. */
window.CLINIC = {
  name: 'Your Polyclinic',          // the client's clinic name
  short: 'Polyclinic',
  city: 'Bengaluru',
  address: 'Your street address, area, city',
  whatsapp: '',                     // clinic WhatsApp number with country code, e.g. 919800000000
  email: '',                        // clinic email for booking requests
  open: [10, 0], close: [19, 0],    // 10 am to 7 pm
  days: [1, 2, 3, 4, 5, 6],         // Monday to Saturday (0 = Sunday)
};
// Services: rename A1 to A5 and their lines when the client confirms them.
window.SERVICES = [
  { id: 'A1', line: 'Description of service A1', modes: ['clinic', 'online'], icon: '◎' },
  { id: 'A2', line: 'Description of service A2', modes: ['clinic'], icon: '♡' },
  { id: 'A3', line: 'Description of service A3', modes: ['clinic', 'online'], icon: '✦' },
  { id: 'A4', line: 'Description of service A4', modes: ['clinic'], icon: '◐' },
  { id: 'A5', line: 'Description of service A5', modes: ['online'], icon: '◇' },
];
(function () {
  const pad = n => (n < 10 ? '0' : '') + n;
  const DN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // Times are the clinic's (India time), whatever the visitor's own time zone.
  const istNow = () => new Date(Date.now() + 330 * 60e3); // read with getUTC*
  const H = window.CareKit = {
    MODES: { clinic: 'In clinic', online: 'Online' },
    service: id => SERVICES.find(s => s.id === id),
    fmtTime(h, m) { return ((h + 11) % 12 + 1) + (m ? ':' + pad(m) : '') + (h < 12 ? ' am' : ' pm'); },
    hours() { return H.fmtTime(...CLINIC.open) + ' – ' + H.fmtTime(...CLINIC.close); },
    // "Open now" status for the header badge
    status() {
      const n = istNow(), d = n.getUTCDay(), mins = n.getUTCHours() * 60 + n.getUTCMinutes();
      const o = CLINIC.open[0] * 60 + CLINIC.open[1], c = CLINIC.close[0] * 60 + CLINIC.close[1];
      if (CLINIC.days.includes(d) && mins >= o && mins < c) return { open: true, text: 'Open now · until ' + H.fmtTime(...CLINIC.close) };
      return { open: false, text: 'Closed now · opens ' + (CLINIC.days.includes(d) && mins < o ? 'today' : 'next working day') + ' at ' + H.fmtTime(...CLINIC.open) };
    },
    // Next n working days, each with its 30-minute slots (the last one ends at closing time)
    days(n = 7) {
      const out = [], n0 = istNow(); const nowMins = n0.getUTCHours() * 60 + n0.getUTCMinutes();
      for (let i = 0; out.length < n && i < 21; i++) {
        const d = new Date(Date.UTC(n0.getUTCFullYear(), n0.getUTCMonth(), n0.getUTCDate() + i));
        if (!CLINIC.days.includes(d.getUTCDay())) continue;
        const slots = [];
        for (let t = CLINIC.open[0] * 60 + CLINIC.open[1]; t + 30 <= CLINIC.close[0] * 60 + CLINIC.close[1]; t += 30) {
          // a few slots are shown as taken so the grid feels real; the clinic confirms every request
          const taken = ((d.getUTCDate() * 7 + t / 30) % 5) === 0;
          slots.push({ h: Math.floor(t / 60), m: t % 60, label: H.fmtTime(Math.floor(t / 60), t % 60), ok: !(i === 0 && t <= nowMins + 60) && !taken });
        }
        if (slots.some(s => s.ok)) out.push({ date: d, iso: d.toISOString().slice(0, 10), dn: DN[d.getUTCDay()], short: DN[d.getUTCDay()].slice(0, 3), day: d.getUTCDate(), mon: MN[d.getUTCMonth()], rel: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : DN[d.getUTCDay()].slice(0, 3), slots });
      }
      return out;
    },
    earliest() { for (const d of H.days()) { const s = d.slots.find(x => x.ok); if (s) return { day: d, slot: s }; } return null; },
    dayLabel(d) { return d.dn + ', ' + d.day + ' ' + d.mon; },
    ref() { return 'PC-' + Math.random().toString(36).slice(2, 6).toUpperCase(); },
    summary(b) {
      return [
        'Appointment request · ' + CLINIC.name,
        'Service: ' + b.service + (b.who ? ' (for ' + b.who + ')' : ''),
        'Visit: ' + H.MODES[b.mode],
        'When: ' + H.dayLabel(b.day) + ', ' + b.slot.label,
        'Name: ' + b.name,
        'Phone: ' + b.phone,
        b.note ? 'Note: ' + b.note : '',
        'Ref: ' + b.ref,
      ].filter(Boolean).join('\n');
    },
    waLink(b) { return 'https://wa.me/' + (CLINIC.whatsapp || '') + '?text=' + encodeURIComponent('Hello! I would like to book an appointment.\n\n' + H.summary(b)); },
    mailLink(b) { return 'mailto:' + (CLINIC.email || '') + '?subject=' + encodeURIComponent('Appointment request: ' + b.service + ', ' + H.dayLabel(b.day) + ' ' + b.slot.label) + '&body=' + encodeURIComponent(H.summary(b)); },
    // Downloadable calendar entry for the patient
    icsLink(b) {
      const d = b.day.date, st = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), b.slot.h, b.slot.m) - 330 * 60e3;
      const f = t => new Date(t).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
      const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Navanta//Polyclinic//EN', 'BEGIN:VEVENT', 'UID:' + b.ref + '@polyclinic', 'DTSTAMP:' + f(Date.now()), 'DTSTART:' + f(st), 'DTEND:' + f(st + 30 * 60e3),
        'SUMMARY:' + b.service + ' at ' + CLINIC.name + ' (requested)', 'LOCATION:' + (b.mode === 'online' ? 'Online video call (link will be sent)' : CLINIC.address), 'DESCRIPTION:' + H.summary(b).replace(/\n/g, '\\n'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(txt);
    },
    validPhone: p => /^(\+?91[\s-]?)?[6-9]\d{9}$/.test(p.replace(/[\s-]/g, '')),
    reduced: () => matchMedia('(prefers-reduced-motion: reduce)').matches,
    fillName() { document.querySelectorAll('[data-clinic]').forEach(e => { e.textContent = CLINIC[e.dataset.clinic] || ''; }); document.querySelectorAll('[data-hours]').forEach(e => e.textContent = H.hours()); document.title = document.title.replace('{clinic}', CLINIC.name); },
  };
})();
