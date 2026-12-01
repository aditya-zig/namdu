import poster from './design-1-saturday-sorted/home.js';
import atlas from './design-2-market-atlas/home.js';
import journal from './design-3-field-notes/home.js';
import fresh from './design-4-fresh-pick/home.js';
import { marketPhotos, people } from './people.js';
import { bookingMessages } from './booking-messages.js';
import { showArchivePhotos } from './site-config.js';

const designs = {
  poster: { title: 'Saturday, Sorted.', folder: 'design-1-saturday-sorted', home: poster },
  atlas: { title: 'Market Atlas', folder: 'design-2-market-atlas', home: atlas },
  journal: { title: 'The Field Notes', folder: 'design-3-field-notes', home: journal },
  fresh: { title: 'Fresh Pick', folder: 'design-4-fresh-pick', home: fresh },
};
const preferred = 'poster';
const projectUrl = path => new URL(path, import.meta.url).pathname;
// Names, farms, produce and stall numbers are illustrative, not live listings.
const stalls = [
  { id: 'namdu', name: 'Namdu Collective', no: '01', color: 'tomato', crop: 'Mixed harvest',
    story: 'The collective’s table is where several growers can bring a little of what’s ready. A handful of greens, a few brinjals, and enough variety to plan a weekend meal.',
    items: [['tomatoes','Country tomatoes',500,'g','Tart, juicy and made for rasam.'],['brinjal','Purple brinjal',500,'g','Small brinjals for stuffing or frying.'],['spinach','Palak',1,'bunch','Tender leaves to cook the day you bring them home.'],['okra','Tender okra',250,'g','Small pods for a quick stir-fry.'],['cucumber','Cucumbers',2,'pcs','Cool and crisp for a weekend kosambari.']] },
  { id: 'lakshmi-greens', name: 'Lakshmi’s Greens', no: '02', color: 'leaf', crop: 'Greens & herbs',
    story: 'Lakshmi’s table starts with the greens: bunches of amaranth and methi with coriander tucked between them. Ask her what she’d cook with what’s on the table.',
    items: [['amaranth','Red amaranth',1,'bunch','Deep red leaves for a quick palya.'],['methi','Methi',1,'bunch','A little bitterness that loves potatoes.'],['coriander','Coriander',1,'bunch','Leaves and stems for fresh chutney.'],['beans','French beans',250,'g','Snap them straight into a stir-fry.']] },
  { id: 'ravi-farm', name: 'Ravi’s Farm', no: '03', color: 'root', crop: 'Roots & fruit',
    story: 'Ravi’s stall pairs roots with whatever the orchard is bringing in. On this sample list, carrots and beets share the table with guavas and a few lemons.',
    items: [['carrots','Carrots',500,'g','Sweet enough to crunch straight from the bag.'],['beets','Beetroot',500,'g','Earthy roots for roasting or grating.'],['guavas','Guavas',500,'g','Fragrant fruit for a slice of salt and chilli.'],['lemons','Lemons',3,'pcs','Bright juice for the kitchen.']] },
];
const query = new URLSearchParams(location.search);
const legacyDesign = query.get('design');
const design = document.body.dataset.design ?? (Object.hasOwn(designs, legacyDesign) ? legacyDesign : query.has('stall') || query.has('view') || query.has('grower') ? preferred : '');
const stall = stalls.find(({ id }) => id === query.get('stall'));
const grower = people.find(({ id }) => id === query.get('grower'));
const view = query.get('view');
const key = 'namdu-preview-v1';
const max = 20;
const allItems = stalls.flatMap(s => s.items.map(([id, name, size, unit]) => ({ id, name, size, unit, stall: s })));
const date = nextSaturday();
const data = load();
const app = document.querySelector('#app');
const escape = value => String(value).replace(/[&<>"']/g, letter => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[letter]);
const icon = (type, size = 20) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${{
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>', back: '<path d="M21 12H4m6 6-6-6 6-6"/>', basket: '<path d="m3 10 2 10h14l2-10H3Zm4 0 5-7 5 7M10 14v3m4-3v3"/>', pin: '<path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>', leaf: '<path d="M4 20C12 16 9 5 21 4c0 10-5 15-12 13m-3 4C5 15 2 12 4 7c4 2 6 5 5 9"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', check: '<path d="m5 12 4 4L19 6"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>', calendar: '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 4v4m8-4v4M4 10h16m-10 5 1.5 1.5L15 13"/>'
}[type]}</svg>`;
const url = (theme = design, params = {}) => {
  const search = new URLSearchParams(params).toString();
  return projectUrl(`${designs[theme].folder}/`) + (search ? `?${search}` : '');
};
const stallUrl = s => url(design, { stall: s.id });
const count = () => selected().reduce((n, item) => n + data.basket[item.id], 0);
const unitLabel = (amount, unit) => unit === 'bunch' ? `${amount} ${amount === 1 ? 'bunch' : 'bunches'}` : `${amount} ${unit}`;

function nextSaturday() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year:'numeric', month:'numeric', day:'numeric' }).formatToParts();
  const part = type => Number(parts.find(p => p.type === type).value);
  const day = new Date(Date.UTC(part('year'), part('month') - 1, part('day')));
  day.setUTCDate(day.getUTCDate() + ((6 - day.getUTCDay() + 7) % 7 || 7));
  return { id: day.toISOString().slice(0, 10), day: day.getUTCDate(), month: new Intl.DateTimeFormat('en-IN', { month:'short', timeZone:'UTC' }).format(day), long: new Intl.DateTimeFormat('en-IN', { weekday:'long', day:'numeric', month:'long', timeZone:'UTC' }).format(day) };
}
function load() {
  try {
    const stored = JSON.parse(localStorage.getItem(key) || '{}') || {};
    const basket = Object.fromEntries(allItems.map(({ id }) => {
      const n = stored.basketDay === date.id ? stored.basket?.[id] : 0;
      return [id, Number.isInteger(n) && n > 0 && n <= max ? n : 0];
    }));
    const profile = { name: typeof stored.profile?.name === 'string' ? stored.profile.name.slice(0, 60) : '', mobile: typeof stored.profile?.mobile === 'string' ? stored.profile.mobile.slice(0, 20) : '' };
    return { basket, basketDay: date.id, profile };
  } catch { return { basket: {}, basketDay: date.id, profile: {} }; }
}
function persist() {
  try { localStorage.setItem(key, JSON.stringify(data)); return true; } catch { return false; }
}

function header() {
  return `<header class="site-head"><div class="wrap mast">
    <a class="wordmark" href="${url()}" aria-label="Namdu home">${icon('leaf', 24)}<span>Namdu</span></a>
    ${design === 'fresh' ? '' : `<div class="mast-location">${icon('pin', 16)}<span>RR Nagar, Bengaluru</span></div>`}
    <nav aria-label="Market navigation" class="mast-nav"><a href="${url()}">Farmers</a><a class="compare-link" href="${projectUrl('./')}?preview=all" target="_top" aria-label="Compare all six designs">Designs</a></nav>
  </div></header>`;
}
function footer() {
  return `<footer class="site-foot" id="about"><div class="wrap foot"><div><strong>Namdu</strong><p>Know your food. Know your farmer.</p></div><div><p>Saturday farmers’ market · RR Nagar, Bengaluru</p><p>Sample market. No real orders or messages.</p></div><div class="foot-links"><a href="${url()}#people">People behind Namdu ${icon('arrow', 16)}</a><a href="${url(design, { view:'profile' })}">My demo profile ${icon('arrow', 16)}</a></div></div></footer>`;
}
function photoImage({ file, width, height, alt }, eager = false) {
  return `<img src="${projectUrl(`art/${file}`)}" alt="${alt}" width="${width}" height="${height}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
}
function photoCredit({ credit, source }) { return `Photo: <a href="${source}">${credit}</a>`; }
function photoFigure(photo, { eager = false, className = 'archive-photo' } = {}) {
  if (!showArchivePhotos) return '';
  return `<figure class="${className}">${photoImage(photo, eager)}<figcaption>${photo.caption ? `${photo.caption}<br>` : ''}${photoCredit(photo)}</figcaption></figure>`;
}
const archivePhoto = (eager = false) => photoFigure(marketPhotos.launch, { eager });
const mysuruPhoto = (options = {}) => photoFigure(marketPhotos.mysuru, options);
function archiveStory() {
  return `<section class="wrap archive-story">${archivePhoto()}<div><h2>Namdu means “ours.”</h2><p>KRRS and the Amrita Bhoomi agroecology school started Namdu as a farmer-run cooperative in 2020. Read about the people behind the launch in Chamarajanagar.</p><a class="editorial-link" href="${url()}#people">Meet the people behind Namdu ${icon('arrow', 16)}</a></div></section>`;
}
function peopleSection() {
  return `<section id="people" class="wrap people-section" aria-labelledby="people-title"><div class="people-heading"><h2 id="people-title" data-arrive>People behind Namdu</h2><p data-arrive>Meet two people who helped launch Namdu in 2020. These are historical profiles, separate from the RR Nagar demo stalls.</p></div><div class="people-list">${people.map(person => `<article class="person-card">${showArchivePhotos ? `<div class="person-photo" data-arrive>${photoImage(person.photo)}</div>` : ''}<div class="person-copy"><h3 data-arrive>${person.name}</h3><p class="person-role" data-arrive>${person.role}</p><p data-arrive>${person.intro}</p><a class="editorial-link" href="${url(design, { grower: person.id })}" aria-label="Read ${person.name}’s profile" data-arrive>Read profile ${icon('arrow', 17)}</a></div>${showArchivePhotos ? `<p class="person-credit">${photoCredit(person.photo)}</p>` : ''}</article>`).join('')}</div></section>`;
}
function personPage(person) {
  return `<div class="wrap flow grower-profile">${backLink('Back to the people', `${url()}#people`)}<article><div class="grower-copy"><h1>${person.name}</h1><p class="person-role">${person.role}</p><p class="flow-lede">${person.intro}</p><p>${person.detail}</p><p class="grower-status">Namdu launch archive · not a current RR Nagar stall listing.</p><h2>Sources</h2><ul>${person.sources.map(({ label, url }) => `<li><a href="${url}">${label}</a></li>`).join('')}</ul></div>${photoFigure(person.photo, { className: 'person-photo', eager: true })}</article></div>`;
}
function marketPage() {
  const { folder, home } = designs[design];
  const { aside, after } = home({ stalls, stallJump: stallUrl, icon, date, archiveStory, archivePhoto, mysuruPhoto, peopleSection, art: projectUrl(`${folder}/art.svg`) });
  return `<div class="wrap booking-home"><div class="booking-workspace">
    <section class="booking-sheet" id="stalls" aria-labelledby="catalog-title">
      <div class="catalog-title">
        ${stall ? backLink('All farmers') : ''}
        <h1 id="catalog-title">${stall ? stall.name : 'Choose a farmer'}</h1>
        ${pickupLine()}
        <p>${stall ? stall.story : 'Open a farmer’s profile to see their produce and pre-book for Saturday.'}</p>
        <p>${stall ? 'Demo stall. No real orders are placed.' : 'Demo profiles · No real orders are placed.'}</p>
        ${!stall && design === 'atlas' ? `<a class="editorial-link catalog-map-link" href="#market-map">Find a stall on the map ${icon('arrow', 16)}</a>` : ''}
      </div>
      ${stall ? `<section class="catalog-group ${stall.color}" aria-labelledby="produce-title">
        <div class="catalog-group-head"><h2 id="produce-title">Available to pre-book</h2><span>${stall.crop}</span></div>
        ${produceRows(stall)}
      </section><button class="text-btn" type="button" id="copy-stall">${icon('copy', 17)} Copy profile link</button><p id="copy-feedback" role="status"></p>` : `<ul class="farmer-roster">${stalls.map(s => `<li><a href="${stallUrl(s)}" aria-label="Open profile: ${s.name}">${design === 'atlas' ? `<span class="atlas-marker ${s.color}" aria-hidden="true">${s.no}</span>` : thumbnail(s.items[0][0])}<div><h2>${s.name}</h2><p>${s.crop} · ${s.items.length} items</p></div>${icon('arrow', 20)}</a></li>`).join('')}</ul>`}
    </section>
    ${aside}
  </div>${after}</div>${stall ? bookingBar() : ''}`;
}
function pickupLine() {
  return `<div class="booking-pickup">${icon('calendar', 20)}<div><strong>${date.long}</strong><span>Pickup at the stalls · RR Nagar, Bengaluru</span></div></div>`;
}
function backLink(text = 'Back to the market', href = url()) { return `<a class="back" href="${href}">${icon('back',18)} ${text}</a>`; }
function quantityControl({ id, name, size, unit }) {
  const n = data.basket[id] || 0;
  const portion = unitLabel(size, unit);
  return `<div class="stepper quantity-control" data-item="${id}" ${n === 0 ? 'data-empty' : ''}>
    <button type="button" data-delta="-1" aria-label="Remove ${portion} of ${name}" ${n === 0 ? 'disabled' : ''}>${icon('minus', 18)}</button>
    <output aria-label="Portions of ${name}" aria-live="off">${n}</output>
    <button type="button" data-delta="1" aria-label="Add ${portion} of ${name}" ${n === max ? 'disabled' : ''}>${icon('plus', 18)}<span>Add</span></button>
  </div>`;
}
function thumbnail(id) {
  return `<div class="catalog-thumb"><svg aria-hidden="true" width="40" height="40" viewBox="0 0 48 48"><use href="${projectUrl('art/produce.svg')}#${id}"/></svg></div>`;
}
function produceRows(s) {
  return `<ul class="catalog-produce">${s.items.map(([id, name, size, unit]) => `<li>
    ${thumbnail(id)}
    <div class="catalog-item"><h3>${name}</h3><p>${unitLabel(size, unit)} per portion</p></div>
    ${quantityControl({ id, name, size, unit })}
  </li>`).join('')}</ul>`;
}
function bookingBar() {
  return `<div class="booking-bar"><div class="wrap">
    <div><strong id="bag-summary">${bagLabel()}</strong><span> · Saturday pickup</span><span class="sr-only" id="quantity-live" role="status"></span></div>
    <a class="cta" href="${url(design, { view:'basket', stall: stall.id })}" id="review-booking" ${count() ? '' : 'aria-disabled="true"'}>Review booking ${icon('arrow', 18)}</a>
    <p id="booking-storage" role="status" hidden></p>
  </div></div>`;
}
function bagLabel() { const n = count(); return n === 0 ? 'Nothing selected' : `${n} ${n === 1 ? 'portion' : 'portions'} selected`; }
function selected() { return allItems.filter(item => item.stall === stall && data.basket[item.id] > 0); }
function contactForm(profileOnly = false) {
  return `<form id="contact-form"><h2>${profileOnly ? 'Your details' : 'Pickup details'}</h2><p>Use sample details. This demo stores them only in this browser.</p><label for="contact-name">Name</label><input id="contact-name" name="name" placeholder="e.g. Asha Rao" autocomplete="off" required maxlength="60" value="${escape(data.profile.name || '')}"><label for="contact-mobile">Mobile number</label><input id="contact-mobile" name="mobile" type="tel" inputmode="tel" autocomplete="off" required maxlength="20" placeholder="e.g. 98765 43210" value="${escape(data.profile.mobile || '')}"><p id="form-feedback" role="status"></p><button type="submit" class="cta">${profileOnly ? 'Save demo profile' : 'Confirm demo pre-booking'} ${icon(profileOnly ? 'check' : 'arrow')}</button>${profileOnly ? '<button type="button" class="text-btn clear-profile" id="clear-profile">Clear saved details</button>' : ''}</form>`;
}
function basketPage() {
  const items = selected();
  return `<section class="wrap flow booking-checkout"><div class="booking-sheet">
    ${backLink(`Back to ${stall.name}`, stallUrl(stall))}
    <h1>Review booking</h1>
    ${pickupLine()}
    <div class="booking-grid" ${items.length ? '' : 'hidden'}><div><h2>What you’re picking up</h2>
      <section class="review-group" aria-label="${stall.name}"><h3>${stall.name}</h3><ul>${items.map(i => `<li class="review-item"><div><strong>${i.name}</strong><p data-amount>${unitLabel(i.size * data.basket[i.id], i.unit)}</p></div>${quantityControl(i)}</li>`).join('')}</ul></section>
    </div>${contactForm()}</div>
    <div class="empty" ${items.length ? 'hidden' : ''}><h2 tabindex="-1">Your booking is empty</h2><p>Add produce to try a Saturday pickup.</p><a class="cta" href="${stallUrl(stall)}">Choose produce ${icon('arrow', 18)}</a></div>
    <p id="quantity-live" class="sr-only" role="status"></p>
  </div></section>`;
}
function profilePage() {
  return `<section class="wrap flow">${backLink()}<h1>My demo profile</h1><p class="flow-lede">Save your name and mobile to fill in your next demo booking.</p><div class="single-form">${contactForm(true)}</div></section>`;
}
function receipt(items, name, saved) {
  const messages = bookingMessages({ farmer: stall.name, shopper: name, date: date.long, items: items.map(i => `${i.name} · ${unitLabel(i.total, i.unit)}`) });
  return `<section class="wrap flow receipt booking-confirmation"><div class="booking-sheet"><div class="receipt-mark">${icon('check', 36)}</div><h1 tabindex="-1" id="receipt-title">Demo pre-booking confirmed</h1><p class="flow-lede">${stall.name} · ${date.long}</p>${saved ? '' : '<p>Your details could not be saved in this browser.</p>'}${messages}<a class="cta" href="${url()}">All farmers ${icon('arrow')}</a></div></section>`;
}
function render(content) {
  const title = stall?.name || grower?.name || (view === 'basket' ? 'Your booking' : view === 'profile' ? 'My demo profile' : designs[design]?.title || 'Design studio');
  document.title = `${title} · Namdu`;
  document.body.dataset.theme = design;
  document.body.classList.toggle('no-archive-photos', !showArchivePhotos);
  app.innerHTML = `${header()}<main id="content">${content ?? (query.has('stall') && !stall ? `<section class="wrap flow">${backLink('All farmers')}<h1>Stall not found</h1><p>This demo stall link may have changed. Choose a farmer from the market.</p></section>` : stall && view === 'basket' ? basketPage() : stall ? marketPage() : grower ? personPage(grower) : query.has('grower') ? `<section class="wrap flow">${backLink('Back to the people', `${url()}#people`)}<h1>Profile not found</h1></section>` : view === 'profile' ? profilePage() : marketPage())}</main>${footer()}`;
}
if (design) {
  render();
} else {
  import('./showcase.js').then(({ mountShowcase }) => mountShowcase(app));
}
// A cached catalog must not restore stale quantities after editing on the review page.
window.addEventListener('pageshow', event => {
  if (event.persisted && design) {
    const stored = load();
    if (data.basketDay !== stored.basketDay || allItems.some(({ id }) => (data.basket[id] || 0) !== (stored.basket[id] || 0))) location.reload();
  }
});

app.addEventListener('click', async event => {
  const review = event.target.closest('#review-booking');
  if (review && (!count() || !persist())) {
    event.preventDefault();
    if (count()) storageWarning();
  }
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.delta) {
    const stepper = button.closest('.stepper');
    const id = stepper.dataset.item;
    const n = Math.max(0, Math.min(max, (data.basket[id] || 0) + Number(button.dataset.delta)));
    data.basket[id] = n;
    const saved = persist();
    stepper.querySelector('output').value = String(n);
    const lower = stepper.querySelector('[data-delta="-1"]');
    const higher = stepper.querySelector('[data-delta="1"]');
    lower.disabled = n === 0;
    higher.disabled = n === max;
    stepper.toggleAttribute('data-empty', n === 0);
    const summary = document.querySelector('#bag-summary');
    const reviewLink = document.querySelector('#review-booking');
    if (summary) summary.textContent = bagLabel();
    if (reviewLink) {
      if (count()) reviewLink.removeAttribute('aria-disabled');
      else reviewLink.setAttribute('aria-disabled', 'true');
    }
    const item = allItems.find(i => i.id === id);
    const amount = unitLabel(n * item.size, item.unit);
    document.querySelector('#quantity-live').textContent = n ? `${item.name}: ${amount} selected.` : `${item.name} removed.`;
    const row = stepper.closest('.review-item');
    if (row && !n) {
      const group = row.closest('.review-group');
      const next = row.nextElementSibling ?? row.previousElementSibling;
      row.remove();
      if (!group.querySelector('li')) group.remove();
      if (!count()) {
        document.querySelector('.booking-checkout .booking-grid').hidden = true;
        const empty = document.querySelector('.booking-checkout .empty');
        empty.hidden = false;
        empty.querySelector('h2').focus();
      } else (next?.querySelector('[data-delta="-1"]') ?? document.querySelector('.review-group [data-delta="-1"]')).focus();
    } else {
      if (row) row.querySelector('[data-amount]').textContent = amount;
      if (button.disabled) (n === 0 ? higher : lower).focus();
    }
    if (!saved) {
      if (reviewLink) storageWarning();
      else {
        const feedback = document.querySelector('#copy-feedback, #form-feedback');
        if (feedback) feedback.textContent = 'Browser storage is unavailable. Quantities will reset when you leave this page.';
      }
    }
  } else if (button.id === 'copy-stall') {
    const status = document.querySelector('#copy-feedback');
    try { await navigator.clipboard.writeText(location.href); status.textContent = 'Stall link copied.'; }
    catch { status.textContent = 'Copy this page’s address from your browser to share the stall.'; }
  } else if (button.id === 'clear-profile') {
    data.profile = {};
    const saved = persist();
    document.querySelector('#contact-name').value = '';
    document.querySelector('#contact-mobile').value = '';
    document.querySelector('#form-feedback').textContent = saved ? 'Saved details cleared.' : 'Browser storage is unavailable. Details could not be updated.';
  }
});
function storageWarning() {
  const status = document.querySelector('#booking-storage');
  status.hidden = false;
  status.textContent = 'Allow site storage in your browser to review this demo booking.';
}
app.addEventListener('input', event => { if (event.target.matches('#contact-name, #contact-mobile')) event.target.setCustomValidity(''); });
app.addEventListener('submit', event => {
  if (event.target.id !== 'contact-form') return;
  event.preventDefault();
  const contactName = document.querySelector('#contact-name');
  const contactMobile = document.querySelector('#contact-mobile');
  const name = contactName.value.trim();
  const mobile = contactMobile.value.replace(/[\s()-]/g, '');
  if (!name) { contactName.setCustomValidity('Enter a name for pickup.'); contactName.reportValidity(); return; }
  if (!/^(?:\+91)?[6-9]\d{9}$/.test(mobile)) { contactMobile.setCustomValidity('Enter a 10-digit Indian mobile number. You can include +91.'); contactMobile.reportValidity(); return; }
  data.profile = { name, mobile };
  if (view === 'profile') { document.querySelector('#form-feedback').textContent = persist() ? 'Demo profile saved on this browser.' : 'Browser storage is unavailable. Details could not be saved.'; return; }
  const items = selected().map(i => ({ ...i, total: i.size * data.basket[i.id] }));
  if (!items.length) return;
  for (const { id } of items) delete data.basket[id];
  const saved = persist();
  render(receipt(items, name, saved));
  document.querySelector('#receipt-title').focus();
});
