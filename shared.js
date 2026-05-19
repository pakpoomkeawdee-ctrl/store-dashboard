'use strict';
/* ============================================================
   SHARED CONFIG & UTILITIES — loaded by every page
============================================================ */

const CFG = {
  REFRESH_MS: 30000,
  STORES: [
    { id:'store1', name:'ร้านนมตุ๋น',           short:'นมตุ๋น',
      sheetId:'1ip03vxuasGaXhUMzXBCnBI-qScEqGO6iyiAvLNe20AI',
      color:'#4f9ff0', rgb:'79,159,240',  glow:'rgba(79,159,240,.14)',  icon:'🥛', pageUrl:'store1.html' },
    { id:'store2', name:'ร้านภัสสรสุกี้',       short:'ภัสสรสุกี้',
      sheetId:'1CTjtIQzjw4EiZJoqFLJQi5_WqXLYsrIzjK2cWyYhXCQ',
      color:'#f87239', rgb:'248,114,57',  glow:'rgba(248,114,57,.14)',  icon:'🍲', pageUrl:'store2.html' },
    { id:'store3', name:'ร้านข้าวสุกี้ไข่ข้น',   short:'ข้าวสุกี้',
      sheetId:'1bURPOiYwqG25JuObwYNrPYMJU09Vd1HUz_-K4eZQmdc',
      color:'#f0c040', rgb:'240,192,64',  glow:'rgba(240,192,64,.14)',  icon:'🍳', pageUrl:'store3.html' }
  ]
};

