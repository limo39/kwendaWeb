/* ═══════════════════════════════════════════════════
   KWENDA — main.js
   Handles: nav scroll, mobile menu, fade-in observer,
            tab switching, hero typing animation
   ═══════════════════════════════════════════════════ */

'use strict';

/* ── 1. Nav scroll effect ── */
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ── 2. Mobile burger ── */
const burger    = document.getElementById('burger');
const navLinks  = document.querySelector('.nav__links');

burger.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(open));
  // Animate hamburger → X
  const spans = burger.querySelectorAll('span');
  if (open) {
    spans[0].style.transform = 'translateY(7px) rotate(45deg)';
    spans[1].style.opacity   = '0';
    spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
  } else {
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }
});

// Close on nav link click (mobile)
navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  });
});

/* ── 3. Intersection Observer (fade-up) ── */
const observer = new IntersectionObserver(
  (entries) => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } }),
  { threshold: 0.12 }
);
document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

/* ── 4. Syntax tabs ── */
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const key = tab.dataset.tab;

    // Deactivate all tabs & panels
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.syntax__panel').forEach(p => p.classList.remove('active'));

    // Activate selected
    tab.classList.add('active');
    const panel = document.getElementById('tab-' + key);
    if (panel) panel.classList.add('active');
  });
});

/* ── 5. Hero typing animation ── */
const demoCode   = document.getElementById('demo-code');
const outputText = document.getElementById('output-text');

const codeLines = [
  { text: '# Karibu kwenye Kwenda!', cls: 'cmt' },
  { text: '' },
  { text: 'kazi ', cls: 'kw', next: [
    { text: 'salamu', cls: 'fn' },
    { text: '(' },
    { text: 'maneno ', cls: 'type' },
    { text: 'jina) {' },
  ]},
  { text: '    ' },
  { text: 'andika', cls: 'kw', indent: true, next: [
    { text: '("Habari, " + jina + "!")' },
  ]},
  { text: '}' },
  { text: '' },
  { text: 'kazi ', cls: 'kw', next: [
    { text: 'kuu', cls: 'fn' },
    { text: '() {' },
  ]},
  { text: '    ' },
  { text: 'maneno ', cls: 'type', indent: true, next: [
    { text: 'jina = ', },
    { text: '"Amina"', cls: 'str' },
  ]},
  { text: '    salamu(jina)', indent: true },
  { text: '}' },
];

// Build the full HTML string we'll type out character-by-character
function buildHtml(lines) {
  const segments = [];

  segments.push({ text: '# Karibu kwenye Kwenda!\n', cls: 'cmt' });
  segments.push({ text: '\n' });
  segments.push({ text: 'kazi ',   cls: 'kw'   });
  segments.push({ text: 'salamu', cls: 'fn'   });
  segments.push({ text: '(' });
  segments.push({ text: 'maneno ', cls: 'type' });
  segments.push({ text: 'jina) {\n' });
  segments.push({ text: '    ' });
  segments.push({ text: 'andika', cls: 'kw'   });
  segments.push({ text: '(' });
  segments.push({ text: '"Habari, " + jina + "!"', cls: 'str' });
  segments.push({ text: ')\n' });
  segments.push({ text: '}\n\n' });
  segments.push({ text: 'kazi ',   cls: 'kw'   });
  segments.push({ text: 'kuu',    cls: 'fn'   });
  segments.push({ text: '() {\n' });
  segments.push({ text: '    ' });
  segments.push({ text: 'maneno ', cls: 'type' });
  segments.push({ text: 'jina = ' });
  segments.push({ text: '"Amina"', cls: 'str'  });
  segments.push({ text: '\n    salamu(jina)\n' });
  segments.push({ text: '}' });

  return segments;
}

const segments = buildHtml();

// Flatten into characters with metadata
const chars = [];
for (const seg of segments) {
  for (const ch of seg.text) {
    chars.push({ char: ch, cls: seg.cls || null });
  }
}

let idx = 0;
let rendered = [];

function typeChar() {
  if (idx >= chars.length) {
    // Done typing — show output
    demoCode.classList.remove('cursor');
    setTimeout(showOutput, 400);
    return;
  }

  const { char, cls } = chars[idx];
  rendered.push({ char, cls });
  idx++;

  // Rebuild innerHTML from rendered segments
  demoCode.innerHTML = buildRenderedHtml(rendered);
  demoCode.classList.add('cursor');

  const delay = char === '\n' ? 30 : (char === ' ' ? 20 : Math.random() * 35 + 18);
  setTimeout(typeChar, delay);
}

function buildRenderedHtml(chars) {
  let html = '';
  let i = 0;
  while (i < chars.length) {
    const { char, cls } = chars[i];
    if (cls) {
      // Collect run of same class
      let run = char;
      let j = i + 1;
      while (j < chars.length && chars[j].cls === cls) {
        run += chars[j].char;
        j++;
      }
      html += `<span class="${cls}">${escHtml(run)}</span>`;
      i = j;
    } else {
      html += escHtml(char);
      i++;
    }
  }
  return html;
}

function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function showOutput() {
  const msg = '→  Habari, Amina!';
  let i = 0;
  function typeOut() {
    if (i <= msg.length) {
      outputText.textContent = msg.slice(0, i);
      i++;
      setTimeout(typeOut, 45);
    }
  }
  typeOut();
}

// Start typing after a short delay (page load)
setTimeout(typeChar, 900);

/* ── 6. Smooth scroll for anchor links ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const offset = nav.offsetHeight + 12;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ── 7. Keyword table — highlight row on hover ── */
document.querySelectorAll('.kw-table tbody tr').forEach(row => {
  row.addEventListener('mouseenter', () => row.style.background = 'var(--surface)');
  row.addEventListener('mouseleave', () => row.style.background = '');
});
