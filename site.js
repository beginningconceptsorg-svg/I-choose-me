import { editorial } from './editorial.js';
import { shop, cartCount } from './shop.js';

const main = document.querySelector('#main');
const menu = document.querySelector('#menu');
const sheet = document.querySelector('#menusheet');
const aliases = {about:'story',books:'book',reflection:'journal',inspiration:'affirmations',collection:'shop',connect:'story'};
const titles = {home:'The art of self-nurturing',story:'Our story',book:'Self-nurturing thoughts: 7 times 7',sanctuary:'The Sanctuary',journey:'49-day journey',journal:'Reflection room',affirmations:'Affirmation studio',shop:'The collection',product:'The collection',cart:'Shopping bag',checkout:'Demonstration checkout',wishlist:'Wishlist'};

function setMenu(open) {
  sheet.hidden = !open;
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menu.onclick = () => setMenu(sheet.hidden);
sheet.onclick = () => setMenu(false);
document.addEventListener('click', event => { if(!event.target.closest('.mast')) setMenu(false); });
document.addEventListener('keydown', event => {
  if(event.key === 'Escape' && !sheet.hidden){setMenu(false); menu.focus();}
});
function updateBag() {
  const count = cartCount();
  const badge = document.querySelector('.bag-count');
  badge.textContent = count;
  badge.hidden = !count;
  document.querySelector('.bag-link').setAttribute('aria-label','Shopping bag, '+count+' items');
}
window.addEventListener('cartchange',updateBag);
window.addEventListener('storage',updateBag);
updateBag();

let cleanup, revision = 0;
const styles = new Map();
function loadCSS(name) {
  if(!styles.has(name)) styles.set(name,new Promise(resolve => {
    const link = document.createElement('link');
    link.rel='stylesheet'; link.href=name+'.css'; link.onload=resolve; link.onerror=resolve;
    document.head.append(link);
  }));
  return styles.get(name);
}
async function render() {
  const ticket=++revision;
  let path=location.hash.slice(1).replace(/^\//,'') || 'home';
  path=aliases[path] || path;
  let group=path.split('/')[0];
  if(!Object.hasOwn(titles,group)) {group='home';path='home';}
  if(typeof cleanup==='function') cleanup();
  cleanup=null;
  setMenu(false);
  document.title=titles[group]+' | I Choose Me!';
  document.querySelectorAll('nav a').forEach(a=>a.getAttribute('href')==='#'+group?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(['journey','journal','affirmations'].includes(group)) {
    const [m]=await Promise.all([import('./wellness.js'),loadCSS('wellness')]);
    if(ticket!==revision) return;
    cleanup=m.wellness(path,main);
  } else if(group==='sanctuary'){
    const [m]=await Promise.all([import('./sanctuary.js'),loadCSS('sanctuary')]);
    if(ticket!==revision) return;
    cleanup=m.sanctuary(main);
  } else if(['shop','product','cart','checkout','wishlist'].includes(group)){
    await loadCSS('shop');
    if(ticket!==revision) return;
    cleanup=shop(path,main);
  } else {cleanup=editorial(group,main);}
  window.scrollTo({top:0,behavior:'instant'});
  if(ticket>1) main.focus({preventScroll:true});
}
document.querySelector('.jump').onclick=e=>{e.preventDefault();main.focus();};
window.addEventListener('hashchange',render);
render();