/* ── HELPERS ─────────────────────────────────────────── */
const pad = n => String(n).padStart(2,'0');
function fmt(n,dec=0){ if(n==null||isNaN(n)) return '0'; return Number(n).toLocaleString('th-TH',{minimumFractionDigits:dec,maximumFractionDigits:dec}); }
function fmtC(n){ if(n>=1e6) return (n/1e6).toFixed(1)+'M'; if(n>=1e3) return (n/1e3).toFixed(1)+'K'; return fmt(n); }
function dk(d){ return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
function mk(d){ return d.getFullYear()+'-'+pad(d.getMonth()+1); }
function rand(a,b){ return Math.floor(Math.random()*(b-a+1))+a; }
function killChart(k){ if(typeof S!=='undefined'&&S.charts&&S.charts[k]){ S.charts[k].destroy(); delete S.charts[k]; } }
function hasChart(){ return typeof Chart!=='undefined'; }
function fmtDateTH(d){ if(!d) return ''; return d.toLocaleDateString('th-TH',{day:'numeric',month:'short'}); }
function toISO(d){ return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }

/* ── SIDEBAR ─────────────────────────────────────────── */
function toggleSidebar(){ document.getElementById('sidebar').classList.toggle('open'); document.getElementById('overlay').classList.toggle('on'); }
function closeSidebar(){ document.getElementById('sidebar').classList.remove('open'); document.getElementById('overlay').classList.remove('on'); }
function scrollTo(id){ document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'}); closeSidebar(); }

/* ── TOAST ───────────────────────────────────────────── */
let _toastT;
function toast(msg,ms=3000){
  const el=document.getElementById('toast');
  if(!el) return;
  el.textContent=msg; el.classList.add('show');
  clearTimeout(_toastT); _toastT=setTimeout(()=>el.classList.remove('show'),ms);
}
function setSbStatus(msg){ const el=document.getElementById('sbStatus'); if(el) el.textContent=msg; }

/* ── DATE PICKER ─────────────────────────────────────── */
function fmtRangeLabel(range,cStart,cEnd){
  const m={today:'วันนี้',yesterday:'เมื่อวาน',week:'7 วันล่าสุด',month:'เดือนนี้',all:'ทั้งหมด',custom:'กำหนดเอง'};
  if(range==='custom'&&cStart&&cEnd) return fmtDateTH(cStart)+' – '+fmtDateTH(cEnd);
  return m[range]||range;
}

function toggleDatePicker(){
  const pop=document.getElementById('datepickerPopover'); if(!pop) return;
  if(pop.style.display!=='none'){ closeDatePicker(); return; }
  const now=new Date();
  const fromEl=document.getElementById('dpFrom'), toEl=document.getElementById('dpTo');
  if(typeof S!=='undefined'&&S.customStart&&S.customEnd){ fromEl.value=toISO(S.customStart); toEl.value=toISO(S.customEnd); }
  else { const y=new Date(now); y.setDate(y.getDate()-1); fromEl.value=toISO(y); toEl.value=toISO(now); }
  pop.style.display='block';
  setTimeout(()=>document.addEventListener('click',_dpOut),50);
}
function _dpOut(e){ const w=document.querySelector('.dp-wrap'); if(w&&!w.contains(e.target)) closeDatePicker(); }
function closeDatePicker(){ const p=document.getElementById('datepickerPopover'); if(p) p.style.display='none'; document.removeEventListener('click',_dpOut); }
function applyCustomRange(){
  const f=document.getElementById('dpFrom'),t=document.getElementById('dpTo');
  if(!f.value||!t.value){ toast('⚠️ กรุณาเลือกวันที่ให้ครบ'); return; }
  const s=new Date(f.value), e=new Date(t.value); e.setHours(23,59,59,999);
  if(s>e){ toast('⚠️ วันเริ่มต้นต้องก่อนวันสิ้นสุด'); return; }
  if(typeof S!=='undefined'){ S.customStart=s; S.customEnd=e; }
  closeDatePicker();
  const lbl=document.getElementById('customPillLabel');
  if(lbl) lbl.textContent=fmtDateTH(s)+' – '+fmtDateTH(e);
  if(typeof setRange==='function') setRange('custom');
}

/* ── DEMO DATA ───────────────────────────────────────── */
function buildDemoData(store){
  const now=new Date(), todayKey=dk(now), curM=mk(now);
  const saleByDay={}, orderByDay={};
  for(let i=89;i>=0;i--){
    const d=new Date(now); d.setDate(d.getDate()-i);
    const k=dk(d); const base=store.id==='store2'?6000:store.id==='store3'?4500:5500;
    const wk=d.getDay(); const wBonus=(wk===5||wk===6)?1.4:1;
    saleByDay[k]=rand(base*0.6,base*1.4)*wBonus;
    orderByDay[k]=rand(15,80)*wBonus;
  }
  const todaySales=saleByDay[todayKey]||rand(3000,8000);
  const todayOrders=orderByDay[todayKey]||rand(15,60);
  const curMKeys=Object.keys(saleByDay).filter(k=>k.startsWith(curM));
  const monthSales=curMKeys.reduce((s,k)=>s+(saleByDay[k]||0),0);
  const monthOrders=curMKeys.reduce((s,k)=>s+(orderByDay[k]||0),0);
  const prevM=mk(new Date(now.getFullYear(),now.getMonth()-1,1));
  const prevMKeys=Object.keys(saleByDay).filter(k=>k.startsWith(prevM));
  const prevSales=prevMKeys.reduce((s,k)=>s+(saleByDay[k]||0),0);
  const growth=prevSales>0?(monthSales-prevSales)/prevSales*100:rand(5,25);
  const last30=[];
  for(let i=29;i>=0;i--){ const d=new Date(now);d.setDate(d.getDate()-i);last30.push(dk(d)); }
  const dailySeries=last30.map(k=>({date:k,sales:saleByDay[k]||0}));
  const last6M=[];
  for(let i=5;i>=0;i--){
    const d=new Date(now.getFullYear(),now.getMonth()-i,1), k=mk(d);
    const lbl=d.toLocaleDateString('th-TH',{month:'short',year:'2-digit'});
    last6M.push({key:k,label:lbl,sales:Object.keys(saleByDay).filter(dk=>dk.startsWith(k)).reduce((s,dk)=>s+(saleByDay[dk]||0),0)});
  }
  const byHour={};
  const peakHours=[9,10,11,12,13,14,17,18,19,20,21,22];
  peakHours.forEach(h=>{ byHour[h]=rand(800,3000); });
  const peakH=Object.entries(byHour).sort((a,b)=>b[1]-a[1])[0][0];
  const menus={
    store1:['นมตุ๋นต้นตำรับ','นมตุ๋นชา','นมตุ๋นช็อกโกแลต','ชานมไข่มุก','นมตุ๋นมัทฉะ','ชาเย็น','โกโก้ร้อน','นมตุ๋นวานิลลา'],
    store2:['สุกี้น้ำ','สุกี้แห้ง','ข้าวผัด','ต้มยำ','ชาบู','หมูกระทะ','ผัดไทย','ข้าวหน้าเนื้อ'],
    store3:['ข้าวสุกี้ไข่ข้น','ข้าวผัดไข่','สุกี้ไข่พิเศษ','ข้าวหมูแดง','ข้าวกะเพรา','ผัดกะเพราไข่ดาว','ข้าวมันไก่','ต้มข่าไก่']
  };
  const topItems=(menus[store.id]||menus.store1).map((name,i)=>({
    name,sales:rand(2000,12000)*(1-i*0.08),qty:rand(20,150)*(1-i*0.07),store
  })).sort((a,b)=>b.sales-a.sales);
  return {
    store, hasData:false, hasError:false, isDemo:true,
    todaySales, todayOrders, monthSales, monthOrders,
    prevSales, growth, avgOrder:monthOrders>0?monthSales/monthOrders:0,
    totalProfit:monthSales*rand(15,25)/100,
    dailySeries, last6M, byHour, peakH:+peakH, topItems,
    totalRec:Object.keys(saleByDay).length
  };
}

/* ── FETCH SHEET (JSONP) ─────────────────────────────── */
function fetchSheet(sheetId,sheetName=''){
  return new Promise((resolve,reject)=>{
    const cb='__gviz_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
    const qs='tqx=out:json;responseHandler:'+cb+(sheetName?'&sheet='+encodeURIComponent(sheetName):'');
    const url='https://docs.google.com/spreadsheets/d/'+sheetId+'/gviz/tq?'+qs;
    const timer=setTimeout(()=>{ cleanup(); reject(new Error('Timeout 15s')); },15000);
    function cleanup(){ clearTimeout(timer); try{delete window[cb];}catch(e){} const el=document.getElementById('_s_'+cb); if(el)el.remove(); }
    window[cb]=function(data){ cleanup(); if(!data){reject(new Error('Empty'));return;} if(data.status==='error'){reject(new Error(JSON.stringify(data.errors)));return;} resolve(data.table||{cols:[],rows:[]}); };
    const s=document.createElement('script'); s.id='_s_'+cb; s.src=url;
    s.onerror=()=>{ cleanup(); reject(new Error('Script load failed')); };
    document.head.appendChild(s);
  });
}

/* ── DETECT COLUMNS ──────────────────────────────────── */
function detectCols(cols){
  const cm={date:-1,sales:-1,orders:-1,qty:-1,price:-1,item:-1,profit:-1,cost:-1,time:-1};
  const dateR=/วัน|date/i;
  // Sales: priority exact match → "รายรับสุทธิ" first, fallback to fuzzy
  const salesExact=/รายรับสุทธิ/i;
  const salesR=/ยอด|รายรับ|revenue|sale|income|เงิน/i;
  const ordR=/ออเดอร์|order|รายการ|จำนวน.*(ออ|ออเดอร์)/i, qtyR=/จำนวน|qty|quantity|ชิ้น|แก้ว/i;
  const priceR=/ราคา|price|unit|per/i, itemR=/เมนู|menu|item|ชื่อ|สินค้า|product/i;
  const profitR=/กำไร|profit/i, costR=/ต้นทุน|cost|expense/i, timeR=/เวลา|time|ชั่วโมง/i;

  // Pass 1 — priority: "รายรับสุทธิ" (เช่น "รายรับสุทธิ ฿") จับยอดขายก่อนเสมอ
  cols.forEach((c,i)=>{
    const l=(c.label||c.id||'').trim();
    if(l.includes('รายรับสุทธิ')) cm.sales=i;   // "รายรับสุทธิ ฿" wins over everything
  });

  // Pass 2 — fuzzy fallback for columns not yet matched
  cols.forEach((c,i)=>{
    const l=(c.label||c.id||'').toLowerCase();
    if(cm.date<0  &&dateR.test(l))    cm.date=i;
    if(cm.sales<0 &&salesR.test(l))   cm.sales=i;  // only if exact pass didn't match
    if(cm.orders<0&&ordR.test(l))     cm.orders=i;
    if(cm.qty<0   &&qtyR.test(l))     cm.qty=i;
    if(cm.price<0 &&priceR.test(l))   cm.price=i;
    if(cm.item<0  &&itemR.test(l))    cm.item=i;
    if(cm.profit<0&&profitR.test(l))  cm.profit=i;
    if(cm.cost<0  &&costR.test(l))    cm.cost=i;
    if(cm.time<0  &&timeR.test(l))    cm.time=i;
  });
  return cm;
}

/* ── PARSE HELPERS ───────────────────────────────────── */
function parseDate(v){
  if(v==null||v==='') return null;
  if(typeof v==='string'&&v.startsWith('Date(')){
    const m=v.match(/Date\((\d+),(\d+),(\d+)/); if(m) return new Date(+m[1],+m[2],+m[3]);
  }
  if(v instanceof Date) return isNaN(v)?null:v;
  const str=String(v).trim();
  const sep=str.match(/^(\d{1,4})([\/\-\.])(\d{1,2})\2(\d{2,4})$/);
  if(sep){ let a=+sep[1],b=+sep[3],c=+sep[4]; if(a>2500)a-=543; if(c>2500)c-=543; if(a>1900) return new Date(a,b-1,c); if(c>1900) return new Date(c,b-1,a); }
  const d=new Date(str); return isNaN(d)?null:d;
}
function parseNum(v){ if(v==null||v==='') return 0; const n=parseFloat(String(v).replace(/[,\s฿]/g,'')); return isNaN(n)?0:n; }

/* ── PROCESS STORE DATA ──────────────────────────────── */
function processStore(rawTable,store,range,cStart,cEnd){
  range=range||(typeof S!=='undefined'?S.range:'today');
  cStart=cStart||(typeof S!=='undefined'?S.customStart:null);
  cEnd=cEnd||(typeof S!=='undefined'?S.customEnd:null);
  const {cols,rows}=rawTable;
  if(!cols||!rows||!rows.length) return buildDemoData(store);
  const cm=detectCols(cols);
  const gv=(c,idx)=>(idx>=0&&c[idx])?c[idx].v:null;
  const gf=(c,idx)=>(idx>=0&&c[idx])?(c[idx].f??c[idx].v):null;
  const now=new Date(), todayKey=dk(now), curM=mk(now);
  const prevMDate=new Date(now.getFullYear(),now.getMonth()-1,1), prevM=mk(prevMDate);
  const records=rows.map(row=>{
    const c=row.c||[];
    const sales=parseNum(gv(c,cm.sales)), qty=parseNum(gv(c,cm.qty)), price=parseNum(gv(c,cm.price));
    return { date:parseDate(gv(c,cm.date)), sales:(!sales&&price>0&&qty>0)?price*qty:sales,
      orders:parseNum(gv(c,cm.orders)), qty, item:(gf(c,cm.item)??gv(c,cm.item))||null,
      profit:parseNum(gv(c,cm.profit)), cost:parseNum(gv(c,cm.cost)), timeRaw:gv(c,cm.time) };
  }).filter(r=>r.date||r.sales>0||r.item);
  function sumS(arr){ return arr.reduce((s,r)=>s+r.sales,0); }
  function sumO(arr){ return arr.reduce((s,r)=>s+Math.max(r.orders,r.qty,r.sales>0?1:0),0); }
  function inRange(recs,rng){
    const weekAgo=new Date(now); weekAgo.setDate(weekAgo.getDate()-7);
    const mStart=new Date(now.getFullYear(),now.getMonth(),1);
    const yest=new Date(now); yest.setDate(yest.getDate()-1); const yKey=dk(yest);
    if(rng==='today')     return recs.filter(r=>r.date&&dk(r.date)===todayKey);
    if(rng==='yesterday') return recs.filter(r=>r.date&&dk(r.date)===yKey);
    if(rng==='week')      return recs.filter(r=>r.date&&r.date>=weekAgo);
    if(rng==='month')     return recs.filter(r=>r.date&&r.date>=mStart);
    if(rng==='custom'&&cStart&&cEnd) return recs.filter(r=>r.date&&r.date>=cStart&&r.date<=cEnd);
    return recs;
  }
  const selectedR=inRange(records,range);
  const curMR=records.filter(r=>r.date&&mk(r.date)===curM);
  const prevMR=records.filter(r=>r.date&&mk(r.date)===prevM);
  const monthSales=sumS(curMR), prevSales=sumS(prevMR);
  const growth=prevSales>0?(monthSales-prevSales)/prevSales*100:(monthSales>0?100:0);
  const monthOrders=sumO(curMR)||curMR.length;
  const last30=[];
  for(let i=29;i>=0;i--){ const d=new Date(now);d.setDate(d.getDate()-i);last30.push(dk(d)); }
  const sdm={};records.forEach(r=>{if(r.date){const k=dk(r.date);sdm[k]=(sdm[k]||0)+r.sales;}});
  const dailySeries=last30.map(d=>({date:d,sales:sdm[d]||0}));
  const last6M=[];
  for(let i=5;i>=0;i--){
    const d=new Date(now.getFullYear(),now.getMonth()-i,1), k=mk(d);
    const lbl=d.toLocaleDateString('th-TH',{month:'short',year:'2-digit'});
    last6M.push({key:k,label:lbl,sales:records.filter(r=>r.date&&mk(r.date)===k).reduce((s,r)=>s+r.sales,0)});
  }
  const byHour={};
  records.forEach(r=>{
    let h=null; const t=r.timeRaw;
    if(typeof t==='number'&&t>=0&&t<1) h=Math.floor(t*24);
    else if(typeof t==='string'){const hm=t.match(/^(\d{1,2}):/);if(hm)h=parseInt(hm[1]);}
    else if(r.date&&r.date.getHours()>0) h=r.date.getHours();
    if(h!==null&&h>=0&&h<24) byHour[h]=(byHour[h]||0)+r.sales;
  });
  const peakEntry=Object.entries(byHour).sort((a,b)=>b[1]-a[1])[0];
  const peakH=peakEntry?+peakEntry[0]:-1;
  const iS={},iQ={};
  records.forEach(r=>{if(r.item){const n=String(r.item).trim();if(n){iS[n]=(iS[n]||0)+r.sales;iQ[n]=(iQ[n]||0)+Math.max(r.qty,1);}}});
  const topItems=Object.entries(iS).map(([name,sales])=>({name,sales,qty:iQ[name]||0,store})).sort((a,b)=>b.sales-a.sales).slice(0,10);
  return {
    store, hasData:true, hasError:false, isDemo:false, totalRec:records.length,
    todaySales:sumS(selectedR), todayOrders:sumO(selectedR),
    monthSales, monthOrders, prevSales, growth,
    avgOrder:sumO(selectedR)>0?sumS(selectedR)/sumO(selectedR):0,
    totalProfit:curMR.reduce((s,r)=>s+r.profit,0)||monthSales*0.18,
    dailySeries, last6M, byHour, peakH, topItems
  };
}

/* ── CHART BASE CONFIG ───────────────────────────────── */
const TT={backgroundColor:'#191921',borderColor:'rgba(255,255,255,.1)',borderWidth:1,titleColor:'#fafaf9',bodyColor:'#908b84',padding:11,cornerRadius:10};
const AX={
  x:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#4a4440',font:{size:10}},border:{color:'rgba(255,255,255,.05)'}},
  y:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#4a4440',font:{size:10},callback:v=>'฿'+fmtC(v)},border:{color:'rgba(255,255,255,.05)'}}
};

/* ── SIDEBAR HTML BUILDER ────────────────────────────── */
function buildSidebar(activePage){
  // activePage: 'index' | 'store1' | 'store2' | 'store3'
  const nav=(id,label,icon,url)=>`
    <a href="${url}" class="nav-item${activePage===id?' active':''}" onclick="closeSidebar()">
      <span class="nav-icon">${icon}</span>${label}
    </a>`;
  return `
  <aside class="sidebar" id="sidebar">
    <div class="sb-logo">
      <div class="sb-logo-mark">yy.</div>
      <div class="sb-logo-name">Multi-Store Console</div>
      <div class="sb-logo-sub">SALES DASHBOARD</div>
    </div>
    <nav class="sb-nav">
      <div class="sb-section">เมนูหลัก</div>
      ${nav('index','ภาพรวมธุรกิจ','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>','index.html')}
      <div class="sb-section">สาขา</div>
      ${CFG.STORES.map(s=>`
      <a href="${s.pageUrl}" class="store-link${activePage===s.id?' active':''}" onclick="closeSidebar()">
        <span class="store-dot-sm" style="background:${s.color};${activePage===s.id?'box-shadow:0 0 6px '+s.color+';':''}"></span>
        <span class="store-link-name">${s.name}</span>
      </a>`).join('')}
      <div class="sb-section">รายงาน</div>
      <a href="#" class="nav-item" onclick="toast('🚧 กำลังพัฒนา');return false;">
        <span class="nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></span>รายงานประจำเดือน
      </a>
      <a href="#" class="nav-item" onclick="toast('🚧 กำลังพัฒนา');return false;">
        <span class="nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg></span>ตั้งค่าระบบ
      </a>
    </nav>
    <div class="sb-footer">
      <div class="refresh-pill">
        <div class="live-dot"></div>
        <span id="sbStatus">กำลังโหลด...</span>
      </div>
    </div>
  </aside>
  <div id="overlay" onclick="closeSidebar()"></div>`;
}

/* ── DATE FILTER BAR ─────────────────────────────────── */
function buildDateBar(){
  return `
  <div class="pill-group" id="pillGroup">
    <button class="pill active" data-r="today"     onclick="setRange('today')">วันนี้</button>
    <button class="pill"        data-r="yesterday" onclick="setRange('yesterday')">เมื่อวาน</button>
    <button class="pill"        data-r="week"      onclick="setRange('week')">7 วัน</button>
    <button class="pill"        data-r="month"     onclick="setRange('month')">เดือนนี้</button>
    <button class="pill"        data-r="all"       onclick="setRange('all')">ทั้งหมด</button>
    <div class="dp-wrap">
      <button class="pill cal-pill" data-r="custom" id="customPill" onclick="toggleDatePicker()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        <span id="customPillLabel">เลือกวัน</span>
      </button>
      <div id="datepickerPopover" class="datepicker-popover" style="display:none;">
        <div class="dp-title">เลือกช่วงวันที่</div>
        <div class="dp-row">
          <label>ตั้งแต่<input type="date" id="dpFrom"></label>
          <label>ถึง<input type="date" id="dpTo"></label>
        </div>
        <div class="dp-actions">
          <button class="dp-cancel" onclick="closeDatePicker()">ยกเลิก</button>
          <button class="dp-apply"  onclick="applyCustomRange()">ใช้งาน</button>
        </div>
      </div>
    </div>
  </div>`;
}

/* ── MINI SPARKLINE ──────────────────────────────────── */
function renderMini(canvasId,series,color,rgb){
  if(!hasChart()) return;
  killChart(canvasId);
  const canvas=document.getElementById(canvasId); if(!canvas) return;
  S.charts[canvasId]=new Chart(canvas,{type:'line',data:{labels:series.map((_,i)=>i),datasets:[{data:series.map(p=>p.sales),borderColor:color,borderWidth:1.5,pointRadius:0,fill:true,backgroundColor:`rgba(${rgb},.08)`,tension:.4}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{enabled:false}},scales:{x:{display:false},y:{display:false}},elements:{line:{tension:.4}}}});
}

/* ── EXPORT CSV ──────────────────────────────────────── */
function doExport(rows,filename){
  const csv=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
  const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv;charset=utf-8'})),download:filename||('export_'+new Date().toISOString().slice(0,10)+'.csv')});
  document.body.appendChild(a); a.click(); setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(a.href);},100);
}
