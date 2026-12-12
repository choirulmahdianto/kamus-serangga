/* Mesin Kamus Istilah Serangga - (c) Choirul Mahdianto, Informasi Serangga. Hak cipta dilindungi. */
(function(){
var root=document.getElementById('kamus-serangga');if(!root)return;
var BASE=root.getAttribute('data-sumber')||'https://kamus.informasiserangga.com/';
var info=document.getElementById('ks-info');if(info)info.textContent='Memuat kamus...';
fetch(BASE+'data/istilah.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(db){start(db.istilah,db.kategori)}).catch(function(){if(info)info.textContent='Kamus gagal dimuat. Periksa koneksi lalu muat ulang halaman.'});
function start(D,KAT){
/* ======================= LOGIKA ======================= */
var $=function(id){return document.getElementById(id)};
function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function slug(s){return 'ks-'+norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
var items=D.map(function(r){var u=r[5]||slug(r[0]).slice(3);return {t:r[0],p:r[1],k:r[2],d:r[3],r:r[4]||[],u:u,x:r[6]||'',h:r[7]||'',id:'ks-'+u,s:norm(r[0]+' '+r[1]+' '+r[3])}});
items.sort(function(a,b){return a.t.localeCompare(b.t,'id',{sensitivity:'base'})});
var byName={};items.forEach(function(it){byName[norm(it.t)]=it});
var state={q:'',k:'all'};

/* statistik */
var nKat=Object.keys(KAT).length;
$('ks-stat').innerHTML='<div><b>'+items.length+'</b>istilah</div><div><b>'+nKat+'</b>kategori</div>';

/* chip kategori */
function chips(){
  var cnt={};items.forEach(function(it){cnt[it.k]=(cnt[it.k]||0)+1});
  var h='<button type="button" class="ks-chip'+(state.k==='all'?' on':'')+'" data-k="all">Semua<small>'+items.length+'</small></button>';
  Object.keys(KAT).forEach(function(k){h+='<button type="button" class="ks-chip'+(state.k===k?' on':'')+'" data-k="'+k+'">'+KAT[k][0]+'<small>'+(cnt[k]||0)+'</small></button>'});
  $('ks-chips').innerHTML=h;
}
$('ks-chips').addEventListener('click',function(e){var b=e.target.closest('.ks-chip');if(!b)return;state.k=b.getAttribute('data-k');chips();render()});

function hl(text,q){
  var t=esc(text);if(!q)return t;
  var words=q.split(/\s+/).filter(Boolean).map(function(w){return w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')});
  if(!words.length)return t;
  try{return t.replace(new RegExp('('+words.join('|')+')','gi'),'<mark>$1</mark>')}catch(e){return t}
}

function render(){
  var q=norm(state.q.trim());
  var words=q.split(/\s+/).filter(Boolean);
  var list=items.filter(function(it){
    if(state.k!=='all'&&it.k!==state.k)return false;
    for(var i=0;i<words.length;i++){if(it.s.indexOf(words[i])===-1)return false}
    return true;
  });
  if(words.length){ /* istilah yang judulnya cocok tampil lebih dulu */
    list.sort(function(a,b){var A=norm(a.t).indexOf(q)===0?0:(norm(a.t).indexOf(q)>-1?1:2),B=norm(b.t).indexOf(q)===0?0:(norm(b.t).indexOf(q)>-1?1:2);return A-B||a.t.localeCompare(b.t,'id')});
  }
  var html='',cur='',letters={};
  list.forEach(function(it){
    var L=norm(it.t).charAt(0).toUpperCase();if(/[0-9]/.test(L))L='#';
    letters[L]=1;
    if(!words.length&&L!==cur){cur=L;html+='<div class="ks-huruf" id="ks-huruf-'+(L==='#'?'0':L)+'">'+L+'</div>'}
    var c=KAT[it.k];
    var rel='';
    if(it.r.length){
      rel='<div class="ks-rel">Lihat juga: '+it.r.map(function(n){var x=byName[norm(n)];return x?'<a href="#'+x.id+'" data-go="'+x.id+'">'+esc(x.t)+'</a>':''}).join('')+'</div>';
    }
    html+='<article class="ks-item" id="'+it.id+'" style="--ks-c:'+c[1]+'">'+
      '<span class="ks-kat">'+c[0]+'</span>'+
      '<h3>'+hl(it.t,state.q.trim())+'</h3><span class="ks-pad">'+hl(it.p,state.q.trim())+'</span>'+
      '<a class="ks-link" href="'+BASE+'istilah/'+it.u+'/" title="Buka halaman istilah ini">halaman &rarr;</a>'+
      (it.x?'<a class="ks-link" href="https://identifikasi.informasiserangga.com/takson/'+it.x+'.html" title="Kenali ciri-cirinya dengan kunci determinasi">identifikasi &rarr;</a>':'')+
      (it.h?'<a class="ks-link" href="https://www.informasiserangga.com/p/pengendalian-hama-dunia.html#'+it.h+'" title="Cara pengendalian hama ini">pengendalian &rarr;</a>':'')+
      '<p>'+hl(it.d,state.q.trim())+'</p>'+rel+'</article>';
  });
  $('ks-list').innerHTML=html||'<div class="ks-kosong">Istilah tidak ditemukan. Coba kata kunci lain.</div>';
  $('ks-info').textContent='Menampilkan '+list.length+' dari '+items.length+' istilah'+(state.k!=='all'?' \u00b7 '+KAT[state.k][0]:'')+(words.length?' \u00b7 kata kunci "'+state.q.trim()+'"':'');
  /* indeks A-Z */
  var az='',abc='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  if(letters['#'])abc.unshift('#');
  abc.forEach(function(L){az+=(letters[L]&&!words.length)?'<a href="#ks-huruf-'+(L==='#'?'0':L)+'" data-go="ks-huruf-'+(L==='#'?'0':L)+'">'+L+'</a>':'<span>'+L+'</span>'});
  $('ks-az').innerHTML=az;
}

function goTo(id){
  var el=document.getElementById(id);
  if(!el){ /* istilah tersembunyi oleh filter: reset lalu cari lagi */
    state.q='';state.k='all';$('ks-q').value='';chips();render();el=document.getElementById(id);
  }
  if(!el)return;
  el.scrollIntoView({behavior:'smooth',block:'start'});
  if(el.classList.contains('ks-item')){el.classList.add('sorot');setTimeout(function(){el.classList.remove('sorot')},2200)}
  try{history.replaceState(null,'','#'+id)}catch(e){}
}
root.addEventListener('click',function(e){var a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();goTo(a.getAttribute('data-go'))});

var tmr;
$('ks-q').addEventListener('input',function(){clearTimeout(tmr);var v=this.value;tmr=setTimeout(function(){state.q=v;render()},150)});
function cari(q){state.q=q;state.k='all';$('ks-q').value=q;chips();render();var t=root.querySelector('.ks-tools');if(t)t.scrollIntoView({behavior:'smooth',block:'start'});try{history.replaceState(null,'','#cari='+encodeURIComponent(q))}catch(e){}}
$('ks-acak').addEventListener('click',function(){var v=$('ks-q').value.trim();if(v)cari(v);else $('ks-q').focus()});
$('ks-q').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();var v=this.value.trim();if(v)cari(v)}});
$('ks-pop').addEventListener('click',function(e){var a=e.target.closest('[data-pop]');if(!a)return;e.preventDefault();cari(a.getAttribute('data-pop'))});

/* footer hak cipta */
var pemilik=root.getAttribute('data-pemilik')||'',tahun=root.getAttribute('data-tahun')||new Date().getFullYear();
$('ks-foot').innerHTML='&copy; '+esc(tahun)+' '+esc(pemilik)+' \u00b7 Kamus Istilah Serangga \u00b7 Seluruh isi dilindungi hak cipta. Dilarang menyalin sebagian atau seluruh isi tanpa izin.';

chips();render();
var qp='';try{qp=new URLSearchParams(location.search).get('q')||''}catch(e){}if(qp){setTimeout(function(){cari(qp)},200)}
else if(location.hash.indexOf('#cari=')===0){var hq='';try{hq=decodeURIComponent(location.hash.slice(6).replace(/\+/g,' '))}catch(e){}if(hq){setTimeout(function(){cari(hq)},200)}}
else if(location.hash.indexOf('#ks-')===0){setTimeout(function(){goTo(location.hash.slice(1))},300)}

}
})();
