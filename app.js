const STORE='spoor.entries.v1';
let entries=loadEntries(), currentPhoto=null, deferredInstall=null;
const $=id=>document.getElementById(id);
function loadEntries(){try{return JSON.parse(localStorage.getItem(STORE)||'[]')}catch{return []}}
function save(){try{localStorage.setItem(STORE,JSON.stringify(entries));render()}catch(e){alert('Opslaan lukte niet. Mogelijk is de browseropslag vol. Exporteer je gegevens of verwijder een grote foto.');}}
function fmt(d){if(!d)return '';return new Date(d+'T12:00:00').toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric'})}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(){
 const q=$('searchInput').value.toLowerCase();
 const sorted=[...entries].sort((a,b)=>b.date.localeCompare(a.date));
 const shown=sorted.filter(e=>[e.title,e.text,e.place,e.mood].join(' ').toLowerCase().includes(q));
 $('timelineList').innerHTML=shown.map(e=>`<article class="entry-card"><div class="entry-thumb">${e.photo?`<img src="${e.photo}" alt="">`:'✳'}</div><div class="entry-content"><button class="entry-open" data-edit="${e.id}"><div class="entry-meta">${fmt(e.date)} · ${esc(e.mood)}</div><h3>${esc(e.title)}</h3><p>${esc((e.text||'').slice(0,105))}${(e.text||'').length>105?'…':''}</p>${e.place?`<div class="entry-place">⌖ ${esc(e.place)}</div>`:''}</button></div></article>`).join('');
 $('emptyState').style.display=entries.length?'none':'block';
 $('timelineList').style.display=entries.length?'flex':'none';
 $('statEntries').textContent=entries.length;
 $('statPlaces').textContent=new Set(entries.map(e=>e.place.trim().toLowerCase()).filter(Boolean)).size;
 $('statPhotos').textContent=entries.filter(e=>e.photo).length;
 const places={};entries.forEach(e=>{if(e.place){const k=e.place.trim();places[k]=(places[k]||0)+1}});
 $('placesList').innerHTML=Object.entries(places).sort((a,b)=>b[1]-a[1]).map(([p,n])=>`<div class="place-item"><strong>⌖ ${esc(p)}</strong><small>${n} ${n===1?'herinnering':'herinneringen'}</small></div>`).join('')||'<p class="empty-state" style="display:block">Je plekken verschijnen hier zodra je een herinnering met een locatie bewaart.</p>';
 const months={};entries.forEach(e=>{const k=e.date.slice(0,7);months[k]=(months[k]||0)+1});
 const top=Object.entries(months).sort((a,b)=>b[1]-a[1])[0];
 $('topMonth').textContent=top?new Date(top[0]+'-02').toLocaleDateString('nl-NL',{month:'long',year:'numeric'}):'—';
 $('lastDate').textContent=sorted[0]?fmt(sorted[0].date):'—';
 $('insightHeadline').textContent=entries.length?`${entries.length} ${entries.length===1?'moment':'momenten'} bewaard.`:'Alles begint met één moment.';
 $('insightText').textContent=entries.length?`Je hebt ${$('statPlaces').textContent} verschillende plekken vastgelegd. Blijf de kleine en grote momenten bewaren.`:'Bewaar herinneringen en Spoor laat je zien hoe jouw verhaal groeit.';
}
function openForm(e){
 $('entryForm').reset();$('entryId').value=e?.id||'';$('formTitle').textContent=e?'Herinnering aanpassen':'Nieuwe herinnering';
 $('entryTitle').value=e?.title||'';$('entryDate').value=e?.date||new Date().toISOString().slice(0,10);
 $('entryMood').value=e?.mood||'Moment';$('entryPlace').value=e?.place||'';$('entryText').value=e?.text||'';
 currentPhoto=e?.photo||null;$('photoPreview').innerHTML=currentPhoto?`<img src="${currentPhoto}" alt="Fotovoorbeeld">`:'';
 $('deleteEntryBtn').hidden=!e;$('entryDialog').showModal();
}
$('newEntryBtn').onclick=()=>openForm();$('emptyAddBtn').onclick=()=>openForm();
$('cancelEntryBtn').onclick=()=>$('entryDialog').close();
$('entryPhoto').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;if(f.size>4*1024*1024){alert('Kies een foto kleiner dan 4 MB om opslagruimte te besparen.');ev.target.value='';return}currentPhoto=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f)});$('photoPreview').innerHTML=`<img src="${currentPhoto}" alt="Fotovoorbeeld">`};
$('entryForm').onsubmit=ev=>{ev.preventDefault();const id=$('entryId').value||crypto.randomUUID();const item={id,title:$('entryTitle').value.trim(),date:$('entryDate').value,mood:$('entryMood').value,place:$('entryPlace').value.trim(),text:$('entryText').value.trim(),photo:currentPhoto};const i=entries.findIndex(x=>x.id===id);if(i>=0)entries[i]=item;else entries.push(item);$('entryDialog').close();save()};
$('deleteEntryBtn').onclick=()=>{const id=$('entryId').value;if(confirm('Deze herinnering verwijderen?')){entries=entries.filter(e=>e.id!==id);$('entryDialog').close();save()}};
$('timelineList').onclick=ev=>{const b=ev.target.closest('[data-edit]');if(b)openForm(entries.find(e=>e.id===b.dataset.edit))};
$('searchInput').oninput=render;
function switchTab(tab){document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));$(tab+'Panel').classList.add('active');document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
$('privacyBtn').onclick=()=>$('privacyDialog').showModal();
$('exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify({app:'Spoor',version:1,exportedAt:new Date().toISOString(),entries},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='spoor-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();URL.revokeObjectURL(a.href)};
$('importBtn').onclick=()=>$('importFile').click();
$('importFile').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());const incoming=Array.isArray(data)?data:data.entries;if(!Array.isArray(incoming))throw Error();if(confirm(`Importeer ${incoming.length} herinneringen? Bestaande herinneringen met hetzelfde ID worden bijgewerkt.`)){const map=new Map(entries.map(e=>[e.id,e]));incoming.forEach(e=>map.set(e.id||crypto.randomUUID(),e));entries=[...map.values()];save()}}catch{alert('Dit back-upbestand kon niet worden gelezen.')}ev.target.value=''};
$('todayLabel').textContent=new Date().toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long'}).toUpperCase();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;$('installBtn').hidden=false});
$('installBtn').onclick=async()=>{if(deferredInstall){deferredInstall.prompt();deferredInstall=null}else alert('Op iPhone: tik in Safari op Deel en kies Zet op beginscherm.')};
if('serviceWorker'in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
render();
