'use strict';
const $ = selector => document.querySelector(selector);
document.documentElement.classList.add('js');

const toggle = $('.toggle');
const nav = $('#nav');
const narrow = matchMedia('(max-width: 900px)');
function menu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
function fitMenu() {
  toggle.hidden = !narrow.matches;
  menu(false);
}
fitMenu();
narrow.addEventListener('change', fitMenu);
toggle.onclick = () => menu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
$('header').addEventListener('focusout', event => {
  if (!$('header').contains(event.relatedTarget)) menu(false);
});

// A scroll event updates the requested time. Only one seek runs at a time.
const reel = $('.reel');
const stage = $('.stage');
const video = $('video');
const listen = $('#listen');
const strip = $('.strip');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing = false, target = 0, queued = false, broken = false;
function loadScene() {
  if (!video.hasAttribute('src')) {
    video.preload = 'auto';
    video.src = 'assets/swinki.mp4';
  }
}
function showProgress(ratio) {
  strip.style.setProperty('--played', (100 * ratio) + '%');
  $('#time').textContent = '0:0' + Math.floor(5 * ratio);
}
function seek() {
  if (!playing && !video.seeking && video.readyState >= 1 && Number.isFinite(video.duration)) {
    const time = target * Math.max(0, video.duration - 0.06);
    if (Math.abs(video.currentTime - time) > 0.025) video.currentTime = time;
  }
}
function stopScene() {
  playing = false;
  video.pause();
  video.muted = true;
  listen.setAttribute('aria-pressed', 'false');
  $('#listen b').textContent = 'Posłuchaj';
  showProgress(target);
  seek();
}
function syncScroll() {
  queued = false;
  const box = reel.getBoundingClientRect();
  const header = $('header').offsetHeight;
  const distance = Math.max(1, box.height - stage.offsetHeight);
  target = reduced.matches ? 0 : Math.max(0, Math.min(1, (header - box.top) / distance));
  if (playing && (box.bottom < header || box.top > innerHeight)) stopScene();
  if (!playing) {
    showProgress(target);
    seek();
  }
}
function onScroll() {
  if (!queued) requestAnimationFrame(syncScroll);
  queued = true;
}
function configureScene() {
  if (playing) stopScene();
  const scrub = !reduced.matches && !broken;
  reel.classList.toggle('scrub', scrub);
  strip.hidden = !scrub;
  listen.hidden = broken;
  if (scrub) loadScene();
  syncScroll();
}
video.addEventListener('loadedmetadata', syncScroll);
video.addEventListener('loadeddata', () => video.classList.add('ready'));
video.addEventListener('seeked', seek);
video.addEventListener('timeupdate', () => {
  if (playing && video.duration) showProgress(video.currentTime / video.duration);
});
video.addEventListener('ended', stopScene);
video.addEventListener('error', () => {
  video.classList.remove('ready');
  broken = true;
  configureScene();
  $('#sound-status').textContent = 'Nie udało się załadować filmu.';
});
listen.onclick = async () => {
  if (playing) return stopScene();
  loadScene();
  playing = true;
  video.muted = false;
  video.currentTime = 0;
  listen.setAttribute('aria-pressed', 'true');
  $('#listen b').textContent = 'Zatrzymaj';
  $('#sound-status').textContent = '';
  try {
    await video.play();
  } catch (error) {
    if (playing) {
      stopScene();
      $('#sound-status').textContent = 'Nie udało się odtworzyć filmu. Spróbuj ponownie.';
    }
  }
};
window.addEventListener('scroll', onScroll, {passive: true});
window.addEventListener('resize', onScroll);
reduced.addEventListener('change', configureScene);
configureScene();

const calc = $('.calc');
const goal = $('#goal');
const number = new Intl.NumberFormat('pl-PL', {maximumFractionDigits: 2});
const inZloty = cents => number.format(cents / 100) + ' zł';
const inDays = days => number.format(days) + (days === 1 ? ' dzień' : ' dni');

function calculate() {
  const daily = $('#daily').valueAsNumber * 100;
  const days = $('#days').valueAsNumber;
  const saved = daily * days;
  $('output[for=daily]').textContent = inZloty(daily);
  $('output[for=days]').textContent = days;
  $('#daily').setAttribute('aria-valuetext', inZloty(daily));
  $('#days').setAttribute('aria-valuetext', inDays(days));
  $('#saved').textContent = inZloty(saved);
  $('#saved').classList.toggle('long', saved >= 1000000);
  const bar = $('progress');
  bar.hidden = !goal.validity.valid;
  if (!goal.validity.valid) {
    $('#missing').textContent = '—';
    $('#duration').textContent = '—';
    $('#verdict').textContent = 'Wpisz cel od 0,01 do 999 999 zł z dokładnością do grosza.';
    return;
  }
  // Compute in grosze so a fraction of a złoty cannot get rounded away.
  const target = Math.round(goal.valueAsNumber * 100);
  const remaining = Math.max(0, target - saved);
  const needed = Math.ceil(target / daily);
  bar.value = Math.min(100, 100 * saved / target);
  $('#missing').textContent = inZloty(remaining);
  $('#duration').textContent = inDays(needed);
  $('#verdict').textContent = remaining > 0
    ? 'Po tym czasie wystarczy odkładać jeszcze przez ' + inDays(needed - days) + '.'
    : saved === target ? 'Cel osiągnięty co do grosza!'
    : 'Cel osiągnięty! Na kolejne marzenie zostaje ' + inZloty(saved - target) + '.';
}
calc.addEventListener('input', calculate);
calc.addEventListener('reset', () => requestAnimationFrame(calculate));
calc.onsubmit = event => event.preventDefault();
calculate();

// The draft stays in this browser until the visitor chooses how to use it.
const letter = $('#letter');
const statusText = $('#letter small');
letter.hidden = false;
function draft() {
  return $('#message').value.trim() + '\n\n' + $('#name').value.trim();
}
for (const field of [$('#message'), $('#name')]) {
  field.oninput = () => {
    field.setCustomValidity(field.value.trim() ? '' : 'Wpisz treść.');
    statusText.textContent = 'Wiadomość wyślesz samodzielnie w swojej aplikacji pocztowej.';
  };
}
letter.onsubmit = event => {
  event.preventDefault();
  location.href = 'mailto:tomasz.jader@gmail.com?subject=BalconyPig&body=' + encodeURIComponent(draft());
};
$('#copy').onclick = async () => {
  if (!letter.reportValidity()) return;
  try {
    await navigator.clipboard.writeText(draft());
    statusText.textContent = 'Skopiowano wiadomość z podpisem.';
  } catch {
    $('#message').select();
    statusText.textContent = 'Zaznaczyliśmy treść bez podpisu. Skopiuj ją ręcznie.';
  }
};
