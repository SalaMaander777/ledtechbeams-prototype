const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const header = $('header');
const menu = $('.burger');

function setMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => setMenu(!header.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove('waiting');
        observer.unobserve(entry.target);
      }
    }
  }, {rootMargin:'0px 0px 35px'});
  $$('[data-reveal]').forEach(el => {
    el.classList.add('waiting');
    observer.observe(el);
  });
}

const quote = $('#quote');
const form = $('form', quote);
const draft = $('#draft');
const service = $('#service');
const copy = $('.copy-text');
function showForm(show) {
  form.hidden = !show;
  draft.hidden = show;
  copy.textContent = 'Скопировать текст';
  quote.scrollTop = 0;
}
function openQuote(selected) {
  if (selected) {
    service.value = selected;
    $('#symptom').selectedIndex = 5;
    $('#advice').textContent = '';
  }
  if (!service.selectedIndex) recommend();
  showForm(true);
  quote.showModal();
}
$$('[data-quote]').forEach(button => button.onclick = () => openQuote());
form.onsubmit = event => {
  event.preventDefault();
  const car = $('#auto').value.trim();
  const note = $('#note').value.trim();
  const text = ['Здравствуйте! Хочу узнать стоимость работ.', car, symptom.selectedIndex===5 ? "" : symptom.value, service.value, note].filter(Boolean).join('\n');
  $('.message').textContent = text;
  $('.telegram').href = 'https://t.me/ledtechbeams?text=' + encodeURIComponent(text);
  $('.email').href = 'mailto:ledtechbeams@yandex.ru?subject=' + encodeURIComponent('Расчёт стоимости — ' + car) + '&body=' + encodeURIComponent(text);
  showForm(false);
  $('.telegram').focus();
};
$('.edit').onclick = () => {
  showForm(true);
  $('#auto').focus();
};
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText($('.message').textContent);
    copy.textContent = 'Скопировано';
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('.message'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    copy.textContent = 'Скопируйте выделенное';
  }
};

const photo = $('.service-photo');
const items = $$('.services details');
let photoVersion = 0;
items.forEach(item => {
  const label = $('summary', item).textContent;
  service.add(new Option(label, label));
  const action = document.createElement('button');
  action.className = 'text-link';
  action.textContent = 'Узнать стоимость';
  action.onclick = () => openQuote(label);
  item.append(action);
  item.ontoggle = async () => {
    if (!item.open) return;
    items.forEach(other => { if (other !== item) other.open = false });
    if (!photo.offsetWidth) return;
    const version = ++photoVersion;
    const image = new Image();
    image.alt = 'Фотография из студии LEDTECHBEAMS';
    image.src = '../assets/' + item.dataset.img + '.webp';
    try { await image.decode() } catch { return }
    if (photoVersion !== version) return;
    const old = photo.lastElementChild;
    photo.append(image);
    if (!reduced.matches) {
      await image.animate([{opacity:0},{opacity:1}], {duration:430,easing:'ease-out'}).finished;
    }
    old.remove();
  };
});

const rail = $('.rail');
const shots = $$('.shot');
const viewer = $('#viewer');
let index = 0;
function advanceRail(dir) {
  const step = shots[1].offsetLeft - shots[0].offsetLeft;
  const end = rail.scrollWidth - rail.clientWidth;
  let left = (Math.round(rail.scrollLeft / step) + dir) * step;
  if (dir === 1 && rail.scrollLeft >= end - 2) left = 0;
  if (dir === -1 && rail.scrollLeft <= 2) left = end;
  rail.scrollTo({left, behavior:reduced.matches ? 'instant' : 'smooth'});
}
function showImage(i) {
  index = (i + shots.length) % shots.length;
  const shot = shots[index];
  const target = $('img', viewer);
  target.src = $('img', shot).src;
  target.alt = $('img', shot).alt;
  $('strong', viewer).textContent = shot.textContent;
  if (!viewer.open) viewer.showModal();
  if (!reduced.matches) target.animate([{opacity:.4},{opacity:1}],{duration:300});
}
shots.forEach((shot, i) => shot.onclick = () => showImage(i));
for (const [dir, name] of [[-1, '.prev'], [1, '.next']]) {
  $(name, $('.gallery')).onclick = () => advanceRail(dir);
  $(name, viewer).onclick = () => showImage(index + dir);
}
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') showImage(index - 1);
  if (event.key === 'ArrowRight') showImage(index + 1);
};
let startX;
viewer.ontouchstart = e => startX = e.touches[0].clientX;
viewer.ontouchend = e => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 55) showImage(index - Math.sign(dx));
};
$$('dialog').forEach(dialog => {
  $('.close', dialog).onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const {left, right, top, bottom} = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  });
});

const symptom = $('#symptom');
function recommend(){
 const [choice, text] = [
 [0,'Сначала стоит проверить тип штатной оптики. Для рефлекторных фар можно подобрать линзы, для линзованных — замену модуля.'],
 [5,'Начните с проверки герметичности корпуса и состояния швов.'],
 [6,'Если помутнение снаружи, обсудите полировку. Если внутри, потребуется осмотр фары.'],
 [3,'Для защиты прозрачных стёкол подойдёт полиуретановая плёнка.'],
 [4,'Приложите к сообщению фотографии корпуса, стёкол и креплений.'],
 [0,'Опишите задачу в комментарии.']
 ][symptom.selectedIndex];
 service.selectedIndex=choice;
 $('#advice').textContent=text;
}
symptom.onchange=recommend;

