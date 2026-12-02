const products = [
 ['Signature premium T-shirt',3500,'Apparel','A relaxed cotton silhouette for slow mornings.'],
 ['Luxury embroidered polo',4500,'Apparel','A structured collar and signature chest detail.'],
 ['Signature hoodie',6500,'Apparel','A generously cut layer for cooler evenings.'],
 ['Premium ceramic mug',1800,'Drinkware','A rounded ceramic vessel for a favourite morning ritual.'],
 ['Gold-accented luxury mug',2500,'Drinkware','A gold accent catches the light above the glazed surface.'],
 ['Insulated tumbler',4200,'Drinkware','A travel companion for the desk or the verandah.'],
 ['Stainless-steel water bottle',3800,'Drinkware','A slender silhouette with a secure lid.'],
 ['Signature keyring',950,'Accessories','A small keepsake to carry wherever you go.'],
 ['Premium canvas tote',2500,'Accessories','An everyday carryall with generous handles.'],
 ['Reflection journal',2200,'Stationery','A place to gather unfinished thoughts and quiet observations.'],
 ['Embroidered cap',2800,'Accessories','A soft crown and curved peak for sunlit walks.'],
 ['Luxury scented candle',3200,'Home & gifting','A keepsake vessel for an evening ritual.'],
 ['Affirmation card collection',1800,'Stationery','A boxed collection for a moment of daily reflection.'],
 ['Self-care gift set',7500,'Home & gifting','A considered gathering of objects for a quiet pause.'],
 ['Signature luxury gift box',12000,'Home & gifting','A coordinated collection in presentation packaging.']
].map(([name,price,group,description],i)=>({id:String(i+1).padStart(2,'0'),name,price,group,description}));
const find=id=>products.find(p=>p.id===id);
const photo=p=>'assets/products/'+p.id+'.webp';
const money=n=>'J$'+n.toLocaleString('en-JM');
const colors=['Signature','Royal purple','Ivory'],sizes=['XS','S','M','L','XL','2XL'];
const memory={};
function read(k){try{return JSON.parse(localStorage.getItem('icm.collection.'+k))??memory[k]??[]}catch{return memory[k]??[]}}
function write(k,v){memory[k]=v;try{localStorage.setItem('icm.collection.'+k,JSON.stringify(v))}catch{}window.dispatchEvent(new Event('cartchange'))}
function migrate(){
 try{
  if(localStorage.getItem('icm.collection.cart')!==null)return;
  const mapped=['01','04','06','08','09','10','11','14'],bag=[];
  for(const [key,qty] of Object.entries(JSON.parse(localStorage.getItem('icm-cart')||'{}'))){
   const [index,opt]=key.split('|'),id=mapped[index];
   if(id&&Number.isInteger(qty)&&qty>0)bag.push({id,color:id==='01'?'Signature':'Royal purple',size:id==='01'&&sizes.includes(opt)?opt:'',qty:Math.min(qty,99)});
  }
  if(bag.length)write('cart',bag);
 }catch{}
}
migrate();
function lines(){const x=read('cart');return Array.isArray(x)?x.filter(l=>l&&find(l.id)&&colors.includes(l.color)&&(l.size===''||sizes.includes(l.size))&&Number.isInteger(l.qty)&&l.qty>0&&l.qty<=99):[]}
function wishes(){const w=read('wishlist');return Array.isArray(w)?w:[]}
export function cartCount(){return lines().reduce((a,l)=>a+l.qty,0)}
const sum=ls=>money(ls.reduce((a,l)=>a+l.qty*find(l.id).price,0));
const note='<p class="snote">Concept collection · Illustrative prices in Jamaican dollars. Purchases are currently unavailable.</p>';
const crumb='<a class="scr" href="#shop">Collection</a>';
function card(p){return `<article class="scard"><a href="#product/${p.id}"><div><img loading="lazy" src="${photo(p)}" alt="${p.name} concept"></div><small>${p.group}</small><h3>${p.name}</h3><p>${money(p.price)}</p></a></article>`}
function bagHTML(){
 const ls=lines();
 if(!ls.length)return '<h2>Your bag</h2><p>Your bag is empty.</p><a href="#shop">Explore the collection</a>';
 return '<h2>Your bag</h2>'+ls.map((l,i)=>{const p=find(l.id);return `<article class="sline"><img src="${photo(p)}" alt=""><div><a href="#product/${p.id}">${p.name}</a><small>${[l.color,l.size].filter(Boolean).join(' · ')}</small><label>Quantity <input type="number" min="1" max="99" value="${l.qty}" data-line="${i}"></label></div><div>${money(l.qty*p.price)}<button data-remove="${i}">Remove</button></div></article>`}).join('')+`<p class="ssum">Subtotal <strong>${sum(ls)}</strong></p><a class="ssolid" href="#checkout">Preview checkout</a>`;
}
function wireBag(el,refresh){
 el.querySelectorAll('[data-remove]').forEach(btn=>btn.onclick=()=>{const ls=lines();ls.splice(+btn.dataset.remove,1);write('cart',ls);refresh()});
 el.querySelectorAll('[data-line]').forEach(input=>input.onchange=()=>{const ls=lines();ls[+input.dataset.line].qty=Math.max(1,Math.min(99,Math.round(Number(input.value))||1));write('cart',ls);refresh()});
}
function modal(p,src=p&&photo(p)){
 const d=document.createElement('dialog');d.className='sdialog '+(p?'szoom':'sbag');d.setAttribute('aria-label',p?'Product photograph':'Shopping bag');
 document.body.append(d);
 function show(){d.innerHTML='<button class="sclose">Close</button>'+(p?`<img src="${src}" alt="${p.name} enlarged">`:bagHTML());d.querySelector('.sclose').onclick=()=>d.close();wireBag(d,show);d.querySelectorAll('a').forEach(a=>a.onclick=()=>d.close())}
 show();d.onclose=()=>d.remove();d.showModal();
}
export function shop(route,root){
 document.querySelectorAll('.sdialog').forEach(d=>d.remove());
 root.innerHTML='<div class="sstore"></div>';const el=root.firstChild;
 const p=find(route.split('/')[1]);
 if(route==='cart'){const refresh=()=>{el.innerHTML=crumb+bagHTML()+note;wireBag(el,refresh)};refresh();return}
 if(route==='checkout'){
 const ls=lines();el.innerHTML=crumb+'<h1>Order preview</h1><p>Review your selection. This demonstration ends here. No payment or personal information is required.</p>'+ls.map(l=>`<p class="ssum"><span>${find(l.id).name} · ${[l.color,l.size].filter(Boolean).join(' · ')} × ${l.qty}</span><strong>${money(find(l.id).price*l.qty)}</strong></p>`).join('')+`<p class="ssum">Illustrative subtotal <strong>${sum(ls)}</strong></p><a class="ssolid" href="#cart">Return to bag</a>`+note;return
 }
 if(route.startsWith('product/')&&p){
 const wishText=()=>wishes().includes(p.id)?'Remove from wishlist':'Save to wishlist';
 el.innerHTML=crumb+`<section class="sproduct"><div><button class="sphoto" aria-label="Enlarge product photograph"><img src="${photo(p)}" alt="${p.name} with the signature artwork"></button><div class="sangles"><button data-view="full">Full piece</button><button data-view="crop">Detail crop</button>${p.id==="01"?'<button data-view="lifestyle">Ivory · on model</button>':''}<button data-view="zoom">Zoom</button></div></div><div class="sinfo"><small>${p.group}</small><h1>${p.name}</h1><p class="sprice">${money(p.price)}</p><p>${p.description}</p><form><label>Proposed colour<select name="color">${colors.map(c=>'<option>'+c+'</option>').join('')}</select></label>${p.group==='Apparel'?'<label>Size<select name="size">'+sizes.map(s=>'<option '+(s==='M'?'selected':'')+'>'+s+'</option>').join('')+'</select></label>':''}<label>Quantity<input name="qty" required type="number" min="1" max="99" value="1"></label><button class="ssolid">Add to bag</button></form><button class="swish">${wishText()}</button>${note}</div></section><h2>You may also like</h2><div class="sgrid">${[...products.filter(x=>x.id!==p.id&&x.group===p.group),...products.filter(x=>x.group!==p.group)].slice(0,3).map(card).join('')}</div>`;
 const shot=el.querySelector('.sphoto'), image=shot.querySelector('img');
 const galleryButtons=[...el.querySelectorAll('[data-view]')];
 function selectPhoto(view){
  if(view==='zoom'){modal(p,image.src);return;}
  image.src=view==='lifestyle'?'assets/products/01-lifestyle.webp':photo(p);
  image.alt=view==='lifestyle'?'The signature ivory T-shirt worn on the Jamaican coast':p.name+' with the approved I Choose Me! artwork';
  shot.classList.toggle('scrop',view==='crop');
  galleryButtons.filter(b=>b.dataset.view!=='zoom').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
 }
 shot.onclick=()=>modal(p,image.src);
 galleryButtons.forEach(b=>b.onclick=()=>selectPhoto(b.dataset.view));
 selectPhoto('full');
 if(p.id==='01')el.querySelector('[name=color]').onchange=e=>selectPhoto(e.target.value==='Ivory'?'lifestyle':'full');
 el.querySelector('.swish').onclick=e=>{const w=wishes();write('wishlist',w.includes(p.id)?w.filter(id=>id!==p.id):[...w,p.id]);e.target.textContent=wishText()};
 el.querySelector('form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),color=f.get('color'),size=f.get('size')||'',qty=Number(f.get('qty')),ls=lines(),existing=ls.find(l=>l.id===p.id&&l.color===color&&l.size===size);if(existing)existing.qty=Math.min(99,existing.qty+qty);else ls.push({id:p.id,color,size,qty});write('cart',ls);modal(null)};return
 }
 let fav=route==='wishlist';
 el.innerHTML=`<section class="slead"><div><small>I Choose Me! Collection</small><h1>Objects for<br><em>everyday rituals.</em></h1><p>Wear, carry and keep a little reminder to choose yourself.</p><button>Explore the pieces</button></div><a href="#product/14"><img src="${photo(products[13])}" alt="Self-care gift set concept"></a></section>${note}<div class="sfilters"><label>Find a piece<input type="search" placeholder="Search the collection"></label><label>Category<select>${['All',...new Set(products.map(p=>p.group))].map(c=>'<option>'+c+'</option>').join('')}</select></label><button aria-pressed="${fav}">Wishlist</button><a href="#cart">Bag (${cartCount()})</a></div><p role="status"></p><div class="sgrid"></div>`;
 const bar=el.querySelector('.sfilters'),search=bar.querySelector('input'),cat=bar.querySelector('select');
 function grid(){const found=products.filter(p=>(cat.value==='All'||cat.value===p.group)&&(!fav||wishes().includes(p.id))&&p.name.toLowerCase().includes(search.value.toLowerCase()));el.querySelector('.sgrid').innerHTML=found.map(card).join('')||'<p>No pieces match your selection.</p>';el.querySelector('[role=status]').textContent=found.length+' pieces'}
 search.oninput=grid;cat.onchange=grid;bar.querySelector('button').onclick=e=>{fav=!fav;e.target.setAttribute('aria-pressed',fav);grid()};el.querySelector('.slead button').onclick=()=>bar.scrollIntoView();grid()
}
