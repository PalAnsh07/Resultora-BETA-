// Class analytics: read-only view of the signed-in user's saved marksheets.
(()=>{
const $=id=>document.getElementById(id);
const panel=document.createElement('section');panel.id='classAnalytics';panel.className='panel';panel.hidden=true;
panel.innerHTML=`<h2>Class Result Dashboard</h2><p>Analytics from saved records. Each saved record counts as one student report.</p>
<label>Class / exam<select id="caClass"></select></label>
<label>Pass threshold per subject (%)<input id="caPass" type="number" min="0" max="100" value="40"></label>
<div id="caStats" class="ca-grid"></div><h3>Subject averages</h3><div id="caSubjects"></div>
<h3>Top performers</h3><div id="caTop"></div><h3>Class rank list</h3><div id="caRanks"></div>
<button id="caExport" type="button">Export class CSV</button><p id="caStatus" role="status"></p>`;
$('dashboard').append(panel);
const style=document.createElement('style');style.textContent=`.ca-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:16px 0}.ca-tile{background:#142640;border:1px solid #405472;border-radius:12px;padding:14px}.ca-value{font-size:25px;font-weight:700;color:#edf3ff}.ca-line{padding:10px 0;border-bottom:1px solid #405472;overflow-wrap:anywhere}.ca-track{height:7px;background:#30445f;border-radius:8px;overflow:hidden;margin:5px 0 12px}.ca-track i{display:block;height:100%;background:linear-gradient(90deg,#315dff,#7538f6)}#classAnalytics h3{margin-top:20px}`;document.head.append(style);
const side=$('workspaceSide'),btn=document.createElement('button');btn.type='button';btn.textContent='▥   Class analytics';side.insertBefore(btn,side.querySelector('.sidefoot'));
let opening=0,rows=[];
function hide(){opening++;if(!panel.hidden){panel.hidden=true;$('editor').hidden=false;}}
side.addEventListener('click',e=>{if(e.target.closest('button')!==btn&&e.target.closest('button'))hide();},true);
for(const id of ['new','saved','closePreview','logout'])$(id).addEventListener('click',hide,true);
function text(parent,value,cls){const el=document.createElement('div');el.className=cls||'';el.textContent=value;parent.append(el);return el;}
function pct(d){const a=d.subjects||[];const max=a.reduce((t,s)=>t+Number(s.max),0);return max?100*a.reduce((t,s)=>t+Number(s.marks),0)/max:0;}
function valid(d){return d&&typeof d.exam==='string'&&Array.isArray(d.subjects)&&d.subjects.length&&d.subjects.every(s=>s&&Number.isFinite(+s.marks)&&Number.isFinite(+s.max)&&+s.max>0&&+s.marks>=0&&+s.marks<=+s.max);}
function threshold(){const v=$('caPass').value;return v!==''&&Number.isFinite(+v)&&+v>=0&&+v<=100?+v:40;}
function pass(d){return d.subjects.every(s=>100*Number(s.marks)/Number(s.max)>=threshold());}
function selected(){const exam=$('caClass').value;return records.map(r=>r.data).filter(d=>valid(d)&&d.exam===exam).sort((a,b)=>pct(b)-pct(a)||String(a.student).localeCompare(String(b.student)));}
function draw(){rows=selected();const stats=$('caStats'),sub=$('caSubjects'),top=$('caTop'),ranks=$('caRanks');[stats,sub,top,ranks].forEach(x=>x.replaceChildren());const n=rows.length;
const avg=n?rows.reduce((a,d)=>a+pct(d),0)/n:0;
for(const [label,val] of [['Reports',n],['Pass rate',n?(100*rows.filter(pass).length/n).toFixed(1)+'%':'—'],['Class average',n?avg.toFixed(1)+'%':'—'],['Highest score',n?pct(rows[0]).toFixed(1)+'%':'—']]){const tile=text(stats,'','ca-tile');text(tile,label);text(tile,val,'ca-value');}
const subjects=new Map();for(const d of rows)for(const s of d.subjects){const key=String(s.name).trim().toLowerCase();if(!key)continue;const a=subjects.get(key)||{name:s.name,sum:0,n:0};a.sum+=100*Number(s.marks)/Number(s.max);a.n++;subjects.set(key,a);}
for(const a of subjects.values()){const v=a.sum/a.n;text(sub,a.name+' · '+v.toFixed(1)+'% ('+a.n+' entries)','ca-line');const track=text(sub,'','ca-track');const bar=document.createElement('i');bar.style.width=v+'%';track.append(bar);}
rows.forEach((d,i)=>{const line='#'+(i+1)+' '+d.student+' · '+pct(d).toFixed(1)+'% · '+(pass(d)?'Pass':'Fail');text(ranks,line,'ca-line');if(i<3)text(top,line,'ca-line');});
if(!n){text(sub,'No reports.');text(top,'No reports.');text(ranks,'No reports.');}
$('caExport').disabled=!n;$('caStatus').textContent='';}
btn.onclick=async()=>{if(!current)return;const ticket=++opening;show('editor');$('editor').hidden=true;panel.hidden=false;side.querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b===btn));document.body.classList.remove('sideopen');$('sideToggle').setAttribute('aria-expanded','false');$('caStatus').textContent='Loading saved records…';$('caStats').replaceChildren();$('caSubjects').replaceChildren();$('caTop').replaceChildren();$('caRanks').replaceChildren();$('caExport').disabled=true;try{await load();if(ticket!==opening||!current)return;const sel=$('caClass');const old=sel.value;sel.replaceChildren();[...new Set(records.map(r=>r.data.exam).filter(x=>typeof x==='string'))].sort().forEach(x=>sel.add(new Option(x,x)));if([...sel.options].some(o=>o.value===old))sel.value=old;draw();}catch(e){if(ticket===opening)$('caStatus').textContent='Could not load records: '+(e.message||'Check connection');}};
$('caClass').onchange=draw;$('caPass').oninput=draw;
$('caExport').onclick=()=>{const quote=v=>{let t=String(v);if(/^[\s]*[=+\-@]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"';};const csv=[['Rank','Student','Class / exam','Percentage','Status'],...rows.map((d,i)=>[i+1,d.student,d.exam,pct(d).toFixed(1),pass(d)?'Pass':'Fail'])].map(r=>r.map(quote).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='resultora-class-results.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('caStatus').textContent='CSV export requested.';};
new MutationObserver(()=>{if($('dashboard').hidden)hide();}).observe($('dashboard'),{attributes:true,attributeFilter:['hidden']});
})();