const compare=$('.compare'), slider=$('input',compare), grip=$('.divider span',compare);
const choices=$$('.choices button');
let sweep=0;
function paintCut(value){
 compare.style.setProperty('--cut',value+'%');
 compare.style.setProperty('--position',value+'cqw');
 grip.style.left='clamp(calc(var(--grip) + 6px - '+value+'cqw),1px,calc('+(100-value)+'cqw - var(--grip) - 6px))';
}
function setComparison(value,animate){
 cancelAnimationFrame(sweep);
 const from=parseFloat(compare.style.getPropertyValue('--cut')||'50');
 slider.value=value;
 slider.setAttribute('aria-valuetext',value+'% тёплого света, '+(100-value)+'% холодного');
 choices.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===(value===100?0:value===0?2:1))));
 if(!animate||reduced.matches||from===value){paintCut(value);return}
 const start=performance.now();
 function step(now){
  const t=Math.min(1,Math.max(0,(now-start)/420));
  paintCut(from+(value-from)*(1-Math.pow(1-t,3)));
  if(t<1)sweep=requestAnimationFrame(step);
 }
 sweep=requestAnimationFrame(step);
}
slider.oninput=()=>setComparison(+slider.value,false);
choices.forEach((button,i)=>button.onclick=()=>setComparison([100,50,0][i],true));
setComparison(+slider.value,false);
const scene=$('.scene'), night=$('#night'), lab=$('.lab'), screenBox=$('.screen');
function select(group,index){
 $$(group+' button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(index===i)));
}
$$('.modes button').forEach((btn,i)=>btn.onclick=()=>{
 scene.dataset.mode=i;
 select('.modes',i);
});
if(!reduced.matches){
 scene.dataset.mode=0;
 setTimeout(()=>{scene.dataset.mode=$$('.modes button').findIndex(btn=>btn.ariaPressed==='true')},650);
}
let model, part=0;
const detailsText=[
 'Выберите деталь, чтобы разобрать модуль.',
 'Трёхдюймовая линза проецирует свет на дорогу. Механическая шторка задаёт границу ближнего света.',
 'На плате 11 светодиодов и датчик температуры. Первичная оптика направляет свет вперёд без отражателя.',
 'Рёбра радиатора увеличивают площадь теплоотдачи. Вентилятор прогоняет воздух между ними.'
];
select('.parts',0);
$$('.parts button').forEach((btn,i)=>btn.onclick=()=>{
 part=i;
 select('.parts',i);
 $('.description').textContent=detailsText[i];
 model?.choose(i);
});
const clamp=x=>Math.min(1,Math.max(0,x));
// Smooth the camera only. The document and anchor links scroll natively.
const title=$('.title'), dock=$('.dock'), moduleBox=$('.model');
const compact=matchMedia('(pointer:coarse), (max-width: 800px)');
const smooth=x=>{const v=clamp(x); return v*v*(3-2*v)};
let distance, rise, position, target, frame=0, lastTime=0, active, solid;
function draw(p){
 const enter=reduced.matches?Number(p>.5):smooth((p-.37)/.30);
 const showLab=enter>.55;
 if(active!==showLab){
  active=showLab;
  lab.style.pointerEvents=active?'auto':'none';
  night.inert=active;
  lab.inert=!active;
 }
 // Reuse the existing WebGL frame. Only direct interactions need a new render.
 if(enter>0){
  const approach=reduced.matches?0:1-smooth((p-.37)/.63);
  moduleBox.style.transform=approach
    ? 'scale('+(1+approach*(compact.matches ? .29 : .54))+') rotate('+(-9*approach)+'deg)'
    : 'none';
 }
 if(enter<1){
  const zoom=reduced.matches?0:smooth(p/.70);
  const scale=1+(compact.matches?2.1:3.8)*zoom*zoom;
  scene.style.transform='translate3d('+(-17.58*zoom)+'%,'+(-rise*zoom)+'px,0) scale('+scale+')';
  title.style.opacity=dock.style.opacity=reduced.matches?1:1-smooth(p/.32);
 }
 night.style.opacity=1-enter;
 lab.style.opacity=enter;
}
function tick(now){
 frame=0;
 const elapsed=lastTime?Math.min(40,now-lastTime):16;
 lastTime=now;
 const delta=target-position;
 // Time-based smoothing behaves consistently on 60 Hz and 120 Hz displays.
 if(reduced.matches || Math.abs(delta)<.0006 || scrollY>distance+rise*8.55){
  position=target;
 }else{
  position+=delta*(1-Math.exp(-elapsed/(compact.matches?52:78)));
  frame=requestAnimationFrame(tick);
 }
 draw(position);
}
function track(){
 const y=scrollY;
 if(solid!==(y>50)){
  solid=y>50;
  header.classList.toggle('solid',solid);
 }
 target=clamp(y/distance);
 if(!frame && target!==position){
  lastTime=0;
  frame=requestAnimationFrame(tick);
 }
}
function measure(){
 const height=screenBox.offsetHeight;
 distance=Math.max(1,$('#top').offsetHeight-height);
 rise=.117*height;
 if(frame)cancelAnimationFrame(frame);
 frame=0;
 position=clamp(scrollY/distance);
 track();
 draw(position);
}
addEventListener('scroll',track,{passive:true});
new ResizeObserver(measure).observe(screenBox);
reduced.addEventListener('change',measure);
measure();
import('./optics.js?v=2').then(({build})=>{
 model=build($('.model'),reduced);
 model.choose(part);

}).catch(()=>{
 const img=$('.model img');
 const renderView=()=>{ img.src=part?'open.webp':'closed.webp'; img.alt=part?'Схема деталей модуля':'Модуль в сборе' };
 model={choose:renderView};
 renderView();
 $('.lab small').textContent='Упрощённая схема модуля';
 $('.description').textContent='Выберите деталь, чтобы узнать её назначение.';
});
