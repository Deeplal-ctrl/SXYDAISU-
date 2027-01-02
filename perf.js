// NEETXSTAR perf: lazy Firebase + SW cache registration
(function(){
function load(src){return new Promise(function(res){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=res;document.head.appendChild(s);});}
window.__nxLoadFirebase=function(){
 if(window.__nxFbPromise)return window.__nxFbPromise;
 window.__nxFbPromise=load('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js')
  .then(function(){return load('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js');})
  .then(function(){return load('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js');})
  .then(function(){return load('firebase-sync.js?v=20270102-1700');});
 return window.__nxFbPromise;
};
function idle(){if('requestIdleCallback'in window)requestIdleCallback(function(){window.__nxLoadFirebase();},{timeout:4000});else setTimeout(window.__nxLoadFirebase,1500);}
if(document.readyState==='complete')idle();else window.addEventListener('load',idle);
window.downloadSample=function(){
 if(window.__nxSampleLoaded&&window.__nxRealDownload){window.__nxRealDownload();return;}
 var s=document.createElement('script');s.src='free-sample.js?v=20270102-1700';
 s.onload=function(){window.__nxSampleLoaded=1;if(window.__nxRealDownload)window.__nxRealDownload();};
 document.body.appendChild(s);
};
if('serviceWorker'in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js?v=20270102-1700').catch(function(){});});}
})();
