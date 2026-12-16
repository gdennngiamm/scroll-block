const select = selector => document.querySelector(selector);
let limit = 10;
const play = select('#play');
const next = select('#next');
const screen = select('.screen');
const reducedMotion = typeof matchMedia === 'function'
  ? matchMedia('(prefers-reduced-motion: reduce)') : {matches:false};
let step = 0, running = false, advance, countdown;
let demoVisible = false, manuallyPaused = false;

function show(index, autoplay) {
  clearTimeout(advance);
  clearInterval(countdown);
  step = index;
  const end = step === 3;
  running = autoplay && !end;
  screen.classList.toggle('playing', running);
  screen.dataset.step = String(step);
  const strip = select('.strip');
  strip.style.transitionDuration = step === first() ? '0s' : '';
  strip.style.transform = 'translateY(-' + Math.min(step, 2) * 100 + '%)';
  strip.querySelectorAll('article').forEach((node,i) => node.setAttribute('aria-hidden', i !== step));
  select('#count').textContent = Math.min(limit, limit - 2 + step) + ' / ' + limit + (limit === 1 ? ' post' : ' posts');
  select('#pause').hidden = !end;
  select('.topline').style.visibility = end ? 'hidden' : 'visible';
  select('.track').querySelectorAll('i').forEach((el,i)=>el.classList.toggle('on',i<=step));
  play.textContent = end ? '↻' : running ? 'Ⅱ' : '▶';
  play.setAttribute('aria-label', end ? 'Replay demo' : running ? 'Pause demo' : 'Play demo');
  next.disabled = end;
  next.style.opacity = end ? '.4' : '1';
  select('#announcement').textContent = end ? 'Break started. Messages are still available.' : select('#count').textContent;
  if (end) {
    const until = Date.now() + 900000;
    select('#timer').textContent = '15:00';
    countdown = setInterval(() => {
      const seconds = Math.ceil((until - Date.now()) / 1000);
      if (seconds <= 0) return show(first(), false);
      select('#timer').textContent = [Math.floor(seconds / 60), seconds % 60]
        .map(n => String(n).padStart(2,'0')).join(':');
    }, 1000);
  } else if (running) {
    advance = setTimeout(() => show(step + 1, true), 2400);
  }
}
function replay() {
  manuallyPaused = false;
  show(first(),true);
  play.focus({preventScroll:true});
}
select('#try').onclick = () => {
  select('#demo').scrollIntoView({block:'center'});
  replay();
};
select('#replay').onclick = replay;
play.onclick = () => {
  if (step === 3) return replay();
  manuallyPaused = running;
  show(step, !running);
};
next.onclick = () => {
  if (step < 3) {
    manuallyPaused = true;
    show(step + 1, false);
  }
};
let touchY;
screen.addEventListener('touchstart', event => { touchY = event.touches[0].clientY; });
screen.addEventListener('touchend', event => {
  if (touchY - event.changedTouches[0].clientY > 50) next.click();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && running) show(step,false);
  if (!document.hidden) continueDemo();
});
function canAutoPlay() {
  return demoVisible && !document.hidden && !reducedMotion.matches;
}
function continueDemo() {
  if (!running && canAutoPlay() && !manuallyPaused && step < 3) show(step,true);
}
const observeDemo = typeof IntersectionObserver === 'function' && new IntersectionObserver(entries => {
  const entry = entries[0];
  demoVisible = Boolean(entry?.isIntersecting && entry.intersectionRatio >= .45);
  if (!demoVisible) {
    if (running) show(step,false);
    return;
  }

  continueDemo();
}, {threshold:[0,.45]});
observeDemo && observeDemo.observe(screen);
function first() { return Math.max(0, 3 - limit); }
const input = select('#limit');
function configure() {
  if (!input.validity.valid) return;
  limit = input.valueAsNumber;
  select('#headline').textContent = limit === 10 ? 'Ten posts.' : limit + (limit === 1 ? ' post.' : ' posts.');
  select('#pause p').replaceChildren('You have seen ' + limit + (limit === 1 ? ' post.' : ' posts.'), document.createElement('br'), 'Messages stay open. Back in');
  select('.track').querySelectorAll('i').forEach((bar,i) => bar.hidden = i < first());
  show(first(), false);
}
input.oninput = configure;
input.onchange = () => {
  if (!input.validity.valid) input.value = limit;
  configure();
};
configure();


/* Theme: dark is the default; the bar button switches data-theme and remembers it. */
(function(){
  var root=document.documentElement, KEY='scroll-block-theme';
  try{var saved=localStorage.getItem(KEY); if(saved==='light'||saved==='dark'){root.setAttribute('data-theme',saved);} }catch(e){}
  function sync(btn){btn.setAttribute('aria-pressed', root.getAttribute('data-theme')==='light'?'true':'false');}
  Array.prototype.forEach.call(document.querySelectorAll('.theme-toggle'), function(btn){
    sync(btn);
    btn.addEventListener('click', function(){
      var next = root.getAttribute('data-theme')==='light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try{localStorage.setItem(KEY, next);}catch(e){}
      sync(btn);
    });
  });
})();
