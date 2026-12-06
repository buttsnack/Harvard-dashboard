const $=s=>document.querySelector(s),fmt=n=>Math.round(n).toLocaleString('en-US'),
rm=n=>'$'+(n>=1e6?(n/1e6).toFixed(2)+'M':n>=1e3?(n/1e3).toFixed(0)+'K':fmt(n)),pc=n=>(n*100).toFixed(1)+'%',
sum=(a,k)=>a.reduce((s,r)=>s+r[k],0),div=(a,b)=>b?a/b:0,num=v=>parseFloat(String(v??'').replace(/[^0-9.\-]/g,''))||0;
const FK=['faculty','level','mode','team','channel'];let RAW,DB,ALLM=[],F={},CH={};const TS={};
const pad=n=>String(n).padStart(2,'0'),shift=(m,k)=>{const d=new Date(Date.UTC(+m.slice(0,4),+m.slice(5)-1+k,1));return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)};
function ym(v){ // robust: Date, Excel serial, "2025-01", "Jan 2025" -> "YYYY-MM"
 if(v instanceof Date&&!isNaN(v)){const d=new Date(+v+432e5);return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)}
 if(typeof v==='number'&&v>20000)return ym(new Date((v-25569)*864e5));
 const s=String(v??'').trim(),m=s.match(/^(\d{4})[-\/](\d{1,2})/);if(m&&+m[2]>=1&&+m[2]<=12)return m[1]+'-'+pad(m[2]);
 const d=new Date(/^[A-Za-z]{3,9}[ -]\d{2,4}$/.test(s)?'1 '+s.replace('-',' '):s);return isNaN(d)?'':ym(new Date(Date.UTC(d.getFullYear(),d.getMonth(),1)))}
function norm(R){
 const E=(R.enrolment||[]).map(r=>{const e=num(r.Enrolled);return{m:ym(r.Intake),faculty:r.Faculty,level:r.Level,mode:r.Mode,prog:r.Programme,apps:num(r.Applications),offers:num(r.Offers),enr:e,tgt:num(r.Target),loc:num(r.Local),intl:num(r.International),rev:e*num(r.Fee)}}).filter(r=>r.m);
 const S=(R.sales||[]).map(r=>{const e=num(r.Enrolled);return{m:ym(r.Month),team:r.Team,rep:r.Rep,leads:num(r.Leads),apps:num(r.Applications),enr:e,tgt:num(r.Target),rev:e*num(r.AvgFee)}}).filter(r=>r.m);
 const M=(R.marketing||[]).map(r=>({m:ym(r.Month),channel:r.Channel,spend:num(r.Spend),leads:num(r.Leads),enr:num(r.Enrolled),rev:num(r.Revenue)})).filter(r=>r.m);
 return{E,S,M}}
const ok=(r,a,b)=>r.m>=a&&r.m<=b&&FK.every(k=>!F[k]||r[k]===undefined||r[k]===F[k]),sel=(t,a,b)=>DB[t].filter(r=>ok(r,a,b));
const grp=(arr,k)=>{const o={};arr.forEach(r=>(o[r[k]]??=[]).push(r));return o};
function setData(raw,label){RAW=raw;DB=norm(raw);ALLM=[...new Set([...DB.E,...DB.S,...DB.M].map(r=>r.m))].sort();
 const opts={faculty:DB.E,level:DB.E,mode:DB.E,team:DB.S,channel:DB.M},nm={faculty:'All faculties',level:'All levels',mode:'All modes',team:'All teams',channel:'All channels'};
 FK.forEach(k=>{const v=[...new Set(opts[k].map(r=>r[k]).filter(Boolean))].sort();if(!v.includes(F[k]))F[k]='';
  $('#f-'+k).innerHTML=`<option value="">${nm[k]}</option>`+v.map(x=>`<option ${x===F[k]?'selected':''}>${x}</option>`).join('')});
 $('#status').textContent=`${label}: ${DB.E.length} enrolment · ${DB.S.length} sales · ${DB.M.length} marketing rows`+(ALLM.length?` (${ALLM[0]} → ${ALLM.at(-1)})`:'');
 preset('latest')}
