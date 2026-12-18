const KEY='spoor.data.v2', OLD='spoor.entries.v1', PREF='spoor.settings.v1';
const $=id=>document.getElementById(id);
const types={appointment:'Afspraak',task:'Taak of plan',note:'Notitie',person:'Persoon',memory:'Herinnering',goal:'Doel of gewoonte',health:'Gezondheid',trip:'Reis of plek'};
let data=loadData(),settings=loadSettings(),filter='all';
function loadData(){try{let v=JSON.parse(localStorage.getItem(KEY));if(v&&Array.isArray(v.items))return v.items;let old=JSON.parse(localStorage.getItem(OLD)||'[]');return old.map(e=>({...e,type:'memory',details:e.text||'',status:'done',time:'',person:''}))}catch{return []}}
function loadSettings(){try{return {remindersEnabled:false,defaultReminder:'60',theme:'system',...JSON.parse(localStorage.getItem(PREF)||'{}')}}catch{return {remindersEnabled:false,defaultReminder:'60',theme:'system'}}}
function persist(){try{localStorage.setItem(KEY,JSON.stringify({version:2,items:data}));localStorage.setItem(PREF,JSON.stringify(settings));render()}catch{alert('Opslaan is niet gelukt. Mogelijk is de browseropslag vol. Exporteer eerst een back-up en probeer het opnieuw.')}}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function fmt(d){if(!d)return 'Geen datum';let x=new Date(d+'T12:00:00');return x.toLocaleDateString('nl-NL',{day:'numeric',month:'short',year:'numeric'})}
function icon(t){return ({appointment:'▦',task:'✓',note:'✎',person:'♙',memory:'♡',goal:'◎',health:'＋',trip:'⌖'})[t]||'•'}
function card(x){let meta=[fmt(x.date),x.time,x.place].filter(Boolean).join(' · ');return `<article class="item-card" data-id="${esc(x.id)}"><button class="item-main" data-edit="${esc(x.id)}"><span class="item-icon">${icon(x.type)}</span><span class="item-copy"><small>${esc(types[x.type]||'Item')} · ${esc(meta)}</small><b>${esc(x.title)}</b><span>${esc((x.details||'').slice(0,120))}</span>${x.person?`<small>Met: ${esc(x.person)}</small>`:''}</span><span class="chevron">›</span></button>${x.type==='task'?`<button class="check-task" data-done="${esc(x.id)}" aria-label="Taak afvinken">${x.status==='done'?'✓':'○'}</button>`:''}</article>`}
function sorted(items){return [...items].sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||(a.time||'').localeCompare(b.time||''))}
function render(){
let today=new Date().toISOString().slice(0,10),upcoming=sorted(data.filter(x=>['appointment','task'].includes(x.type)&&x.status!=='done'&&x.status!=='cancelled'&&(!x.date||x.date>=today))).slice(0,12);
$('todayList').innerHTML=upcoming.length?upcoming.map(card).join(''):'<div class="empty">Nog niets gepland. Voeg een afspraak of taak toe.</div>';
let memories=sorted(data.filter(x=>x.type==='memory'||x.type==='trip'||x.type==='note')).reverse().slice(0,4);
$('recentList').innerHTML=memories.length?memories.map(card).join(''):'<div class="empty">Je herinneringen en notities verschijnen hier.</div>';
$('agendaList').innerHTML=sorted(data.filter(x=>filter==='all'?['appointment','task'].includes(x.type):x.type===filter)).map(card).join('')||'<div class="empty">Nog niets in je planning.</div>';
let q=$('search').value.toLowerCase(),all=sorted(data).reverse().filter(x=>[x.title,x.details,x.place,x.person,types[x.type]].join(' ').toLowerCase().includes(q));
$('allList').innerHTML=all.map(card).join('')||'<div class="empty">Nog geen items opgeslagen.</div>';
$('countEvents').textContent=data.filter(x=>x.type==='appointment'&&x.status!=='cancelled').length;
$('countTasks').textContent=data.filter(x=>x.type==='task'&&x.status!=='done').length;
$('countMemories').textContent=data.filter(x=>x.type==='memory').length;
}
function tab(name){document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));$(name+'Panel').classList.add('active');document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===name));if(name==='add')return}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
document.querySelectorAll('[data-open-add]').forEach(b=>b.onclick=()=>tab('add'));
document.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>openItem(null,b.dataset.type));
function openItem(item,type){let t=item?.type||type;$('itemForm').reset();$('itemId').value=item?.id||'';$('itemType').value=t;$('formTitle').textContent=item?'Aanpassen':types[t];$('formEyebrow').textContent=types[t].toUpperCase();$('title').value=item?.title||'';$('date').value=item?.date||new Date().toISOString().slice(0,10);$('time').value=item?.time||'';$('place').value=item?.place||'';$('person').value=item?.person||'';$('details').value=item?.details||item?.text||'';$('status').value=item?.status||'open';$('reminder').value=item?.reminder??'';$('deleteItem').hidden=!item;$('timeWrap').hidden=!['appointment'].includes(t);$('placeWrap').hidden=!['appointment','memory','trip','health'].includes(t);$('personWrap').hidden=!['appointment','person','memory'].includes(t);$('statusWrap').hidden=!['appointment','task'].includes(t);$('itemDialog').showModal()}
$('closeDialog').onclick=$('cancelDialog').onclick=()=>$('itemDialog').close();
$('itemForm').onsubmit=e=>{e.preventDefault();let id=$('itemId').value||crypto.randomUUID(),old=data.find(x=>x.id===id);let item={...old,id,type:$('itemType').value,title:$('title').value.trim(),date:$('date').value,time:$('time').value,place:$('place').value.trim(),person:$('person').value.trim(),details:$('details').value.trim(),status:$('status').value,reminder:$('reminder').value};let i=data.findIndex(x=>x.id===id);if(i>=0)data[i]=item;else data.push(item);$('itemDialog').close();persist()};
$('deleteItem').onclick=()=>{let id=$('itemId').value;if(confirm('Dit item verwijderen?')){data=data.filter(x=>x.id!==id);$('itemDialog').close();persist()}};
document.body.addEventListener('click',e=>{let b=e.target.closest('[data-edit]');if(b){let x=data.find(v=>v.id===b.dataset.edit);if(x)openItem(x)}let d=e.target.closest('[data-done]');if(d){let x=data.find(v=>v.id===d.dataset.done);if(x){x.status=x.status==='done'?'open':'done';persist()}}});
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('selected',x===b));render()});
$('search').oninput=render;
function applySettings(){document.documentElement.dataset.theme=settings.theme;$('remindersEnabled').checked=!!settings.remindersEnabled;$('defaultReminder').value=settings.defaultReminder;$('theme').value=settings.theme}
$('settingsTop').onclick=()=>tab('settings');$('remindersEnabled').onchange=e=>{settings.remindersEnabled=e.target.checked;persist()};$('defaultReminder').onchange=e=>{settings.defaultReminder=e.target.value;persist()};$('theme').onchange=e=>{settings.theme=e.target.value;persist();applySettings()};
function backup(){return {app:'Spoor',version:2,exportedAt:new Date().toISOString(),items:data,settings}}
$('exportBtn').onclick=()=>{let a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(backup(),null,2)],{type:'application/json'}));a.href=u;a.download='spoor-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();URL.revokeObjectURL(u)};
$('importBtn').onclick=()=>$('importFile').click();
$('importFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let j=JSON.parse(await f.text()),incoming=Array.isArray(j)?j:(j.items||j.entries);if(!Array.isArray(incoming))throw Error();if(confirm(`${incoming.length} items importeren? Bestaande items met hetzelfde ID worden bijgewerkt.`)){let m=new Map(data.map(x=>[x.id,x]));incoming.forEach(x=>{let item={...x,type:x.type||'memory',details:x.details||x.text||''};m.set(item.id||crypto.randomUUID(),item)});data=[...m.values()];if(j.settings)settings={...settings,...j.settings};persist();applySettings()}}catch{alert('Dit back-upbestand kon niet worden gelezen.')}e.target.value=''};
$('deleteAll').onclick=()=>{if(confirm('Weet je zeker dat je ALLE Spoor-gegevens op dit apparaat wilt verwijderen? Maak eerst een back-up als je ze wilt bewaren.')){data=[];localStorage.removeItem(OLD);persist()}};
$('todayLabel').textContent=new Date().toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long'}).toUpperCase();
applySettings();render();
