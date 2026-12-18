'use strict';
const tabs = [...document.querySelectorAll('[role="tab"]')];
function activateTab(tab, focus = false) {
  for (const item of tabs) {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  }
  if (focus) tab.focus();
}
for (const tab of tabs) {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', event => {
    let index = tabs.indexOf(tab);
    if (event.key === 'ArrowRight') index = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') index = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') index = 0;
    else if (event.key === 'End') index = tabs.length - 1;
    else return;
    event.preventDefault();
    activateTab(tabs[index], true);
  });
}

const menu = document.querySelector('.menu');
const nav = document.getElementById('nav');
function showMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => {
  showMenu(!nav.classList.contains('open'));
  if (nav.classList.contains('open')) nav.querySelector('a').focus({preventScroll: true});
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) showMenu(false);
});
window.matchMedia('(max-width: 960px)').addEventListener('change', () => showMenu(false));

const player = document.querySelector('.listen');
const sample = player.querySelector('audio');
const control = player.querySelector('button');
const name = control.querySelector('.sample-text span');
const timer = control.querySelector('small');
const ring = control.querySelector('.progress');
const errorMessage = player.querySelector('.error');
const ja = document.documentElement.lang === 'ja';
const playLabel = control.getAttribute('aria-label');
const initialName = name.textContent;
function updatePlayer() {
  const playing = !sample.paused && !sample.ended && !sample.error;
  const elapsed = sample.ended ? 0 : sample.currentTime;
  const remaining = Math.max(0, Math.ceil(30 - elapsed));
  player.classList.toggle('playing', playing);
  control.setAttribute('aria-label', playing ? (ja ? '試聴を一時停止' : 'Pause sample') :
    elapsed > 0 ? (ja ? '試聴を再開' : 'Resume sample') : playLabel);
  name.textContent = playing ? (ja ? '一時停止' : 'Pause') :
    elapsed > 0 ? (ja ? '再開する' : 'Resume') : initialName;
  timer.textContent = '0:' + String(remaining).padStart(2, '0');
  ring.style.strokeDashoffset = 100 * (1 - elapsed / 30);
}
function handleError() {
  errorMessage.textContent = ja ? '試聴できません。もう一度お試しください。' : 'Could not play the sample. Try again.';
  updatePlayer();
}
control.addEventListener('click', async () => {
  if (!sample.paused) {
    sample.pause();
    return;
  }
  errorMessage.textContent = '';
  if (sample.error) sample.load();
  if (sample.ended) sample.currentTime = 0;
  try { await sample.play(); }
  catch (err) { if (err.name !== 'AbortError') handleError(); }
});
for (const event of ['playing', 'pause', 'timeupdate', 'ended']) {
  sample.addEventListener(event, updatePlayer);
}
sample.addEventListener('error', handleError);
window.addEventListener('pagehide', () => sample.pause());
document.addEventListener('visibilitychange', () => { if (document.hidden) sample.pause(); });
sample.controls = false;
control.hidden = false;