function preset(p){if(!ALLM.length)return;const mx=ALLM.at(-1);
 F.from=p==='all'?'':p==='12'?shift(mx,-11):mx.slice(0,4)+'-01';F.to=p==='all'?'':mx;
 $('#from').value=F.from;$('#to').value=F.to;document.querySelectorAll('[data-p]').forEach(b=>b.style.outline=b.dataset.p===p?'2px solid #e8a317':'');render()}
function mk(id,type,data,opt={}){CH[id]?.destroy();CH[id]=new Chart($('#'+id),{type,data,options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},
 plugins:{legend:{display:data.datasets.length>1},tooltip:{callbacks:{label:c=>` ${c.dataset.label}: ${fmt(c.parsed[c.chart.options.indexAxis==='y'?'x':'y'])}`,...(opt.cb||{})}}},...opt.o}})}
const K=[{n:'Enrolled students',fm:fmt,f:(a,b)=>{const e=sel('E',a,b);return e.length?sum(e,'enr'):null}},
{n:'Tuition revenue',fm:rm,f:(a,b)=>{const e=sel('E',a,b);return e.length?sum(e,'rev'):null}},
{n:'Target achievement',fm:pc,f:(a,b)=>{const e=sel('E',a,b);return e.length?div(sum(e,'enr'),sum(e,'tgt')):null}},
{n:'Lead → enrolment',fm:pc,f:(a,b)=>{const s=sel('S',a,b);return s.length?div(sum(s,'enr'),sum(s,'leads')):null}},
{n:'Blended CAC',fm:v=>'$'+fmt(v),inv:1,f:(a,b)=>{const m=sel('M',a,b);return m.length&&sum(m,'enr')?sum(m,'spend')/sum(m,'enr'):null}},
{n:'Marketing ROAS',fm:v=>v.toFixed(1)+'×',f:(a,b)=>{const m=sel('M',a,b);return m.length&&sum(m,'spend')?sum(m,'rev')/sum(m,'spend'):null}}];
function render(){
 if(!DB||!ALLM.length)return;let a=F.from||ALLM[0],b=F.to||ALLM.at(-1);if(a>b)[a,b]=[b,a];
 const E=sel('E',a,b),S=sel('S',a,b),M=sel('M',a,b),ms=ALLM.filter(m=>m>=a&&m<=b),n=(+b.slice(0,4)-+a.slice(0,4))*12+(+b.slice(5)-+a.slice(5))+1,pa=shift(a,-12),pb=shift(b,-12);
 $('#kpis').innerHTML=K.map((k,i)=>{const v=k.f(a,b),p=k.f(pa,pb);let d='<span style="color:var(--mu)">YoY n/a</span>';
  if(v!=null&&p){const x=(v-p)/p,good=k.inv?x<=0:x>=0;d=`<span class="${good?'up':'dn'}">${x>=0?'▲':'▼'} ${Math.abs(x*100).toFixed(1)}% YoY</span>`}
  return`<div class="card k"><div class="n">${k.n}</div><div class="v">${v==null?'–':k.fm(v)}</div><div class="d">${d}</div><div class="sp"><canvas id="sp${i}"></canvas></div></div>`}).join('');
 K.forEach((k,i)=>{CH['sp'+i]?.destroy();CH['sp'+i]=new Chart($('#sp'+i),{type:'line',data:{labels:ms,datasets:[{data:ms.map(m=>k.f(m,m)),borderColor:'#a51c30',backgroundColor:'#e8a317',tension:.3,pointRadius:2,borderWidth:2,spanGaps:true}]},
  options:{maintainAspectRatio:false,interaction:{mode:'index',intersect:false},plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>' '+k.fm(c.parsed.y)}}},scales:{x:{display:false},y:{display:false}}}})});
 // intake chart
 const gi=grp(E,'m'),il=Object.keys(gi).sort(),sm=(l,mode)=>il.map(m=>sum(gi[m].filter(r=>r.mode===mode),'enr'));
 mk('cIntake','bar',{labels:il,datasets:[{label:'On-Campus',data:sm(il,'On-Campus'),backgroundColor:'#a51c30',stack:'s',order:1},{label:'Online',data:sm(il,'Online'),backgroundColor:'#e08a97',stack:'s',order:1},
  {type:'line',label:'Target',data:il.map(m=>sum(gi[m],'tgt')),borderColor:'#e8a317',backgroundColor:'#e8a317',borderWidth:3,order:0}]},{o:{scales:{x:{stacked:true},y:{stacked:true,beginAtZero:true}}}});
 mk('cFunnel','bar',{labels:['Applications','Offers','Enrolled'],datasets:[{label:'Students',data:[sum(E,'apps'),sum(E,'offers'),sum(E,'enr')],backgroundColor:['#e08a97','#a51c30','#e8a317']}]},
  {o:{indexAxis:'y',scales:{x:{beginAtZero:true}}},cb:{afterLabel:c=>c.dataIndex?` ${pc(div(c.parsed.x,sum(E,'apps')))} of applications`:''}});
 // sales monthly
 const gm=grp(S,'m'),sl=Object.keys(gm).sort();
 mk('cMonthly','bar',{labels:sl,datasets:[{label:'Enrolled',data:sl.map(m=>sum(gm[m],'enr')),backgroundColor:'#a51c30',order:1},{type:'line',label:'Target',data:sl.map(m=>sum(gm[m],'tgt')),borderColor:'#e8a317',backgroundColor:'#e8a317',borderWidth:3,order:0}]},{o:{scales:{y:{beginAtZero:true}}}});
 const gt=grp(S,'team'),tl=Object.keys(gt).sort(),hi=t=>!F.team||F.team===t;
 mk('cTeam','bar',{labels:tl,datasets:[{label:'Enrolled',data:tl.map(t=>sum(gt[t],'enr')),backgroundColor:tl.map(t=>hi(t)?'#a51c30':'#a51c3040')},{label:'Target',data:tl.map(t=>sum(gt[t],'tgt')),backgroundColor:tl.map(t=>hi(t)?'#e8a317':'#e8a31740')}]},
  {o:{scales:{y:{beginAtZero:true}},onClick:(e,els,ch)=>{const i=ch.getElementsAtEventForMode(e,'index',{intersect:false},true)[0]?.index;if(i!=null){F.team=F.team===tl[i]?'':tl[i];$('#f-team').value=F.team;render()}}},
   cb:{afterLabel:c=>c.datasetIndex?'':` Achievement: ${pc(div(c.parsed.y,sum(gt[tl[c.dataIndex]],'tgt')))}`}});
 // tables
 const ach=v=>`<span class="pill ${v>=1?'g':v>=.9?'a':'r'}">${pc(v)}</span>`,AG=(rs,x)=>({...x,enr:sum(rs,'enr'),tgt:sum(rs,'tgt'),ach:div(sum(rs,'enr'),sum(rs,'tgt')),rev:sum(rs,'rev')});
 tbl('tProg',[['prog','Programme','l'],['level','Level','l'],['faculty','Faculty','l'],['enr','Enrolled',0,fmt],['tgt','Target',0,fmt],['ach','Achievement',0,ach],['intl','Intl %',0,(v,r)=>pc(v)],['rev','Revenue',0,rm]],
  Object.entries(grp(E,'prog')).map(([p,rs])=>({...AG(rs,{prog:p,level:rs[0].level,faculty:rs[0].faculty}),intl:div(sum(rs,'intl'),sum(rs,'enr'))})),'enr');
 tbl('tRep',[['rank','#','l'],['rep','Rep','l'],['team','Team','l'],['enr','Enrolled',0,fmt],['tgt','Target',0,fmt],['ach','Achv.',0,ach],['conv','Conv.',0,pc],['rev','Revenue',0,rm]],
  Object.entries(grp(S,'rep')).map(([p,rs])=>({...AG(rs,{rep:p,team:rs[0].team}),conv:div(sum(rs,'enr'),sum(rs,'leads'))})).sort((x,y)=>y.enr-x.enr).map((r,i)=>({...r,rank:i+1})),'enr');
 const roas=v=>`<span class="pill ${v>=8?'g':v>=4?'a':'r'}">${v.toFixed(1)}×</span>`;
 tbl('tChan',[['channel','Channel','l'],['spend','Spend',0,rm],['leads','Leads',0,fmt],['cpl','CPL',0,v=>'$'+v.toFixed(0)],['enr','Enrolled',0,fmt],['cac','CAC',0,v=>'$'+fmt(v)],['rev','Revenue',0,rm],['roas','ROAS',0,roas]],
  Object.entries(grp(M,'channel')).map(([c,rs])=>{const s=sum(rs,'spend'),l=sum(rs,'leads'),e=sum(rs,'enr'),r=sum(rs,'rev');return{channel:c,spend:s,leads:l,cpl:div(s,l),enr:e,cac:div(s,e),rev:r,roas:div(r,s)}}),'roas');
}
function tbl(id,cols,rows,def){const s=TS[id]??={k:def,d:-1};rows=[...rows].sort((x,y)=>((x[s.k]>y[s.k])-(x[s.k]<y[s.k]))*s.d);
 const el=$('#'+id);el.innerHTML='<thead><tr>'+cols.map(c=>`<th class="${c[2]?'l':''}" data-k="${c[0]}">${c[1]}${s.k===c[0]?(s.d<0?' ▼':' ▲'):''}</th>`).join('')+'</tr></thead><tbody>'+
 (rows.length?rows.map(r=>'<tr>'+cols.map(c=>`<td class="${c[2]?'l':''}">${c[3]?c[3](r[c[0]],r):r[c[0]]}</td>`).join('')+'</tr>').join(''):`<tr><td colspan="${cols.length}" class="l">No data for current filters</td></tr>`)+'</tbody>';
 el.querySelectorAll('th').forEach(h=>h.onclick=()=>{s.d=s.k===h.dataset.k?-s.d:-1;s.k=h.dataset.k;render()})}
