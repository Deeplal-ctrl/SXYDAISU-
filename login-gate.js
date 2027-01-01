/* NEETXSTAR mandatory Register/Login gate — gate order:
   Logged-in user: ads/join gate (tgGate) -> app.
   New user: Register/Login (ye gate, tgGate ke UPAR) -> ads/join gate -> app.
   Auth state pehle check hota hai; tab tak loading card dikhta hai.
   Logout par login screen wapas aa jati hai. */
(function(){
var BUILD='20270102-0400';
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function savedName(){try{return localStorage.getItem('neetxstar_name')||'';}catch(e){return '';}}
function inTG(){try{if(window.NXFB&&NXFB.inTG)return NXFB.inTG();}catch(e){}return false;}
var gate=null,started=Date.now();
function build(){
 if(gate)return gate;
 gate=document.createElement('div');
 gate.id='loginGate';
 gate.setAttribute('role','dialog');gate.setAttribute('aria-modal','true');
 gate.style.cssText='position:fixed;inset:0;height:100dvh;z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;background:radial-gradient(900px 500px at 20% 0%,rgba(0,200,140,.28),transparent 60%),radial-gradient(800px 500px at 90% 100%,rgba(124,92,255,.32),transparent 60%),rgba(5,10,24,.97);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
 var tg=inTG();
 gate.innerHTML='<div style="width:min(420px,100%);max-height:calc(100dvh - 32px);overflow-y:auto;text-align:center;background:rgba(13,22,44,.96);border:1px solid rgba(255,255,255,.14);border-radius:24px;padding:28px 22px;box-shadow:0 30px 80px rgba(0,0,0,.55);color:#eef4ff;box-sizing:border-box">'
  +'<span style="display:inline-block;padding:6px 14px;border-radius:999px;background:rgba(0,200,140,.16);color:#2ee6a8;font-weight:800;font-size:.8rem">NEETXSTAR · NEET 2027</span>'
  +'<div id="lgLoading"><h2 style="font-size:1.4rem;line-height:1.25;margin:16px 0 10px">Loading…</h2><p style="color:#b9c6e2;line-height:1.55;margin:0">Account check ho raha hai, ek second ruko.</p></div>'
  +'<div id="lgForm" style="display:none">'
  +'<h2 style="font-size:1.55rem;line-height:1.25;margin:16px 0 10px">Register / Login karo</h2>'
  +'<p style="color:#dbe6fb;line-height:1.55;margin:0 0 8px"><b>Pehli baar ho? Gmail se Register karo.<br>Pehle se account hai? Login karo.</b></p>'
  +'<p style="color:#b9c6e2;line-height:1.55;margin:0 0 6px;font-size:.92rem">Login ke bina app nahi chalega. Login karne par score, XP, leaderboard aur HIIT unlock tumhare account me safe rahega.</p>'
  +'<button id="lgGmail" style="width:100%;margin:18px 0 10px;padding:16px 20px;border-radius:16px;border:0;background:linear-gradient(135deg,#00c88c,#00a86b);color:#fff;font-weight:900;font-size:1.05rem;cursor:pointer">Gmail se Register / Login karo</button>'
  +(tg?'<p style="color:#7f90b5;font-size:.85rem;line-height:1.5;margin:0 0 6px">Telegram ke andar Gmail login nahi chalta — button dabane par website browser me khulegi, wahan Gmail se register/login karo. Ya neeche naam se login kar lo.</p>':'')
  +'<div style="display:flex;align-items:center;gap:10px;margin:16px 0;color:#7f90b5;font-size:.85rem;font-weight:700"><span style="flex:1;height:1px;background:rgba(255,255,255,.16)"></span>YA<span style="flex:1;height:1px;background:rgba(255,255,255,.16)"></span></div>'
  +'<input id="lgName" maxlength="20" autocomplete="name" placeholder="Apna naam likho (3–20 akshar)" value="'+esc(savedName())+'" style="width:100%;padding:14px 16px;border-radius:14px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#eef4ff;font-size:1rem;box-sizing:border-box;outline:none">'
  +'<button id="lgNameBtn" style="width:100%;margin-top:10px;padding:15px 20px;border-radius:16px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.07);color:#eef4ff;font-weight:900;font-size:1rem;cursor:pointer">Naam se Login karo</button>'
  +'<p style="color:#7f90b5;font-size:.82rem;line-height:1.5;margin:14px 0 0">Naam saaf rakho — gaali wala ya Admin/Official jaisa naam nahi chalega. Naam wala login sirf is phone par rahega; Gmail wala har phone par chalega.</p>'
  +'<p id="lgWait" style="color:#fbbf24;font-size:.85rem;line-height:1.5;margin:12px 0 0;display:none">Login load ho raha hai… internet check karke page dobara kholo.</p>'
  +'</div></div>';
 document.body.appendChild(gate);
 document.getElementById('lgGmail').addEventListener('click',function(){
   if(window.NXFB&&(NXFB.loginGoogle||NXFB.login))(NXFB.loginGoogle||NXFB.login)();
 });
 var nameBtn=document.getElementById('lgNameBtn'),nameInp=document.getElementById('lgName');
 function doName(){if(window.NXFB&&NXFB.loginName)NXFB.loginName(nameInp.value);}
 nameBtn.addEventListener('click',doName);
 nameInp.addEventListener('keydown',function(e){if(e.key==='Enter')doName();});
 return gate;
}
function show(){
 var g=build();g.style.display='flex';
 /* Ads/join gate upar hai to scroll lock wahi sambhal raha hai; uske baad hum lock karte hain. */
 if(!document.getElementById('tgGate')){try{document.body.style.overflow='hidden';}catch(e){}}
}
function hide(){
 if(gate)gate.style.display='none';
 try{if(!document.getElementById('tgGate'))document.body.style.overflow='';}catch(e){}
}
function setForm(on){
 var l=document.getElementById('lgLoading'),f=document.getElementById('lgForm');
 if(l)l.style.display=on?'none':'block';
 if(f)f.style.display=on?'block':'none';
}
function check(){
 var nx=window.NXFB;
 /* Auth ready hone tak loading: logged-in ko login form flash nahi hoga,
    new user ko ads gate pehle nahi dikhega. */
 if(nx&&nx.user){hide();return;}
 if((!nx||!nx.ready)&&Date.now()-started<4000){show();setForm(false);return;}
 show();setForm(true);
 var wait=document.getElementById('lgWait');
 if(wait)wait.style.display=(!nx||!nx.ready)&&Date.now()-started>10000?'block':'none';
}
function init(){
 build();check();
 document.addEventListener('nxfb-auth',check);
 setInterval(check,700);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();
