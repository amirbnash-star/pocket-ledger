const DAY=864e5,iso=t=>new Date(t).toISOString().slice(0,10),ms=d=>Date.parse(d+'T00:00:00Z');
const addD=(d,n)=>iso(ms(d)+n*DAY),diffD=(a,b)=>Math.round((ms(b)-ms(a))/DAY);
const addM=(d,n)=>{const [y,m,x]=d.split('-').map(Number),t=new Date(Date.UTC(y,m-1+n,1)),l=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+1,0)).getUTCDate();return iso(Date.UTC(t.getUTCFullYear(),t.getUTCMonth(),Math.min(x,l)))};
const monthEnd=d=>addD(addM(d.slice(0,7)+'-01',1),-1);
const localToday=()=>{const n=new Date();return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`};
const holCache={};
function holidays(y){if(holCache[y])return holCache[y];const H=new Set(),wd=d=>new Date(ms(d)).getUTCDay();
const a=y%19,b=y/100|0,c=y%100,e=(19*a+b-(b/4|0)-((b-((b+8)/25|0)+1)/3|0)+15)%30,f=(32+2*(b%4)+2*(c/4|0)-e-c%4)%7,g=e+f-7*((a+11*e+22*f)/451|0)+114,E=iso(Date.UTC(y,(g/31|0)-1,g%31+1));
H.add(addD(E,-2));H.add(addD(E,1));
const firstMon=(m)=>{let d=iso(Date.UTC(y,m,1));while(wd(d)!==1)d=addD(d,1);return d},lastMon=m=>{let d=iso(Date.UTC(y,m+1,0));while(wd(d)!==1)d=addD(d,-1);return d};
H.add(firstMon(4));H.add(lastMon(4));H.add(lastMon(7));
let n=y+'-01-01';while([0,6].includes(wd(n)))n=addD(n,1);H.add(n);
const x=wd(y+'-12-25');H.add(x===6||x===0?y+'-12-27':y+'-12-25');const bx=wd(y+'-12-26');H.add(bx===6||bx===0?y+'-12-28':y+'-12-26');
return holCache[y]=H}
const isWork=d=>{const w=new Date(ms(d)).getUTCDay();return w!==0&&w!==6&&!holidays(+d.slice(0,4)).has(d)};
function shift(d,rule){if(rule==='same')return d;const s=rule==='before'?-1:1;while(!isWork(d))d=addD(d,s);return d}
const CLS={cash:'Everyday',savings:'Savings',invest:'Long term',card:'Credit card',bnpl:'Pay later',loan:'Loan',mortgage:'Mortgage'},DEBT=['card','bnpl','loan','mortgage'];
function occur(anchor,fr,from,to){const out=[];if(!anchor)return out;if(!fr||!(fr.n>0)){if(anchor>=from&&anchor<=to)out.push(anchor);return out}
let k;if(fr.unit==='m'){k=Math.floor(((+from.slice(0,4)-+anchor.slice(0,4))*12+(+from.slice(5,7)-+anchor.slice(5,7)))/fr.n)-1}else{k=Math.floor(diffD(anchor,from)/(fr.n*(fr.unit==='w'?7:1)))-1}
for(let i=0;i<5000;i++,k++){const d=fr.unit==='m'?addM(anchor,k*fr.n):addD(anchor,k*fr.n*(fr.unit==='w'?7:1));if(d>to)break;if(d>=from)out.push(d)}return out}
const perMonth=fr=>!fr||!(fr.n>0)?0:fr.unit==='m'?1/fr.n:(365.25/12)/(fr.n*(fr.unit==='w'?7:1));
const cur=(rec,d)=>{let r=null;for(const v of [...rec.versions].sort((a,b)=>a.eff<b.eff?-1:a.eff>b.eff?1:a.rec<b.rec?-1:1))if(v.eff<=d)r=v;return r};
const r2=x=>Math.round(x*100)/100;
function annuity(owed,rate,n,bal=0){if(n<=0)return owed;const i=rate/1200;if(!i)return (owed-bal)/n;return Math.max(0,(owed-bal/Math.pow(1+i,n))*i/(1-Math.pow(1+i,-n)))}
class Model{
constructor(R,today){this.R=R;this.today=today;this.S=R.settings;const L=Object.values(R);
this.accs=L.filter(r=>r.kind==='account'&&!r.archived);this.A=Object.fromEntries(L.filter(r=>r.kind==='account').map(a=>[a.id,a]));
this.bills=L.filter(r=>r.kind==='bill');this.incomes=L.filter(r=>r.kind==='income');this.plans=L.filter(r=>r.kind==='plan'&&!r.removed);this.onces=L.filter(r=>r.kind==='once'&&!r.removed);
this.spends=L.filter(r=>r.kind==='spend').flatMap(r=>Object.values(r.items||{})).filter(x=>!x.removed).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:b.at-a.at);this.memo={}}
cls(a){return (this.S.types.find(t=>t.id===a.type)||{cls:'cash'}).cls}
debt(a){return DEBT.includes(this.cls(a))}
fr(id){return this.S.freqs.find(f=>f.id===id)}
fx(a){return !a||!a.cur||a.cur==='GBP'?1:(+this.S.fx[a.cur]||0)}
latest(a){let l=null;for(const b of a.log||[])if(!l||b.date>l.date||(b.date===l.date&&b.at>l.at))l=b;return l}
planPays(p){const n=Math.max(1,+p.n),b=Math.floor(p.total*100/n)/100,fr=this.fr(p.freq),o=[];for(let i=0;i<n;i++){const s=fr.n*i,d=fr.unit==='m'?addM(p.first,s):addD(p.first,s*(fr.unit==='w'?7:1));o.push({date:d,amt:i===n-1?r2(p.total-b*(n-1)):b})}return o}
cardRate(a,d){return a.promoEnd&&d<=a.promoEnd?(+a.promoRate||0):(+a.rate||0)}
partRate(p,d){return p.until&&d>p.until&&p.next!==''&&p.next!=null?+p.next:+p.rate||0}
versioned(rec,from,to,rule,fn){const vs=[...rec.versions].sort((a,b)=>a.eff<b.eff?-1:a.eff>b.eff?1:a.rec<b.rec?-1:1);vs.forEach((v,i)=>{const end=i+1<vs.length?addD(vs[i+1].eff,-1):'9999-12-31';if(v.removed||end<v.eff)return;
for(const d of occur(v.date,this.fr(v.freq),addD(from,-12),addD(to,12))){if(d<v.eff||d>end||(v.end&&d>v.end))continue;const s=shift(d,v.weekend||rule);if(s>=from&&s<=to)fn(v,d,s)}})}
flows(from,to){const F=[];
for(const b of this.bills)this.versioned(b,from,to,'next',(v,n,d)=>F.push({date:d,t:'bill',id:b.id,name:v.name,amt:+v.amount,from:v.from,essential:v.essential}));
for(const b of this.incomes){const hit={};this.versioned(b,from,to,'before',(v,n,d)=>{if(b.recv&&b.recv[n])return;F.push({date:d,t:'income',id:b.id,name:v.name,amt:+v.amount,to:v.into,key:n})});
for(const [k,x] of Object.entries(b.recv||{}))if(x&&!x.removed&&x.date>=from&&x.date<=to)F.push({date:x.date,at:x.at,t:'income',id:b.id,name:x.name,amt:+x.amt,to:x.into,key:k,got:true})}
for(const a of this.accs){const c=this.cls(a),p=a.pay||{};if(c==='loan'||c==='mortgage'){for(const d of occur(p.date,{n:1,unit:'m'},addD(from,-12),addD(to,12))){const s=shift(d,p.weekend||'next');if(s>=from&&s<=to)F.push({date:s,t:'loan',id:a.id,name:a.name,from:p.from,to:a.id})}}
else if(c!=='bnpl'&&p.date&&p.mode)for(const d of occur(p.date,this.debt(a)?{n:1,unit:'m'}:this.fr(p.freq)||{n:1,unit:'m'},addD(from,-12),addD(to,12))){if(d<p.date)continue;const s=shift(d,p.weekend||'next');if(s>=from&&s<=to)F.push({date:s,t:this.debt(a)?'repay':'save',id:a.id,name:a.name,from:p.from,to:a.id})}}
for(const p of this.plans)this.planPays(p).forEach(x=>{if(x.date>=from&&x.date<=to)F.push({date:x.date,t:'plan',id:p.id,name:p.name,amt:x.amt,from:p.from,to:p.acc})});
for(const o of this.onces)if(o.date>=from&&o.date<=to)F.push({date:o.date,at:o.at,t:o.dir==='move'?'move':'once',id:o.id,name:o.name,amt:+o.amt,from:o.dir==='in'?null:o.from,to:o.dir==='out'?null:o.to});
return F.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.from?1:0)-(b.from?1:0))}
spendStats(){if(this.memo.ss)return this.memo.ss;const m=+this.S.avgMonths||0,first=this.spends.reduce((x,s)=>s.date<x?s.date:x,this.today);let from=m?addM(this.today,-m):first;if(first>from)from=first;const days=Math.max(7,diffD(from,this.today)+1);const cat={},acc={};let tot=0;
for(const s of this.spends){if(s.date<from||s.date>this.today||s.once)continue;const g=s.amt*this.fx(this.A[s.acc]);cat[s.cat]=(cat[s.cat]||0)+g;acc[s.acc]=(acc[s.acc]||0)+s.amt;tot+=g}
const k=(365.25/12)/days;for(const o of [cat,acc])for(const i in o)o[i]*=k;return this.memo.ss={total:tot*k,cat,acc,days,from}}
sim(to){if(this.memo[to])return this.memo[to];const T=this.today,pos={},lg={},parts={},known={};let start=T;
for(const a of this.accs){const l=this.latest(a),c=this.cls(a);known[a.id]=!!l;pos[a.id]=l?(this.debt(a)?-l.amt:+l.amt):0;lg[a.id]=l||{date:'9999-12-31',at:0};
if(c==='bnpl'){const pl=this.plans.filter(p=>p.acc===a.id);if(pl.length){known[a.id]=true;pos[a.id]=-pl.flatMap(p=>this.planPays(p)).filter(x=>x.date>T).reduce((s,x)=>s+x.amt,0);lg[a.id]={date:T,at:Infinity}}}
if(c==='loan'||c==='mortgage'){const ps=(a.parts||[]).filter(p=>+p.owed>0),sum=ps.reduce((s,p)=>s+ +p.owed,0),k=l&&sum?l.amt/sum:1;parts[a.id]=ps.map(p=>({...p,owed:p.owed*k}));if(!l&&sum){known[a.id]=true;pos[a.id]=-sum;lg[a.id]={date:a.created||T,at:0}}}
if(lg[a.id].date<start)start=lg[a.id].date}
if(diffD(start,T)>730)start=addD(T,-730);
const fl={},add=(f)=>(fl[f.date]=fl[f.date]||[]).push(f);this.flows(start,to).forEach(add);
for(const s of this.spends)if(s.date>=start&&s.date<=T)add({date:s.date,at:s.at,t:'spend',name:s.note||'',amt:s.amt,from:s.acc});
const avg=this.spendStats().acc,days=[],ev=[];
const can=(id,f)=>id&&id in pos&&(f.date>lg[id].date||(f.date===lg[id].date&&f.at&&f.at>lg[id].at));
for(let d=start;d<=to;d=addD(d,1)){const start0={...pos};
for(const f of fl[d]||[]){let amt=f.amt,princ=null;const A=this.A[f.to],F=this.A[f.from];
if(f.t==='repay'||f.t==='save'){const p=A.pay,owed=Math.max(0,-pos[f.to]);amt=p.mode==='pct'?Math.max(owed*(+p.pct||0)/100,+p.min||0):+p.amt||0;if(p.mode==='full')amt=owed;if(f.t==='repay'&&known[f.to])amt=Math.min(amt,owed)}
if(f.t==='loan'){amt=0;princ=0;for(const p of parts[f.to]||[]){if(p.owed<.005)continue;const n=Math.max(1,(+p.end.slice(0,4)-+d.slice(0,4))*12+(+p.end.slice(5,7)-+d.slice(5,7))+1),r=this.partRate(p,d),bl=+p.balloon||0,it=p.owed*r/1200;let pay=annuity(p.owed,r,n,bl);if(n===1&&bl&&d.slice(0,7)>=p.end.slice(0,7)&&p.payBalloon!==false)pay=p.owed+it;pay=Math.min(pay,p.owed+it);const apply=can(f.to,f);amt+=pay;princ+=pay-it;if(apply)p.owed=Math.max(0,p.owed-(pay-it))}}
amt=r2(amt);if(!amt)continue;
const fromG=f.from?this.fx(F):this.fx(A),cv=f.from&&f.to?(this.fx(A)?fromG/this.fx(A):0):1;
if(can(f.from,f))pos[f.from]-=amt;if(can(f.to,f))pos[f.to]+=princ!=null?princ*cv:amt*cv;
if(d>=T&&f.t!=='spend')ev.push({...f,amt,gbp:amt*fromG,princ})}
let spread=0;if(d>T){for(const id in avg)if(id in pos){const x=avg[id]/(365.25/12);pos[id]-=x;spread+=x*this.fx(this.A[id])}
if(d===monthEnd(d))for(const a of this.accs){const c=this.cls(a);if(['loan','mortgage','bnpl'].includes(c)||!known[a.id])continue;const r=c==='card'?this.cardRate(a,d):+a.rate||0;if(c==='card'&&a.pay&&a.pay.mode==='full')continue;if(r&&(c!=='card'?pos[a.id]>0:pos[a.id]<0))pos[a.id]+=pos[a.id]*r/1200}}
if(d>=T)days.push({date:d,pos:{...pos},spread})}
return this.memo[to]={days,ev,known}}
now(){return this.sim(this.today)}
netWorth(){const n=this.now();let own=0,owe=0;for(const a of this.accs){const g=(n.days[0].pos[a.id]||0)*this.fx(a);if(this.debt(a))owe+=Math.max(0,-g);else own+=g;own+=+a.property||0}return {own,owe,net:own-owe}}
loanPay(a){const d=addD(this.today,1),n=this.now();const ps=(a.parts||[]).filter(p=>+p.owed>0),sum=ps.reduce((s,p)=>s+ +p.owed,0),k=sum?Math.max(0,-n.days[0].pos[a.id])/sum:0;return ps.reduce((s,p)=>s+annuity(p.owed*k,this.partRate(p,d),Math.max(1,(+p.end.slice(0,4)-+d.slice(0,4))*12+(+p.end.slice(5,7)-+d.slice(5,7))+1),+p.balloon||0),0)}
debtPay(a){const c=this.cls(a),p=a.pay||{},owed=Math.max(0,-(this.now().days[0].pos[a.id]||0));if(c==='loan'||c==='mortgage')return this.loanPay(a);if(c==='bnpl')return this.plans.filter(x=>x.acc===a.id).reduce((s,x)=>s+(this.planPays(x).some(y=>y.date>this.today)?this.planPays(x)[0].amt*perMonth(this.fr(x.freq)):0),0);if(!p.mode)return 0;return Math.min(owed,p.mode==='full'?owed:p.mode==='pct'?Math.max(owed*(+p.pct||0)/100,+p.min||0):+p.amt||0)}
monthly(){if(this.memo.mo)return this.memo.mo;let bills=0,income=0,repay=0,save=0;const onCard={},ss=this.spendStats();
for(const b of this.bills){const v=cur(b,this.today)||b.versions.find(x=>!x.removed&&x.eff>this.today);if(!v||v.removed||(v.end&&v.end<this.today))continue;const m=v.amount*perMonth(this.fr(v.freq));bills+=m*this.fx(this.A[v.from]);if(this.A[v.from]&&this.cls(this.A[v.from])==='card')onCard[v.from]=(onCard[v.from]||0)+m}
for(const b of this.incomes){const v=cur(b,this.today)||b.versions.find(x=>!x.removed&&x.eff>this.today);if(!v||v.removed||(v.end&&v.end<this.today))continue;income+=v.amount*perMonth(this.fr(v.freq))*this.fx(this.A[v.into])}
for(const id in ss.acc)if(this.A[id]&&this.cls(this.A[id])==='card')onCard[id]=(onCard[id]||0)+ss.acc[id];
for(const a of this.accs){const c=this.cls(a),p=a.pay||{};if(this.debt(a))repay+=Math.max(0,this.debtPay(a)-(onCard[a.id]||0))*this.fx(a);else if(p.mode&&p.date)save+=(+p.amt||0)*perMonth(this.fr(p.freq)||{n:1,unit:'m'})*this.fx(this.A[p.from]||a)}
const exp=bills+ss.total+repay;return this.memo.mo={bills,income,repay,save,spend:ss.total,exp,spare:income-exp-save}}
cover(to){const s=this.sim(to),buf=+this.S.buffer||0,out=[];for(const a of this.accs){const c=this.cls(a);if(!['cash','savings'].includes(c)||!s.known[a.id])continue;let low=Infinity,ld=this.today,neg=null;for(const d of s.days){const x=d.pos[a.id];if(x<low-.005){low=x;ld=d.date}if(x<-.005&&!neg)neg=d.date}const used=s.ev.some(e=>e.from===a.id);out.push({a,c,low,lowDate:ld,neg,used,state:low<-.005?(-low>(+a.limit||0)+.005?'bad':'over'):low<buf&&used?'tight':'ok'})}
const moves=[],spare=Object.fromEntries(out.map(o=>[o.a.id,Math.max(0,o.low-(o.c==='cash'?buf:0))]));
for(const o of out.filter(o=>o.low<0).sort((x,y)=>x.neg<y.neg?-1:1)){let need=-o.low;for(const d of out.filter(d=>d.a.id!==o.a.id&&!d.a.noGive&&(d.a.cur||'GBP')===(o.a.cur||'GBP')).sort((x,y)=>(x.c==='cash'?0:1)-(y.c==='cash'?0:1)||(+x.a.rate||0)-(+y.a.rate||0))){if(need<.005)break;const x=Math.min(need,spare[d.a.id]);if(x<1)continue;const m=Math.min(spare[d.a.id],Math.ceil(x));spare[d.a.id]-=m;need-=m;moves.push({from:d.a.id,to:o.a.id,amt:r2(m),date:o.neg})}if(need>.5)moves.push({to:o.a.id,short:need,date:o.neg})}return {rows:out,moves}}
safe(){const T=this.today,s=this.sim(addD(T,35)),nx=s.ev.find(e=>e.t==='income'&&!e.got&&e.date>T),end=nx?addD(nx.date,-1):addD(T,29),n=diffD(T,end)+1;let sum=0,any=false;const buf=+this.S.buffer||0;
for(const a of this.accs){if(this.cls(a)!=='cash'||!s.known[a.id])continue;any=true;let run=s.days[0].pos[a.id],low=run;for(const d of s.days.slice(1)){if(d.date>end)break;for(const e of s.ev){if(e.date!==d.date)continue;if(e.from===a.id)run-=e.amt;if(e.to===a.id)run+=e.amt}low=Math.min(low,run)}sum+=low*this.fx(a)-buf}
const due=s.ev.filter(e=>e.date>T&&e.date<=end&&e.from&&this.A[e.from]&&this.cls(this.A[e.from])==='cash'&&!(e.to&&this.A[e.to]&&this.cls(this.A[e.to])==='cash')).reduce((x,e)=>x+e.gbp,0);
return {any,amt:sum,day:Math.max(0,sum)/n,n,end,next:nx,due}}
debts(){const n=this.now();return this.accs.filter(a=>this.debt(a)&&(this.cls(a)!=='mortgage'||this.S.incMortgage)).map(a=>{const c=this.cls(a),ps=(a.parts||[]).filter(p=>+p.owed>0),w=ps.reduce((s,p)=>s+ +p.owed,0),rate=c==='card'?this.cardRate(a,this.today):c==='bnpl'?0:w?ps.reduce((s,p)=>s+p.owed*this.partRate(p,this.today),0)/w:+a.rate||0;return {id:a.id,a,c,name:a.name,owed:Math.max(0,-n.days[0].pos[a.id])*this.fx(a),rate,pay:this.debtPay(a)*this.fx(a)}}).filter(d=>d.owed>.5)}
payoff(mode,extra){const D=this.debts().map(d=>({...d,bal:d.owed})),budget=D.reduce((s,d)=>s+d.pay,0)+(mode==='own'?0:extra);let it=0,m=0;const done={};
while(D.some(d=>d.bal>.005)&&m<600){m++;const dt=addM(this.today,m);for(const d of D){if(d.bal<=.005)continue;const r=d.c==='card'?this.cardRate(d.a,dt):d.rate,x=d.bal*r/1200;d.bal+=x;it+=x}
let left=budget;for(const d of D){if(d.bal<=.005)continue;const p=Math.min(d.bal,d.pay);d.bal-=p;left-=p}
if(mode!=='own')for(const d of D.filter(d=>d.bal>.005).sort((a,b)=>mode==='rate'?(b.c==='card'?this.cardRate(b.a,dt):b.rate)-(a.c==='card'?this.cardRate(a.a,dt):a.rate)||a.bal-b.bal:a.bal-b.bal)){const p=Math.min(d.bal,Math.max(0,left));d.bal-=p;left-=p}
for(const d of D)if(d.bal<=.005&&!done[d.id])done[d.id]=m}
return {months:D.some(d=>d.bal>.005)?null:m,interest:it,done}}
}
function parseCSV(t){const rows=[];let r=[],c='',q=false;t=t.replace(/^﻿/,'');for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}else if(x==='"')q=true;else if(x===','||x==='\t'||x===';'){r.push(c.trim());c=''}else if(x==='\n'){r.push(c.trim());if(r.some(Boolean))rows.push(r);r=[];c=''}else if(x!=='\r')c+=x}r.push(c.trim());if(r.some(Boolean))rows.push(r);return rows}
function csvDate(s){let m;if(m=s.match(/^(\d{4})[-\/](\d\d?)[-\/](\d\d?)/))return okD(m[1],m[2],m[3]);if(m=s.match(/^(\d\d?)[-\/. ](\d\d?)[-\/. ](\d{2,4})/))return okD(m[3].length===2?'20'+m[3]:m[3],m[2],m[1]);if(m=s.match(/^(\d\d?)[- ]([A-Za-z]{3})[a-z]*[- ,]+(\d{2,4})/)){const k='janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[2].toLowerCase());if(k>=0&&k%3===0)return okD(m[3].length===2?'20'+m[3]:m[3],k/3+1,m[1])}return null}
function okD(y,m,d){const s=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`,t=ms(s);return !isNaN(t)&&iso(t)===s?s:null}
const csvNum=s=>{if(!s)return 0;const neg=/^\(.*\)$/.test(s)||s.includes('-'),n=parseFloat(s.replace(/[^\d.]/g,''));return isNaN(n)?0:neg?-n:n};
function readBank(text){const rows=parseCSV(text);let hi=rows.findIndex(r=>r.some(c=>/date/i.test(c))&&r.some(c=>/amount|paid out|money out|debit|value/i.test(c)));if(hi<0)return {error:'No header row with a date and an amount column was found.'};const h=rows[hi],f=re=>h.findIndex(c=>re.test(c));
const di=f(/date/i),oi=f(/paid out|money out|debit/i),ii=f(/paid in|money in|credit/i),ai=f(/^amount|amount|^value/i),ni=f(/description|merchant|payee|^name|counter|details|reference|narrative/i);const out=[];let bad=0,split=oi>=0&&ii>=0;
for(const r of rows.slice(hi+1)){const d=csvDate(r[di]||'');const amt=split?Math.abs(csvNum(r[oi]))-Math.abs(csvNum(r[ii])):-csvNum(r[ai>=0?ai:oi]);if(!d||!amt){bad++;continue}out.push({date:d,name:(r[ni]||'').slice(0,80),amt:r2(amt)})}
const seen={};for(const o of out){const k=`${o.date}|${o.amt}|${o.name.toLowerCase()}`;seen[k]=(seen[k]||0)+1;o.key=k+'|'+seen[k]}return {rows:out,bad,split}}
// first-run quick start: one current account and one monthly pay, enough for safe-to-spend
function starter({bal,pay,payday},today,now,id){const a='acc-'+id,i='income-'+id;return {[a]:{id:a,kind:'account',name:'Current account',type:'cur',cur:'GBP',parts:[],pay:{},log:[{date:today,at:now,amt:bal}],created:today},[i]:{id:i,kind:'income',recv:{},versions:[{name:'Pay',itype:'sal',amount:pay,freq:'m',date:payday,into:a,weekend:'',end:'',eff:today,rec:new Date(now).toISOString(),removed:false}]}}}
