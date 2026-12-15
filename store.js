// On-device storage for the standalone build. Same shape as the artifact database, so app.js treats both alike.
function localDb(ls){const P='pf-db-';try{ls.setItem(P+'!',"1");ls.removeItem(P+'!')}catch{return null}
const subs=[],docs=()=>{const o=[];for(let i=0;i<ls.length;i++){const k=ls.key(i);if(!k||!k.startsWith(P))continue;try{const v=JSON.parse(ls.getItem(k));if(v&&v.kind)o.push({id:k.slice(P.length),data:()=>v})}catch{}}return o};
const emit=()=>{const s={docs:docs(),metadata:{fromCache:false}};subs.forEach(f=>f(s))};
// another tab of the same app changed something
if(typeof addEventListener==='function')addEventListener('storage',e=>{if(!e.key||e.key.startsWith(P))emit()});
return {collection:()=>({onSnapshot(f){subs.push(f);f({docs:docs(),metadata:{fromCache:false}})},
doc:id=>({async set(v){try{ls.setItem(P+id,JSON.stringify(v))}catch(e){throw {code:e.name==='QuotaExceededError'||e.name==='NS_ERROR_DOM_QUOTA_REACHED'?'quota_exceeded':'unavailable'}}emit()},async delete(){ls.removeItem(P+id);emit()}})})}}
// Standalone data lives in one browser only. Remind 3 days after the first entry if never backed up, then weekly. Times in ms.
function backupDue({last=0,since=0,snooze=0,now}){const D=864e5;if(!since||snooze>now)return false;return last?now-last>=7*D:now-since>=3*D}
