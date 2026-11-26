// ===== Fill these in =====
const contacts = {
  telegram: 'https://t.me/outofmybody005',
  tiktok: 'https://www.tiktok.com/@yngtwizzy00'
};

// Web3Forms access key (web3forms.com). Requests from the form go to your email,
// the address itself never appears on the site.
const FORM_KEY = '2a23a036-d979-4f74-bdb6-96545b0f015d';

const edits = [
  { title: 'FØURS', artist: 'Edit', file: 'fours', length: '0:13' },
  { title: 'skuffir', artist: 'Yeat', file: 'skuffir', length: '0:14', flashing: true },
  { title: 'scrape', artist: 'Ken Carson', file: 'scrape', length: '0:18', flashing: true },
  { title: 'Double', artist: 'Yeat', file: 'double', length: '0:15' },
  { title: 'possesion', artist: 'Edit', file: 'possesion', length: '0:13', flashing: true }
];

// ===== Hero: timecode + reduced motion =====
const heroVideo = document.querySelector('#hero-video');
const timecode = document.querySelector('#timecode');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = (n) => String(n).padStart(2, '0');

if (reduceMotion) {
  heroVideo.removeAttribute('autoplay');
  heroVideo.pause();
} else {
  const tick = () => {
    const t = heroVideo.currentTime || 0;
    timecode.textContent = `00:00:${pad(Math.floor(t))}:${pad(Math.floor((t % 1) * 30))}`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// big name always fills the full width
const heroName = document.querySelector('.hero-name');
const heroSpan = heroName.querySelector('span');
function fitName() {
  heroSpan.style.display = 'inline-block';
  heroName.style.fontSize = '100px';
  const ratio = heroName.clientWidth / heroSpan.scrollWidth;
  heroName.style.fontSize = `${Math.floor(100 * ratio * 0.995)}px`;
  heroSpan.style.display = 'block';
}
document.fonts.ready.then(fitName);
window.addEventListener('resize', fitName);

// ===== Work grid =====
const grid = document.querySelector('#work-grid');
const dialog = document.querySelector('#player');
const video = document.querySelector('#edit-video');
const playerTitle = document.querySelector('#player-title');
const playerWarning = document.querySelector('#player-warning');
const playerError = document.querySelector('#player-error');
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
let activeButton;

document.querySelector('#work-count').textContent = `${pad(edits.length)} edits`;

function openEdit(edit, button) {
  activeButton = button;
  playerTitle.textContent = edit.artist === 'Edit' ? edit.title : `${edit.artist} — ${edit.title}`;
  playerWarning.hidden = !edit.flashing;
  playerError.hidden = true;
  video.poster = `assets/${edit.file}.webp`;
  video.src = `assets/${edit.file}.mp4`;
  dialog.showModal();
  if (!edit.flashing) video.play().catch(() => {});
}

edits.forEach((edit, i) => {
  const card = document.createElement('article');
  card.className = 'work-card';
  card.innerHTML = `
    <button class="work-btn" type="button" aria-haspopup="dialog">
      <span class="work-media">
        <img src="assets/${edit.file}.webp" alt="" loading="lazy" decoding="async">
        ${edit.flashing ? '<span class="work-tag warn">⚠ Flashing</span>' : `<span class="work-tag">${edit.length}</span>`}
        <span class="work-play" aria-hidden="true">▶ Play</span>
      </span>
      <span class="work-meta">
        <span class="label">${pad(i + 1)}</span>
        <span>
          <span class="work-title"></span>
          <span class="label work-artist"></span>
        </span>
        <span class="label">${edit.length}</span>
      </span>
    </button>`;
  card.querySelector('.work-title').textContent = edit.title;
  card.querySelector('.work-artist').textContent = edit.artist;
  const button = card.querySelector('.work-btn');
  button.setAttribute('aria-label', `Play ${edit.artist} — ${edit.title}`);
  button.addEventListener('click', () => openEdit(edit, button));

  // muted hover preview (desktop only, never for flashing edits)
  if (canHover && !edit.flashing && !reduceMotion) {
    let preview;
    button.addEventListener('mouseenter', () => {
      if (!preview) {
        preview = document.createElement('video');
        preview.src = `assets/${edit.file}.mp4`;
        preview.muted = true;
        preview.loop = true;
        preview.playsInline = true;
        preview.setAttribute('aria-hidden', 'true');
        card.querySelector('.work-media').prepend(preview);
      }
      preview.play().then(() => button.classList.add('previewing')).catch(() => {});
    });
    button.addEventListener('mouseleave', () => {
      button.classList.remove('previewing');
      preview?.pause();
    });
  }
  grid.append(card);
});

document.querySelector('#close-player').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  video.pause();
  video.removeAttribute('src');
  video.load();
  activeButton?.focus({ preventScroll: true });
});
video.addEventListener('error', () => { if (dialog.open) playerError.hidden = false; });

// ===== Contacts =====
const contactLinks = document.querySelector('#contact-links');
[['Telegram', contacts.telegram], ['TikTok DM', contacts.tiktok]].forEach(([label, href], i) => {
  const link = document.createElement('a');
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener';
  link.className = `btn ${i === 0 ? 'btn-solid' : 'btn-ghost'}`;
  link.innerHTML = `${label} <span aria-hidden="true">↗</span>`;
  contactLinks.append(link);
});

// ===== Order form =====
const form = document.querySelector('#order-form');
const formStatus = document.querySelector('#form-status');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!form.elements.name.value.trim() || !form.elements.contact.value.trim()) {
    formStatus.textContent = 'Add your name and where I can reply.';
    return;
  }
  if (!FORM_KEY) {
    formStatus.textContent = 'Form is not connected yet — message me on Telegram for now.';
    return;
  }
  const submit = form.querySelector('.form-submit');
  submit.disabled = true;
  formStatus.textContent = 'Sending…';
  const data = Object.fromEntries(new FormData(form));
  data.access_key = FORM_KEY;
  data.subject = `New edit request — ${data.name}`;
  data.from_name = 'YNGTWIZZY00 site';
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contact.trim())) data.replyto = data.contact.trim();
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data)
    });
    const out = await res.json();
    if (!out.success) throw new Error();
    form.reset();
    formStatus.textContent = 'Sent ✓ I’ll get back to you soon.';
  } catch {
    formStatus.textContent = 'Couldn’t send. Please message me on Telegram.';
  } finally {
    submit.disabled = false;
  }
});
