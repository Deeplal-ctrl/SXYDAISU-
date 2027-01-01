/* NEETXSTAR XP + practice time. Rules:
   Correct +5 XP (max 100 correct counted/test), test complete +50 (kam se kam 50% attempt),
   HIIT complete +100 bonus, din ka pehla test streak bonus +10 x streak (max 7 din = +70).
   Per-test XP cap 650, per-day XP cap 2000. XP sirf submit par milta hai.
   Week Mon-Sun: weekly XP/time har Monday fresh; pichhle hafte ka summary retained.
   All-time XP/level kabhi reset nahi hota. */
(function(){
var KEY='neetxstar_xp_v1';
function pad(n){return (n<10?'0':'')+n;}
function dayKey(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function monday(d){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate());var dow=(x.getDay()+6)%7;x.setDate(x.getDate()-dow);return x;}
function weekKey(d){return dayKey(monday(d));}
function blank(){return{totalXP:0,totalSecs:0,totalQ:0,totalTests:0,days:{},weeks:{},lastDate:'',streak:0,bestStreak:0};}
function load(){try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s==='object')return Object.assign(blank(),s);}catch(e){}return blank();}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}}
function levelOf(xp){var lv=Math.floor(Math.sqrt(Math.max(0,xp)/250))+1;var cur=250*(lv-1)*(lv-1);var nxt=250*lv*lv;return{level:lv,into:xp-cur,need:nxt-cur,pct:Math.min(100,Math.round((xp-cur)/(nxt-cur)*100)),nextAt:nxt};}
function fmtTime(secs){secs=Math.max(0,Math.round(secs||0));var h=Math.floor(secs/3600),m=Math.floor(secs%3600/60);if(h)return h+'h '+m+'m';if(m)return m+' min';return secs+' sec';}
function stats(){
 var s=load(),now=new Date(),wk=weekKey(now),td=dayKey(now);
 var week=s.weeks[wk]||{xp:0,secs:0,q:0,tests:0};
 var today=s.days[td]||{xp:0,secs:0,q:0,tests:0};
 var prevMon=monday(now);prevMon.setDate(prevMon.getDate()-7);
 var prev=s.weeks[dayKey(prevMon)]||null;
 var lv=levelOf(s.totalXP);
 /* streak valid only if last test today or yesterday */
 var y=new Date(now);y.setDate(y.getDate()-1);
 var streak=(s.lastDate===td||s.lastDate===dayKey(y))?s.streak:0;
 var days=[];var mon=monday(now);
 for(var i=0;i<7;i++){var d=new Date(mon);d.setDate(mon.getDate()+i);var k=dayKey(d);var dd=s.days[k]||{xp:0,secs:0,q:0,tests:0};
  days.push({key:k,label:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i],xp:dd.xp||0,secs:dd.secs||0,q:dd.q||0,tests:dd.tests||0,today:k===td});}
 return{totalXP:s.totalXP,totalSecs:s.totalSecs,totalQ:s.totalQ,totalTests:s.totalTests,
  level:lv.level,levelInto:lv.into,levelNeed:lv.need,levelPct:lv.pct,nextAt:lv.nextAt,
  streak:streak,bestStreak:s.bestStreak||0,weekKey:wk,week:week,today:today,prevWeek:prev,days:days};
}
function award(r){
 /* r: {slug,test,cor,wr,sk,secs} — called only on submit */
 var s=load(),now=new Date(),td=dayKey(now),wk=weekKey(now);
 var cor=Math.max(0,r.cor||0),wr=Math.max(0,r.wr||0),sk=Math.max(0,r.sk||0);
 var totalQ=cor+wr+sk,attempted=cor+wr;
 var secs=Math.max(0,Math.min(Math.round(r.secs||0),4*3600));
 var isHIIT=/bio-hiit/.test(r.slug||'')||/HIIT/.test(r.test||'');
 var xpCorrect=Math.min(cor,100)*5;
 var xpComplete=(totalQ>0&&attempted>=Math.ceil(totalQ/2))?50:0;
 var xpHIIT=(isHIIT&&xpComplete)?100:0;
 /* streak */
 var y=new Date(now);y.setDate(y.getDate()-1);
 var firstToday=s.lastDate!==td;
 var newStreak=s.streak||0;
 if(firstToday){newStreak=(s.lastDate===dayKey(y))?(s.streak||0)+1:1;}
 var xpStreak=firstToday?10*Math.min(newStreak,7):0;
 var xp=Math.min(xpCorrect+xpComplete+xpHIIT+xpStreak,650);
 var day=s.days[td]||{xp:0,secs:0,q:0,tests:0};
 xp=Math.min(xp,Math.max(0,2000-day.xp));
 var week=s.weeks[wk]||{xp:0,secs:0,q:0,tests:0};
 day.xp+=xp;day.secs+=secs;day.q+=attempted;day.tests+=1;s.days[td]=day;
 week.xp+=xp;week.secs+=secs;week.q+=attempted;week.tests+=1;s.weeks[wk]=week;
 /* keep last 8 weeks / 60 days */
 var wks=Object.keys(s.weeks).sort();while(wks.length>8){delete s.weeks[wks.shift()];}
 var dks=Object.keys(s.days).sort();while(dks.length>60){delete s.days[dks.shift()];}
 var beforeLv=levelOf(s.totalXP).level;
 s.totalXP+=xp;s.totalSecs+=secs;s.totalQ+=attempted;s.totalTests+=1;
 s.lastDate=td;s.streak=newStreak;s.bestStreak=Math.max(s.bestStreak||0,newStreak);
 save(s);
 var st=stats();
 var out={xp:xp,xpCorrect:xpCorrect,xpComplete:xpComplete,xpHIIT:xpHIIT,xpStreak:xpStreak,
  secs:secs,level:st.level,levelUp:st.level>beforeLv,streak:st.streak,totalXP:st.totalXP,weekXP:st.week.xp};
 try{if(window.NXFB&&NXFB.syncXP)NXFB.syncXP(st,load());}catch(e){}
 try{document.dispatchEvent(new CustomEvent('nxxp',{detail:out}));}catch(e){}
 return out;
}
function mergeCloud(cloud){
 /* cloud xpState from Firestore: take max totals, merge days/weeks by max per key */
 if(!cloud||typeof cloud!=='object')return;
 var s=load(),changed=false;
 ['totalXP','totalSecs','totalQ','totalTests','bestStreak'].forEach(function(k){
  if((cloud[k]||0)>(s[k]||0)){s[k]=cloud[k];changed=true;}});
 ['days','weeks'].forEach(function(kind){
  var c=cloud[kind]||{};Object.keys(c).forEach(function(k){
   var cur=s[kind][k]||{xp:0,secs:0,q:0,tests:0};var inc=c[k]||{};
   ['xp','secs','q','tests'].forEach(function(f){if((inc[f]||0)>(cur[f]||0)){cur[f]=inc[f];changed=true;}});
   s[kind][k]=cur;});});
 if(cloud.lastDate&&cloud.lastDate>s.lastDate){s.lastDate=cloud.lastDate;s.streak=cloud.streak||s.streak;changed=true;}
 if(changed){save(s);try{document.dispatchEvent(new CustomEvent('nxxp',{detail:{}}));}catch(e){}}
}
window.NXXP={award:award,stats:stats,levelOf:levelOf,fmtTime:fmtTime,mergeCloud:mergeCloud,raw:load,
 reset:function(){try{localStorage.removeItem(KEY);}catch(e){}}};
})();