// ---- events ----
const tabs=[...document.querySelectorAll('[role="tab"]')];
function showTab(view){tabs.forEach(tab=>{const selected=tab.dataset.view===view;tab.setAttribute('aria-selected',selected);tab.tabIndex=selected?0:-1;document.getElementById(tab.getAttribute('aria-controls')).hidden=!selected})}
tabs.forEach(tab=>{
 tab.onclick=()=>showTab(tab.dataset.view);
 tab.onkeydown=e=>{let i=tabs.indexOf(tab);if(e.key==='ArrowRight')i=(i+1)%tabs.length;else if(e.key==='ArrowLeft')i=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')i=0;else if(e.key==='End')i=tabs.length-1;else return;e.preventDefault();tabs[i].focus();showTab(tabs[i].dataset.view)};
});
const FACILITIES={
 widener:{type:'Research library',title:'Widener Library',description:'A landmark research library on Harvard Yard, Widener is a central part of Harvard Library and supports research across the humanities and social sciences.',image:'assets/widener-library.jpg',alt:'Widener Library entrance with banners',url:'https://library.harvard.edu/'},
 carpenter:{type:'Art and architecture',title:'Carpenter Center for the Visual Arts',description:'Harvard’s center for contemporary art, exhibitions, research, and public programs, housed in Le Corbusier’s only building in North America.',image:'assets/carpenter-center.jpg',alt:'The east facade of the Carpenter Center for the Visual Arts',url:'https://carpenter.center/about'},
 naturalHistory:{type:'Museum',title:'Harvard Museum of Natural History',description:'Explore Harvard’s natural history collections through exhibits about animals, fossils, minerals, and the natural world.',image:'assets/harvard-natural-history.jpg',alt:'The Harvard Museum of Natural History building',url:'https://hmnh.harvard.edu/'}
};
const facilityDialog=$('#facilityDialog');
document.querySelectorAll('[data-facility]').forEach(card=>card.onclick=()=>{
 const facility=FACILITIES[card.dataset.facility];
 $('#facilityType').textContent=facility.type;$('#facilityTitle').textContent=facility.title;
 $('#facilityDescription').textContent=facility.description;$('#facilityImage').src=facility.image;
 $('#facilityImage').alt=facility.alt;$('#facilityLink').href=facility.url;facilityDialog.showModal()
});
$('#facilityDialogClose').onclick=()=>facilityDialog.close();
facilityDialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();facilityDialog.close()}});
facilityDialog.addEventListener('click',e=>{if(e.target===facilityDialog)facilityDialog.close()});
const filterMq=window.matchMedia('(max-width:760px)');let filtersExpanded=false;
function syncFilters(){const compact=filterMq.matches;$('#filterControls').hidden=compact&&!filtersExpanded;$('#filterToggle').setAttribute('aria-expanded',String(!compact||filtersExpanded));$('#filterToggle').textContent=compact?(filtersExpanded?'Hide filters':'Show filters'):'Filters'}
$('#filterToggle').onclick=()=>{filtersExpanded=!filtersExpanded;syncFilters()};
window.addEventListener('resize',syncFilters);syncFilters();
FK.forEach(k=>$('#f-'+k).onchange=e=>{F[k]=e.target.value;render()});
$('#from').onchange=e=>{F.from=e.target.value;render()};$('#to').onchange=e=>{F.to=e.target.value;render()};
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>preset(b.dataset.p));
$('#clear').onclick=()=>{FK.forEach(k=>{F[k]='';$('#f-'+k).value=''});preset('all')};
$('#reset').onclick=()=>{$('#file').value='';setData(window.DEMO,'Demo data');showTab('dashboard')};
async function load(files){const raw={...RAW},got=[];
 try{for(const f of files){const wb=XLSX.read(await f.arrayBuffer(),{type:'array',cellDates:true});
  for(const n of wb.SheetNames){const rows=XLSX.utils.sheet_to_json(wb.Sheets[n],{defval:''}),h=Object.keys(rows[0]||{}).map(x=>x.trim());
   rows.forEach(r=>Object.keys(r).forEach(k=>{if(k!==k.trim()){r[k.trim()]=r[k];delete r[k]}}));
   const t=h.includes('Intake')?'enrolment':h.includes('Rep')?'sales':h.includes('Channel')&&h.includes('Spend')?'marketing':null;if(t){raw[t]=rows;got.push(t+' ('+rows.length+')')}}}
  if(!got.length)throw Error('No recognised columns. Expected Enrolment (Intake…), Sales (Rep…) or Marketing (Channel, Spend…) headers.');
  setData(raw,'Uploaded: '+got.join(', '));showTab('dashboard')}catch(e){alert('Upload failed: '+e.message)}}
const dz=$('#drop');$('#file').onchange=e=>load(e.target.files);
['dragover','dragenter'].forEach(t=>dz.addEventListener(t,e=>{e.preventDefault();dz.classList.add('over')}));
['dragleave','drop'].forEach(t=>dz.addEventListener(t,e=>{e.preventDefault();dz.classList.remove('over')}));
dz.addEventListener('drop',e=>load(e.dataTransfer.files));
setData(window.DEMO,'Demo data');
