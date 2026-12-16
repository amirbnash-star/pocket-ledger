// On-device storage for the standalone build. Same shape as the artifact database, so app.js treats both alike.
function localDb(ls){const P='pf-db-';try{ls.setItem(P+'!',"1");ls.removeItem(P+'!')}catch{return null}
const subs=[],docs=()=>{const o=[];for(let i=0;i<ls.length;i++){const k=ls.key(i);if(!k||!k.startsWith(P))continue;try{const v=JSON.parse(ls.getItem(k));if(v&&v.kind)o.push({id:k.slice(P.length),data:()=>v})}catch{}}return o};
const emit=()=>{const s={docs:docs(),metadata:{fromCache:false}};subs.forEach(f=>f(s))};
// another tab of the same app changed something
if(typeof addEventListener==='function')addEventListener('storage',e=>{if(!e.key||e.key.startsWith(P))emit()});
// removes every key this app wrote (records, last tab, last account) and nothing else
const clear=()=>{const ks=[];for(let i=0;i<ls.length;i++){const k=ls.key(i);if(k&&k.startsWith('pf-'))ks.push(k)}ks.forEach(k=>ls.removeItem(k));emit()};
return {clear,collection:()=>({onSnapshot(f){subs.push(f);f({docs:docs(),metadata:{fromCache:false}})},
doc:id=>({async set(v){try{ls.setItem(P+id,JSON.stringify(v))}catch(e){throw {code:e.name==='QuotaExceededError'||e.name==='NS_ERROR_DOM_QUOTA_REACHED'?'quota_exceeded':'unavailable'}}emit()},async delete(){ls.removeItem(P+id);emit()}})})}}
