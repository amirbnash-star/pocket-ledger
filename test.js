const fs=require('fs'),assert=require('assert');const src=fs.readFileSync(__dirname+'/engine.js','utf8');
const {Model,holidays,shift,occur,readBank,addD}=new Function(src+';return {Model,holidays,shift,occur,readBank,addD}')();
assert.deepEqual([...holidays(2026)].sort(),['2026-01-01','2026-04-03','2026-04-06','2026-05-04','2026-05-25','2026-08-31','2026-12-25','2026-12-28']);
assert.deepEqual([...holidays(2027)].filter(x=>x>'2027-12').sort(),['2027-12-27','2027-12-28']);
assert.equal(shift('2026-12-26','next'),'2026-12-29');assert.equal(shift('2026-12-27','before'),'2026-12-24');
assert.deepEqual(occur('2026-01-31',{n:1,unit:'m'},'2026-02-01','2026-03-31'),['2026-02-28','2026-03-31']);
assert.deepEqual(occur('2026-01-02',{n:2,unit:'w'},'2026-01-10','2026-02-01'),['2026-01-16','2026-01-30']);
const base={settings:{cats:[],types:[{id:'c',cls:'cash'},{id:'k',cls:'card'},{id:'s',cls:'savings'},{id:'l',cls:'loan'},{id:'p',cls:'bnpl'}],freqs:[{id:'m',n:1,unit:'m'}],fx:{},buffer:0,avgMonths:0,efAccs:[]}};
const T='2026-12-03',ac=(id,type,amt,x={})=>({[id]:{id,kind:'account',name:id,type,log:[{date:T,at:1,amt}],...x}});
const bill=(id,a,from,date,x=[])=>({[id]:{id,kind:'bill',versions:[{name:id,amount:a,freq:'m',date,from,eff:'2026-01-01',rec:'1'},...x]}});
let m=new Model({...base,...ac('A','c',100),...ac('S','s',500),...bill('b',250,'A','2026-01-10')},T);
let c=m.cover('2026-12-31');assert.equal(c.rows[0].low,-150);assert.equal(c.rows[0].neg,'2026-12-10');assert.equal(c.moves[0].amt,150);
// repayment stops at zero, bill on card counted once
m=new Model({...base,...ac('A','c',1000),...ac('K','k',100,{pay:{mode:'fixed',amt:80,date:'2026-12-07',from:'A'}})},T);
let s=m.sim('2027-03-31'),e=s.days.at(-1);assert.equal(e.pos.K,0);assert.equal(e.pos.A,900);
m=new Model({...base,...ac('A','c',1000),...ac('K','k',100,{pay:{mode:'fixed',amt:80,date:'2026-12-07',from:'A'}}),...bill('b',30,'K','2026-12-20')},T);assert.equal(m.monthly().exp,80);
// stale balance, versions, removal
let R={...base,...ac('A','c',1000),...bill('b',100,'A','2026-01-01',[{name:'b',amount:50,freq:'m',date:'2026-01-01',from:'A',eff:'2027-01-15',rec:'2'},{name:'b',removed:true,amount:50,freq:'m',date:'2026-01-01',from:'A',eff:'2027-02-10',rec:'3'}])};R.A.log[0].date='2026-11-20';
m=new Model(R,T);assert.equal(m.now().days[0].pos.A,900);assert.equal(m.sim('2027-06-30').days.at(-1).pos.A,900-100-50);
// loan clears to zero at end
m=new Model({...base,...ac('A','c',9999),...ac('L','l',1200,{parts:[{owed:1200,rate:12,end:'2027-12-10'}],pay:{date:'2026-12-10',from:'A'}})},T);s=m.sim('2028-01-31');assert(Math.abs(s.days.at(-1).pos.L)<.1,s.days.at(-1).pos.L);const paid=9999-s.days.at(-1).pos.A;assert(paid>1270&&paid<1300,paid);
// plan
m=new Model({...base,...ac('A','c',500),...ac('P','p',0),x:{id:'x',kind:'plan',name:'x',total:100,n:3,freq:'m',first:'2026-12-01',acc:'P',from:'A'}},T);s=m.sim('2027-03-01');assert.equal(m.now().days[0].pos.P,-66.67);assert(Math.abs(s.days.at(-1).pos.P)<.001);assert.equal(+s.days.at(-1).pos.A.toFixed(2),433.33);
// spend logged same day after balance
m=new Model({...base,...ac('A','c',500),'spend-2026-12':{id:'spend-2026-12',kind:'spend',items:{a:{id:'a',amt:20,acc:'A',cat:'x',date:T,at:5}}}},T);assert.equal(m.now().days[0].pos.A,480);
assert.equal(readBank('Date,Description,Amount\n03/12/2026,Shop,-4.50\n02/12/2026,Pay,100').rows[0].amt,4.5);
assert.equal(readBank('Transaction Date,Transaction Description,Debit Amount,Credit Amount,Balance\n03/12/2026,Shop,4.50,,10').rows[0]?.amt,4.5);
console.log('ok');
