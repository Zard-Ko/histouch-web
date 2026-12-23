'use strict';
const modal = document.querySelector('dialog');
const view = modal.querySelector('img');
let gallery = [], position = 0;
function showPhoto(i) {
  position = (i + gallery.length) % gallery.length;
  const image = gallery[position].querySelector('img');
  view.src = image.src;
  view.alt = image.alt;
}
document.querySelectorAll('.shot').forEach(button => {
  button.onclick = () => {
    gallery = Array.from(button.parentElement.querySelectorAll('.shot'));
    showPhoto(gallery.indexOf(button));
    modal.showModal();
  };
});
modal.querySelector('.close').onclick = () => modal.close();
modal.onclick = e => { if (e.target === modal) modal.close(); };
modal.querySelector('.prev').onclick = () => showPhoto(position - 1);
modal.querySelector('.next').onclick = () => showPhoto(position + 1);
modal.onkeydown = e => {
  if (e.key === 'ArrowLeft') showPhoto(position - 1);
  if (e.key === 'ArrowRight') showPhoto(position + 1);
};
const more = document.querySelector('.more');
if (more) more.onclick = () => {
  document.querySelector('.limited').classList.remove('limited');
  more.remove();
};
const current = document.querySelector('.heading a[aria-current]');
if (current) current.parentElement.scrollLeft = Math.max(0,current.offsetLeft - 70);

function startSlider(box) {
  const track = box.querySelector('.track');
  const windowEl = box.querySelector('.window');
  const play = box.querySelector('[data-play]');
  const counter = box.querySelector('output');
  const count = track.children.length;
  if (count < 2) {
    box.querySelector('[data-next]').disabled = true;
    box.querySelector('[data-back]').disabled = true;
    play.disabled = true;
    return;
  }
  let first = 0, busy = false, paused = false, timer;
  function schedule() {
    clearInterval(timer);
    if (!paused) timer = setInterval(() => {
      if (!document.hidden && !modal.open) move(1);
    }, 3000);
  }
  function move(direction) {
    if (busy) return;
    busy = true;
    const forward = direction === 1;
    const shift = 'translateX(-' + track.firstElementChild.getBoundingClientRect().width + 'px)';
    if (!forward) track.prepend(track.lastElementChild);
    function finish() {
      if (forward) track.append(track.firstElementChild);
      first = (first + direction + count) % count;
      counter.textContent = String(first + 1).padStart(2,'0') + ' / ' + count;
      busy = false;
    }
    if (!track.animate) return finish();
    const frames = [{transform:'translateX(0px)'},{transform:shift}];
    const animation = track.animate(forward ? frames : frames.reverse(), {
      duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 520,
      easing: 'cubic-bezier(.25,.7,.25,1)'
    });
    animation.onfinish = animation.oncancel = finish;
  }
  function step(direction) { move(direction); schedule(); }
  box.querySelector('[data-next]').onclick = () => step(1);
  box.querySelector('[data-back]').onclick = () => step(-1);
  play.onclick = () => {
    paused = !paused;
    play.textContent = paused ? '▶' : 'Ⅱ';
    play.setAttribute('aria-label',paused ? '자동 재생 시작' : '자동 재생 일시 정지');
    schedule();
  };
  let start, suppressClick = false;
  windowEl.onpointerdown = e => {
    start = e.clientX;
    suppressClick = false;
  };
  windowEl.onpointercancel = () => { start = undefined; };
  windowEl.onpointerup = e => {
    if (start !== undefined && Math.abs(e.clientX - start) > 36) {
      suppressClick = true;
      step(e.clientX < start ? 1 : -1);
    }
    start = undefined;
  };
  windowEl.addEventListener('click',e => {
    if (suppressClick) {e.stopPropagation(); suppressClick = false;}
  },true);
  schedule();
}
document.querySelectorAll('.carousel').forEach(startSlider);
