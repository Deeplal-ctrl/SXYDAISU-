/* NEETXSTAR Firebase backend: Google login, cloud results, leaderboard, HIIT unlock.
   Public web config (safe to expose; security is via Firestore rules). */
(function(){
var firebaseConfig={apiKey:"AIzaSyAQtOSVQB_mMbKSgAQlCebHdQeg0vXUbvs",authDomain:"neetxstarr.firebaseapp.com",projectId:"neetxstarr",storageBucket:"neetxstarr.firebasestorage.app",messagingSenderId:"37499330461",appId:"1:37499330461:web:c9b8ea3cf32f64010ed974",measurementId:"G-QDK60WFRFV"};
var NX={user:null,ready:false,hiitCloud:false,hiitUid:null,profile:{}};
try{NX.profile=JSON.parse(localStorage.getItem('neetxstar_profile')||'{}')||{};}catch(e){NX.profile={};}
/* ---- Name validation: no abuse, no impersonation ---- */
var BAD_SUB=['fuck','fock','shit','bitch','bastard','asshole','dick','pussy','cock','cunt','whore','slut','nigger','nigga','faggot','porn','madarchod','maderchod','bhenchod','behnchod','benchod','bhenchd','chutiya','chutiye','chutia','gaandu','gandu','lauda','loda','lund','randi','raand','harami','haramkhor','kamina','kameena','kutta','kutti','bhosdi','bhadwa','bhadwe','jhaant','jhant','tatti','saala','admin','administrator','official','neetxstar','moderator','supportteam','owner','founder'];
var BAD_WORD=['sex','mc','bc','suar','moot','haggu','rand','lund','chut','gaand','gand'];
function normName(s){
 var map={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','9':'g','2':'z','6':'g','@':'a','$':'s','!':'i','+':'t'};
 var out='';s=String(s||'').toLowerCase();
 for(var i=0;i<s.length;i++){var c=s[i];out+=map[c]||c;}
 out=out.replace(/[^a-z ]/g,'');
 /* collapse repeated letters: fuuuck -> fuck, chutiyaaa -> chutiya */
 out=out.replace(/(.)\1+/g,'$1');
 return out;
}
NX.validateName=function(raw){
 var name=String(raw||'').trim().replace(/\s+/g,' ');
 if(name.length<3)return{ok:false,error:'Naam kam se kam 3 akshar ka rakho.'};
 if(name.length>20)return{ok:false,error:'Naam zyada se zyada 20 akshar ka rakho.'};
 if(!/^[A-Za-z0-9 ]+$/.test(name))return{ok:false,error:'Naam me sirf English akshar, number aur space chalega. Emoji ya symbol mat dalo.'};
 if(!/[A-Za-z]/.test(name))return{ok:false,error:'Naam me akshar bhi hona chahiye, sirf number nahi chalega.'};
 var norm=normName(name),compact=norm.replace(/ /g,''),words=norm.split(' ');
 var rawCompact=name.toLowerCase().replace(/[^a-z]/g,'');
 for(var i=0;i<BAD_SUB.length;i++){if(compact.indexOf(BAD_SUB[i])!==-1||rawCompact.indexOf(BAD_SUB[i])!==-1)return{ok:false,error:'Ye naam nahi chalega. Gaali wala ya Admin/Official/NEETXSTAR jaisa naam mat rakho — apna asli ya saaf naam likho.'};}
 for(var j=0;j<words.length;j++){if(BAD_WORD.indexOf(words[j])!==-1)return{ok:false,error:'Ye naam nahi chalega. Gaali wala naam mat rakho — apna asli ya saaf naam likho.'};}
 return{ok:true,name:name};
};
function cleanDisplayName(raw){var v=NX.validateName(raw);return v.ok?v.name:'Aspirant';}
function saveLocalProfile(){try{localStorage.setItem('neetxstar_profile',JSON.stringify(NX.profile||{}));if(NX.profile&&NX.profile.name)localStorage.setItem('neetxstar_name',NX.profile.name);}catch(e){}}
NX.saveProfile=function(p,cb){
 cb=cb||function(){};
 if(!NX.user){cb('Pehle login karo.');return;}
 var v=NX.validateName(p&&p.name);
 if(!v.ok){cb(v.error);return;}
 var prof={name:v.name,
  avatarEmoji:String((p&&p.avatarEmoji)||'').slice(0,4),
  avatarColor:String((p&&p.avatarColor)||'').slice(0,30),
  classLevel:['11','12','Dropper'].indexOf(p&&p.classLevel)!==-1?p.classLevel:'',
  targetYear:['2026','2027','2028'].indexOf(String((p&&p.targetYear)||''))!==-1?String(p.targetYear):''};
 NX.profile=Object.assign({},NX.profile,prof);saveLocalProfile();fire();
 var uid=NX.user.uid;
 Promise.all([
  db.collection('users').doc(uid).set(Object.assign({},prof,{profileUpdatedAt:new Date().toISOString()}),{merge:true}),
  db.collection('leaderboard').doc(uid).set(prof,{merge:true})
 ]).then(function(){fire();cb(null);}).catch(function(e){cb('Save nahi ho paya. Internet check karke dobara try karo.');});
};
/* Legacy global HIIT flags leaked unlock across accounts on same phone: purge them. */
try{localStorage.removeItem('neetxstar_hiit_cloud');localStorage.removeItem('neetxstar_hiit_unlocked');}catch(e){}
function hiitStamp(){var t=new Date(Date.now()+19800000);return t.getUTCFullYear()+'-'+(t.getUTCMonth()+1)+'-'+t.getUTCDate();}
function cloudKey(uid){return 'neetxstar_hiit_cloud_'+uid;}
function dailyKey(uid){return 'neetxstar_hiit_unlocked_'+(uid||'guest');}
function clearHiitSession(){NX.hiitCloud=false;NX.hiitUid=null;try{localStorage.removeItem('neetxstar_hiit_cloud');localStorage.removeItem('neetxstar_hiit_unlocked');}catch(e){}}
/* Unlock is per-account: logged-in user needs unlock for THEIR uid (cloud or password entered while that uid was logged in). Guest daily unlock never counts after login. */
NX.isHiitUnlocked=function(){
 try{
  if(NX.user&&NX.user.uid){
   if(NX.hiitCloud&&NX.hiitUid===NX.user.uid)return true;
   if(localStorage.getItem(cloudKey(NX.user.uid))==='1')return true;
   return localStorage.getItem(dailyKey(NX.user.uid))===hiitStamp();
  }
  if(!NX.ready)return false;
  return localStorage.getItem(dailyKey(null))===hiitStamp();
 }catch(e){return false;}
};
NX.markHiitUnlocked=function(){
 try{
  if(NX.user&&NX.user.uid){localStorage.setItem(dailyKey(NX.user.uid),hiitStamp());}
  else if(NX.ready){localStorage.setItem(dailyKey(null),hiitStamp());}
 }catch(e){}
 NX.setHiitUnlocked();
};
window.NXFB=NX;
if(!window.firebase||!firebase.initializeApp){console.warn('Firebase SDK load nahi hua');return;}
try{firebase.initializeApp(firebaseConfig);}catch(e){}
var auth=firebase.auth(),db=firebase.firestore();
NX.auth=auth;NX.db=db;
function fire(){try{document.dispatchEvent(new CustomEvent('nxfb-auth',{detail:{user:NX.user}}));}catch(e){}}
function inTG(){try{var tg=window.Telegram&&window.Telegram.WebApp;if(tg&&(tg.initData||(tg.initDataUnsafe&&tg.initDataUnsafe.user)||(tg.platform&&tg.platform!=='unknown')))return true;var h=location.hash||'',q=location.search||'';return /tgWebAppData|tgWebAppPlatform|tgWebAppVersion/.test(h+q);}catch(e){return false;}}
NX.inTG=inTG;
NX.displayName=function(){try{if(NX.profile&&NX.profile.name)return NX.profile.name;if(NX.user&&NX.user.displayName)return cleanDisplayName(NX.user.displayName);var s=localStorage.getItem('neetxstar_name');return s?cleanDisplayName(s):'Aspirant';}catch(e){return 'Aspirant';}};
NX.loginName=function(name){
 var v=NX.validateName(name);
 if(!v.ok){alert(v.error);return;}
 name=v.name;
 var prevName='';try{prevName=localStorage.getItem('neetxstar_name')||'';}catch(e){}
 try{localStorage.setItem('neetxstar_name',name);}catch(e){}
 /* New name on same phone = new account: sign out old anonymous session first,
    otherwise Firebase reuses the same uid and its HIIT unlock leaks to the new name. */
 var start=(NX.user&&NX.user.isAnonymous&&prevName&&prevName!==name)
  ? auth.signOut().then(function(){clearHiitSession();return auth.signInAnonymously();})
  : auth.signInAnonymously();
 start.then(function(cred){
  var u=cred.user;
  NX.profile=Object.assign({},NX.profile,{name:name});saveLocalProfile();
  db.collection('users').doc(u.uid).set({name:name,anonymous:true,lastLogin:new Date().toISOString()},{merge:true}).catch(function(){});
  db.collection('leaderboard').doc(u.uid).set({name:name},{merge:true}).catch(function(){});
  fire();
 }).catch(function(err){
  var code=(err&&err.code)||'';
  if(code==='auth/operation-not-allowed'||code==='auth/admin-restricted-operation')
   alert('Login abhi chalu nahi hai.\n\nAdmin ko Firebase console me Authentication > Sign-in method > Anonymous provider Enable karna hoga.');
  else alert('Login nahi ho paya.'+((err&&err.message)?'\n'+err.message:''));
 });
};
NX.loginGoogle=function(){
 if(inTG()){
  var url='https://deeplal-ctrl.github.io/SXYDAISU-/#profile';
  try{
   var tg=window.Telegram&&window.Telegram.WebApp;
   if(tg&&tg.openLink){tg.openLink(url);return;}
  }catch(e){}
  window.open(url,'_blank');
  return;
 }
 var provider=new firebase.auth.GoogleAuthProvider();
 auth.signInWithPopup(provider).catch(function(err){
  var c0=(err&&err.code)||'';
  if(c0==='auth/popup-blocked'||c0==='auth/operation-not-supported-in-this-environment'){auth.signInWithRedirect(provider);return;}
  var code=(err&&err.code)||'';
  if(code==='auth/popup-closed-by-user'||code==='auth/cancelled-popup-request')return;
  var msg='Login nahi ho paya.';
  if(inTG()||code==='auth/operation-not-supported-in-this-environment'||code==='auth/popup-blocked'||code==='auth/disallowed-useragent')
   msg='Telegram ke andar Google login block hota hai.\n\nBrowser me ye link kholo aur wahan login karo:\nhttps://deeplal-ctrl.github.io/SXYDAISU-/#profile\n\nEk baar login ho jaye to score cloud me save hoga.';
  else if(code==='auth/unauthorized-domain')
   msg='Ye website abhi Firebase me allowed nahi hai. Admin ko Firebase Authentication settings me deeplal-ctrl.github.io domain add karna hoga.';
  else if(err&&err.message)msg+='\n'+err.message;
  alert(msg);
 });
};
NX.login=function(){
 if(inTG()){
  var el=document.getElementById('nxName');
  if(el&&el.value.trim()){NX.loginName(el.value);return;}
  var n='';try{n=localStorage.getItem('neetxstar_name')||'';}catch(e){}
  n=prompt('Apna naam likho — leaderboard me yahi naam dikhega:',n);
  if(n)NX.loginName(n);
  return;
 }
 NX.loginGoogle();
};
NX.logout=function(){clearHiitSession();NX.profile={};try{localStorage.removeItem('neetxstar_profile');}catch(e){}auth.signOut().catch(function(){});fire();};
NX.setHiitUnlocked=function(){
 if(!NX.user||!NX.user.uid)return;
 NX.hiitCloud=true;NX.hiitUid=NX.user.uid;
 try{localStorage.setItem(cloudKey(NX.user.uid),'1');localStorage.removeItem('neetxstar_hiit_cloud');}catch(e){}
 db.collection('users').doc(NX.user.uid).set({hiitUnlocked:true,hiitUnlockedAt:new Date().toISOString()},{merge:true}).catch(function(){});
};
NX.syncXP=function(st,raw){
 if(!NX.user||!st)return;var uid=NX.user.uid;
 var pub={xp:st.totalXP,level:st.level,weeklyXP:st.week.xp,weekKey:st.weekKey,streak:st.streak,totalSecs:st.totalSecs};
 db.collection('users').doc(uid).set(Object.assign({},pub,{xpState:raw||null}),{merge:true}).catch(function(){});
 db.collection('leaderboard').doc(uid).set(pub,{merge:true}).catch(function(){});
};
NX.saveResultCloud=function(r){
 if(!NX.user||!r)return;
 var uid=NX.user.uid;
 var pct=r.max?Math.round(r.score/r.max*1000)/10:0;
 var doc={uid:uid,test:r.test||'',slug:r.slug||'',score:r.score||0,max:r.max||0,pct:pct,acc:r.acc||0,cor:r.cor||0,wr:r.wr||0,sk:r.sk||0,weak:r.weak||[],xp:r.xp||0,secs:r.secs||0,date:r.date||new Date().toISOString(),createdAt:firebase.firestore.FieldValue.serverTimestamp()};
 db.collection('results').add(doc).catch(function(e){console.warn('result save fail',e);});
 var ref=db.collection('leaderboard').doc(uid);
 ref.get().then(function(snap){
  var old=snap.exists?snap.data():{};
  var best=Math.max(old.bestPct||0,pct);
  var isBest=pct>=(old.bestPct||0);
  return ref.set({name:NX.displayName(),photo:NX.user.photoURL||'',avatarEmoji:(NX.profile&&NX.profile.avatarEmoji)||'',avatarColor:(NX.profile&&NX.profile.avatarColor)||'',classLevel:(NX.profile&&NX.profile.classLevel)||'',targetYear:(NX.profile&&NX.profile.targetYear)||'',bestPct:best,bestScore:isBest?(r.score||0):(old.bestScore||0),bestMax:isBest?(r.max||0):(old.bestMax||0),bestTest:isBest?(r.test||''):(old.bestTest||''),testsCount:(old.testsCount||0)+1,lastTest:r.test||'',updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
 }).catch(function(e){console.warn('leaderboard update fail',e);});
};
NX.loadLeaderboard=function(cb){
 db.collection('leaderboard').orderBy('bestPct','desc').limit(20).get()
 .then(function(qs){var rows=[];qs.forEach(function(d){rows.push(d.data());});cb(null,rows);})
 .catch(function(e){cb(e,[]);});
};
function mergeCloudResults(uid){
 db.collection('results').where('uid','==',uid).limit(100).get().then(function(qs){
  var cloud=[];qs.forEach(function(d){var x=d.data();cloud.push({test:x.test,slug:x.slug,score:x.score,max:x.max,acc:x.acc,cor:x.cor,wr:x.wr,sk:x.sk,weak:x.weak||[],xp:x.xp||0,secs:x.secs||0,date:x.date});});
  if(!cloud.length)return;
  var local=[];try{local=JSON.parse(localStorage.getItem('neetxstar_results_v1')||'[]');}catch(e){}
  var seen={};local.forEach(function(r){seen[r.date+'|'+r.test+'|'+r.score]=1;});
  var added=0;cloud.forEach(function(r){var k=r.date+'|'+r.test+'|'+r.score;if(!seen[k]){local.push(r);added++;}});
  if(added){local.sort(function(a,b){return new Date(b.date)-new Date(a.date);});
   try{localStorage.setItem('neetxstar_results_v1',JSON.stringify(local.slice(0,100)));}catch(e){}
   fire();}
 }).catch(function(e){console.warn('cloud results load fail',e);});
}
auth.getRedirectResult().catch(function(){});
var lastUid=null;
auth.onAuthStateChanged(function(user){
 var uid=user?user.uid:null;
 if(uid!==lastUid){clearHiitSession();lastUid=uid;}
 NX.user=user;NX.ready=true;
 if(user){
  var ref=db.collection('users').doc(user.uid);
  ref.get().then(function(snap){
   if(!NX.user||NX.user.uid!==user.uid)return;
   var d=snap.exists?snap.data():{};
   var prof={};
   ['name','avatarEmoji','avatarColor','classLevel','targetYear'].forEach(function(k){if(d[k])prof[k]=d[k];});
   if(prof.name&&!NX.validateName(prof.name).ok)prof.name='Aspirant';
   if(!prof.name)prof.name=cleanDisplayName(user.displayName||'');
   NX.profile=Object.assign({},NX.profile,prof);saveLocalProfile();
   ref.set({name:NX.profile.name,email:user.email||'',photo:user.photoURL||'',anonymous:!!user.isAnonymous,lastLogin:new Date().toISOString()},{merge:true}).catch(function(){});
   db.collection('leaderboard').doc(user.uid).set({name:NX.profile.name,avatarEmoji:NX.profile.avatarEmoji||'',avatarColor:NX.profile.avatarColor||'',classLevel:NX.profile.classLevel||'',targetYear:NX.profile.targetYear||''},{merge:true}).catch(function(){});
   if(snap.exists&&snap.data().xpState&&window.NXXP){NXXP.mergeCloud(snap.data().xpState);try{NX.syncXP(NXXP.stats(),NXXP.raw());}catch(e){}}
   if(snap.exists&&snap.data().hiitUnlocked){
    NX.hiitCloud=true;NX.hiitUid=user.uid;
    try{localStorage.setItem(cloudKey(user.uid),'1');}catch(e){}
   }else if(NX.hiitUid!==user.uid){
    /* This account never unlocked: make sure no stale per-uid cloud flag counts. */
    NX.hiitCloud=false;
    try{localStorage.removeItem(cloudKey(user.uid));}catch(e){}
   }
   fire();
  }).catch(function(){});
  mergeCloudResults(user.uid);
 }else{
  clearHiitSession();
 }
 fire();
});
})();
