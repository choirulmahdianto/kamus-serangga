/* Widget pencarian Kamus Istilah Serangga - (c) Choirul Mahdianto. Hak cipta dilindungi. */
(function(){
var w=document.getElementById('kss-w');if(!w)return;
var SRC=w.getAttribute('data-sumber')||'https://kamus.informasiserangga.com/';
var U=w.getAttribute('data-kamus')||'/p/kamus-istilah-serangga.html';
var N=null,loading=false;
function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
var q=document.getElementById('kss-q'),sug=document.getElementById('kss-sug'),f=document.getElementById('kss-f'),cnt=document.getElementById('kss-n'),sel=-1;
var waiters=[];
function load(cb){if(N){cb&&cb();return}if(cb)waiters.push(cb);if(loading)return;loading=true;
  fetch(SRC+'data/nama.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(d){N=d;if(cnt)cnt.textContent=d.length.toLocaleString('id-ID');var w=waiters;waiters=[];w.forEach(function(f){f()})}).catch(function(){loading=false})}
function show(){
  var raw=q.value.trim(),v=norm(raw);sel=-1;
  if(v.length<2){sug.style.display='none';sug.innerHTML='';return}
  if(!N){load(show);return}
  var a=[],b=[];
  for(var i=0;i<N.length;i++){var n=norm(N[i][0]);if(n.indexOf(v)===0)a.push(N[i]);else if(n.indexOf(v)>0)b.push(N[i])}
  var r=a.concat(b).slice(0,7);
  sug.innerHTML=r.length?r.map(function(x){return '<a href="'+U+'#ks-'+x[1]+'">'+esc(x[0])+'</a>'}).join(''):'<a href="'+U+'#cari='+encodeURIComponent(raw)+'">Cari &quot;'+esc(raw)+'&quot; di definisi</a>';
  sug.style.display='block';
}
q.addEventListener('focus',function(){load()});
q.addEventListener('input',show);
q.addEventListener('keydown',function(e){
  var l=sug.querySelectorAll('a');if(!l.length)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+l.length)%l.length;for(var i=0;i<l.length;i++)l[i].className=i===sel?'on':''}
  else if(e.key==='Enter'&&sel>-1){e.preventDefault();location.href=l[sel].href}
});
f.addEventListener('submit',function(e){e.preventDefault();var v=q.value.trim();location.href=U+(v?'#cari='+encodeURIComponent(v):'')});
document.addEventListener('click',function(e){if(!e.target.closest('#kss-w'))sug.style.display='none'});
load();
})();
