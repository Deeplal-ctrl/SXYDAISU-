/* NEETXSTAR mandatory Register/Login gate — gate order:
   Logged-in user: ads/join gate (tgGate) -> app.
   New user: Register/Login (ye gate, tgGate ke UPAR) -> ads/join gate -> app.
   Auth state pehle check hota hai; tab tak loading card dikhta hai.
   Logout par login screen wapas aa jati hai. */
(function(){
var BUILD='20270102-0800';
function inTG(){try{if(window.NXFB&&NXFB.inTG)return NXFB.inTG();}catch(e){}return false;}
var gate=null,started=Date.now();
function build(){
 if(gate)return gate;
 gate=document.createElement('div');
 gate.id='loginGate';
 gate.setAttribute('role','dialog');gate.setAttribute('aria-modal','true');
 gate.style.cssText='position:fixed;inset:0;height:100dvh;z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;background:radial-gradient(900px 500px at 20% 0%,rgba(0,200,140,.28),transparent 60%),radial-gradient(800px 500px at 90% 100%,rgba(124,92,255,.32),transparent 60%),rgba(5,10,24,.97);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
 var tg=inTG();
 gate.innerHTML='<div style="width:min(420px,100%);max-height:calc(100dvh - 32px);overflow-y:auto;text-align:center;background:rgba(13,22,44,.96);border:1px solid rgba(255,255,255,.14);border-radius:24px;padding:32px 22px;box-shadow:0 30px 80px rgba(0,0,0,.55);color:#eef4ff;box-sizing:border-box">'
  +'<img src="brand/logo.svg" alt="NEETXSTAR" style="width:76px;height:76px;border-radius:20px;margin:0 auto;display:block">'
  +'<div style="margin-top:12px;font-weight:900;letter-spacing:.08em;font-size:1.25rem;color:#eef3ff">NEET<span style="color:#22d3a5">X</span>STAR</div>'
  +'<div style="margin-top:4px;color:#9fb0cc;font-weight:700;font-size:.88rem">Practice Daily. Rank Higher.</div>'
  +'<div id="lgLoading"><h2 style="font-size:1.35rem;line-height:1.25;margin:18px 0 0">Loading…</h2></div>'
  +'<div id="lgForm" style="display:none">'
  +'<h2 style="font-size:1.55rem;line-height:1.25;margin:18px 0 8px">Register / Login karo</h2>'
  +'<p style="color:#b9c6e2;line-height:1.5;margin:0;font-size:.95rem">Score aur XP safe rahega.</p>'
  +'<button id="lgGmail" style="width:100%;margin:20px 0 0;padding:16px 20px;border-radius:16px;border:0;background:linear-gradient(135deg,#00c88c,#00a86b);color:#fff;font-weight:900;font-size:1.05rem;cursor:pointer">Gmail se Register / Login karo</button>'
  +(tg?'<p style="color:#7f90b5;font-size:.85rem;margin:10px 0 0">Browser me khulega.</p>':'')
  +'<p id="lgWait" style="color:#fbbf24;font-size:.85rem;line-height:1.5;margin:12px 0 0;display:none">Internet check karke page dobara kholo.</p>'
  +'</div></div>';
 document.body.appendChild(gate);
 document.getElementById('lgGmail').addEventListener('click',function(){
   if(window.NXFB&&(NXFB.loginGoogle||NXFB.login))(NXFB.loginGoogle||NXFB.login)();
 });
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
