const express = require('express'), fs = require('fs'), path = require('path');
const app = express(), FILE = path.join(__dirname, 'data.json'), PASS = process.env.ADMIN_PASS || 'shlevy';

// [anahtar, tip, etiket, varsayılan]  ('#' = bölüm başlığı)
const FIELDS = [
  ['#', 'Genel'],
  ['title', 'text', 'Ana başlık', 'Seninle 1 Yıl ❤'],
  ['sub', 'text', 'Alt yazı', '3 oyunu kazan, 3 hediyeni aç!'],
  ['name1', 'text', 'Oyuncu 1 adı (alttaki - SEVGİLİN, hediye bunun kazanmasıyla açılır)', 'Sevgilim'],
  ['name2', 'text', 'Oyuncu 2 adı (üstteki)', 'Ben'],
  ['#', '1. Oyun - Aşk Kuşu'],
  ['n1', 'text', 'Oyun adı', 'Aşk Kuşu'],
  ['d1', 'text', 'Açıklama', 'Kalplerin arasından süzül'],
  ['bird_head', 'img', 'Kuşun başındaki yuvarlak resim', ''],
  ['bird_win', 'num', 'Kazanmak için gereken skor', 10],
  ['bird_gap', 'num', 'Sütunlar arası boşluk (px, büyük = kolay)', 175],
  ['bird_speed', 'num', 'Oyun hızı', 2.6],
  ['bird_grav', 'num', 'Yerçekimi', 0.4],
  ['bird_time', 'num', 'Süre sınırı (sn, 0 = sınırsız)', 0],
  ['g1_img', 'img', 'Hediye resmi', ''],
  ['g1_title', 'text', 'Hediye başlığı', 'Hediyen: Kulaklık 🎧'],
  ['g1_how', 'area', 'Hediyeni almak için yapman gerekenler', 'Beni ara ve "Kuşu ben uçurdum!" de ❤'],
  ['#', '2. Oyun - Aşk Hokeyi (2 kişilik)'],
  ['n2', 'text', 'Oyun adı', 'Aşk Hokeyi'],
  ['d2', 'text', 'Açıklama', 'İkimiz, tek top, iki kale'],
  ['h_ball', 'img', 'Topun resmi', ''],
  ['h_p1', 'img', 'Oyuncu 1 raketi resmi (alt)', ''],
  ['h_p2', 'img', 'Oyuncu 2 raketi resmi (üst)', ''],
  ['h_win', 'num', 'Kazanmak için gol sayısı', 7],
  ['h_speed', 'num', 'Maksimum top hızı', 16],
  ['h_goal', 'num', 'Kale genişliği (px)', 150],
  ['g2_img', 'img', 'Hediye resmi', ''],
  ['g2_title', 'text', 'Hediye başlığı', 'Hediyen: Peluş Yastık 🧸'],
  ['g2_how', 'area', 'Hediyeni almak için yapman gerekenler', 'Bana sıkıca sarıl, yastığını teslim edeyim 🤗'],
  ['#', '3. Oyun - Aşk Tenisi (2 kişilik)'],
  ['n3', 'text', 'Oyun adı', 'Aşk Tenisi'],
  ['d3', 'text', 'Açıklama', 'Raketler hazır, maç başlasın'],
  ['t_ball', 'img', 'Topun resmi (boşsa tenis topu)', ''],
  ['t_p1', 'img', 'Oyuncu 1 raketi resmi (alt)', ''],
  ['t_p2', 'img', 'Oyuncu 2 raketi resmi (üst)', ''],
  ['t_win', 'num', 'Kazanmak için sayı', 5],
  ['t_speed', 'num', 'Maksimum top hızı', 15],
  ['g3_img', 'img', 'Hediye resmi', ''],
  ['g3_title', 'text', 'Hediye başlığı', 'Hediyen: Sweatshirt 🧥'],
  ['g3_how', 'area', 'Hediyeni almak için yapman gerekenler', 'Bir öpücük ver, sweatshirt\'ün senin 😘']
];
const DEF = {}; FIELDS.forEach(f => { if (f[0] !== '#') DEF[f[0]] = f[3]; });
const TYPE = {}; FIELDS.forEach(f => { if (f[0] !== '#') TYPE[f[0]] = f[1]; });
let cfg = Object.assign({}, DEF);
try { Object.assign(cfg, JSON.parse(fs.readFileSync(FILE, 'utf8'))); } catch (e) {}

app.use(express.json({ limit: '40mb' }));
app.get('/api/config', (q, r) => r.json(cfg));
app.post('/api/config', (q, r) => {
  if (q.get('x-pass') !== PASS) return r.status(401).json({ ok: 0 });
  for (const k in DEF) if (k in q.body) {
    const v = q.body[k];
    if (TYPE[k] === 'num') { const n = parseFloat(v); cfg[k] = isNaN(n) ? DEF[k] : n; } else cfg[k] = String(v);
  }
  try { fs.writeFileSync(FILE, JSON.stringify(cfg)); } catch (e) {}
  r.json({ ok: 1 });
});

const GAME = String.raw`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>❤</title>
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@700;800&family=Pacifico&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:none;outline:none}
html,body{margin:0;height:100%;overflow:hidden;background:#2a0a1f;color:#fff;font-family:Nunito,system-ui,sans-serif}
canvas{display:none;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}
#menu{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;overflow:hidden;background:radial-gradient(circle at 50% 20%,#ff7fae 0,#c2185b 45%,#2a0a1f 100%)}
#menu h1{font:400 44px Pacifico,cursive;margin:0;text-align:center;text-shadow:0 4px 20px rgba(80,0,40,.6);z-index:2}
#menu p{margin:0 0 8px;font-weight:800;opacity:.9;text-align:center;z-index:2}
.card{z-index:2;width:min(92vw,420px);display:flex;align-items:center;gap:14px;padding:16px 18px;border-radius:26px;background:rgba(255,255,255,.15);border:1.5px solid rgba(255,255,255,.45);backdrop-filter:blur(8px);cursor:pointer;transition:transform .15s}
.card:active{transform:scale(.96)}
.card .ic{font-size:42px}.card b{font-size:20px;display:block}.card span{font-size:14px;opacity:.85}
.card .gb{margin-left:auto;font-size:30px;padding:6px}
.fh{position:absolute;bottom:-40px;animation:up linear infinite;opacity:.35;pointer-events:none}
@keyframes up{to{transform:translateY(-115vh) rotate(40deg)}}
#bk{display:none;position:fixed;left:8px;top:8px;z-index:5;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.25);color:#fff;font-size:20px}
#gf{position:fixed;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;z-index:20;text-align:center;padding:20px;overflow:hidden;background:radial-gradient(circle at 50% 40%,#ff6fa3,#7a1442 70%,#2a0a1f)}
#gh{font:400 30px Pacifico,cursive;margin-bottom:10px}
#gb{font-size:150px;line-height:1.1;cursor:pointer;filter:drop-shadow(0 0 30px #ffd34d)}
.bx{animation:fl 1.8s ease-in-out infinite}.sk{animation:sk .35s linear 4}.pop{animation:pop .65s ease-in forwards}
@keyframes fl{50%{transform:translateY(-14px) scale(1.06)}}
@keyframes sk{0%,100%{transform:rotate(0)}25%{transform:rotate(-13deg) scale(1.08)}75%{transform:rotate(13deg) scale(1.08)}}
@keyframes pop{to{transform:scale(3.2);opacity:0;filter:brightness(4)}}
#gc{display:none;flex-direction:column;align-items:center;gap:10px;max-width:92vw;max-height:100%;overflow:auto;animation:rv .7s ease-out}
#gc,#gc *{touch-action:pan-y}
@keyframes rv{from{transform:scale(.3) rotate(-8deg);opacity:0}}
#gi{max-width:80vw;max-height:36vh;border-radius:22px;border:4px solid #fff;box-shadow:0 0 50px #ffd34d}
#gt{font:400 30px Pacifico,cursive}
#gw{font-weight:800;font-size:17px;white-space:pre-wrap;background:rgba(255,255,255,.16);padding:12px 16px;border-radius:18px}
#gc button{border:0;border-radius:16px;padding:12px 26px;font:800 17px Nunito,sans-serif;background:#fff;color:#c2185b}
.cf{position:absolute;top:-40px;animation:fall linear forwards;pointer-events:none}
@keyframes fall{to{transform:translateY(112vh) rotate(360deg)}}
</style></head><body>
<canvas id="c"></canvas>
<button id="bk" onclick="home()">←</button>
<div id="menu"><h1 id="ti"></h1><p id="su"></p><div id="cards"></div></div>
<div id="gf"><div id="gh">Kutuya dokun! 💝</div><div id="gb" class="bx" onclick="openBox()">🎁</div>
<div id="gc"><img id="gi" alt=""><div id="gt"></div><div id="gw"></div><button onclick="home()">Menüye dön ❤</button></div></div>
<script>
var C={},cv=$('c'),x=cv.getContext('2d'),W=400,H=700,S=1,mode=0,G={},IM={},T=0,GG=1,won={};
try{won=JSON.parse(localStorage.won||'{}')}catch(e){}
function $(i){return document.getElementById(i)}
function fit(){var d=window.devicePixelRatio||1;S=Math.min(innerWidth/W,innerHeight/H);cv.style.width=W*S+'px';cv.style.height=H*S+'px';cv.width=W*S*d;cv.height=H*S*d;x.setTransform(S*d,0,0,S*d,0,0)}
addEventListener('resize',fit);fit();
document.addEventListener('contextmenu',function(e){e.preventDefault()});
function im(k){if(!C[k])return null;if(!IM[k]){var i=new Image();i.src=C[k];IM[k]=i}return IM[k].complete&&IM[k].naturalWidth?IM[k]:null}
function heart(px,py,s,col,al,rot){x.save();x.translate(px,py);if(rot)x.rotate(rot);x.globalAlpha=al==null?1:al;x.fillStyle=col;x.beginPath();x.moveTo(0,s*.9);x.bezierCurveTo(-s*1.3,s*.1,-s*.8,-s*.9,0,-s*.35);x.bezierCurveTo(s*.8,-s*.9,s*1.3,s*.1,0,s*.9);x.fill();x.restore()}
function circImg(k,px,py,r,def){var i=im(k);x.save();x.beginPath();x.arc(px,py,r,0,7);x.clip();if(i){var s=Math.max(2*r/i.width,2*r/i.height);x.drawImage(i,px-i.width*s/2,py-i.height*s/2,i.width*s,i.height*s)}else if(def)def();x.restore()}
function tx(s,px,py,sz,col,f){x.font=(f?'400 ':'800 ')+sz+'px '+(f?'Pacifico,cursive':'Nunito,system-ui,sans-serif');x.textAlign='center';x.fillStyle=col||'#fff';x.shadowColor='rgba(60,0,30,.75)';x.shadowBlur=10;x.fillText(s,px,py);x.shadowBlur=0}
var HS=[];for(var i=0;i<22;i++)HS.push({x:Math.random()*W,y:Math.random()*H,s:6+Math.random()*14,v:.2+Math.random()*.5,p:Math.random()*6});
function hearts(al){HS.forEach(function(h){h.y-=h.v;if(h.y<-20)h.y=H+20;heart(h.x+Math.sin(T+h.p)*12,h.y,h.s,'#fff',al)})}

/* ---------- MENÜ ---------- */
function menu(){$('ti').textContent=C.title;$('su').textContent=C.sub;var h='',ic=['🕊️','💘','🎾'];$('cards').innerHTML='';
 for(var g=1;g<=3;g++)(function(g){var d=document.createElement('div');d.className='card';
  d.innerHTML='<div class="ic">'+ic[g-1]+'</div><div><b></b><span></span></div>';
  d.querySelector('b').textContent=C['n'+g];d.querySelector('span').textContent=C['d'+g];
  if(won[g]){var b=document.createElement('div');b.className='gb';b.textContent='🎁';b.onclick=function(e){e.stopPropagation();gift(g,1)};d.appendChild(b)}
  d.onclick=function(){start(g)};$('cards').appendChild(d)})(g)}
function floaters(){for(var i=0;i<16;i++){var s=document.createElement('div');s.className='fh';s.textContent='❤';s.style.cssText='left:'+Math.random()*100+'%;font-size:'+(16+Math.random()*34)+'px;animation-duration:'+(8+Math.random()*10)+'s;animation-delay:-'+Math.random()*14+'s';$('menu').appendChild(s)}}
function start(g){mode=g;$('menu').style.display='none';$('bk').style.display='block';cv.style.display='block';if(g==1)binit();else pinit()}
function home(){mode=0;$('menu').style.display='flex';$('bk').style.display='none';cv.style.display='none';$('gf').style.display='none';menu()}

/* ---------- HEDİYE KUTUSU ---------- */
function gift(g,again){GG=g;$('gf').style.display='flex';var b=$('gb');b.className='bx';b.style.display='block';$('gc').style.display='none';$('gh').style.display='block';if(again)openBox(1)}
function openBox(q){var b=$('gb');if(b.className!='bx')return;b.className='sk';$('gh').style.display='none';
 setTimeout(function(){b.className='pop';burst();var g=GG;won[g]=1;try{localStorage.won=JSON.stringify(won)}catch(e){}
  var m=C['g'+g+'_img'];$('gi').style.display=m?'block':'none';$('gi').src=m||'';$('gt').textContent=C['g'+g+'_title'];$('gw').textContent=C['g'+g+'_how'];
  setTimeout(function(){b.style.display='none';$('gc').style.display='flex'},600)},1400)}
function cf(i){var s=document.createElement('span');s.textContent=['❤','💖','✨','💗','🎉'][i%5];s.className='cf';s.style.cssText='left:'+Math.random()*100+'%;font-size:'+(14+Math.random()*26)+'px;animation-duration:'+(2+Math.random()*2.5)+'s;animation-delay:'+Math.random()*.6+'s';$('gf').appendChild(s);setTimeout(function(){s.remove()},6000)}
function burst(){for(var i=0;i<70;i++)cf(i)}

/* ---------- 1. OYUN: AŞK KUŞU ---------- */
function binit(){G={y:300,v:0,p:[],sc:0,st:0,t:0,tm:0}}
function btap(){if(G.st==2)return;if(G.st==3){if(G.y>=H-41||G.v>=0)binit();return}if(!G.st){G.st=1;G.tm=0}G.v=-C.bird_grav*17.5}
function bdie(t){if(G.st==1){G.st=3;G.tout=t;G.v=-3}}
function bup(d){var g=C.bird_grav,sp=C.bird_speed,gp=C.bird_gap;G.t+=d;
 if(G.st==0){G.y=300+Math.sin(G.t/12)*10;return}
 if(G.st==3){G.v+=g*d;G.y=Math.min(G.y+G.v*d,H-40);return}
 if(G.st!=1)return;
 G.tm+=d/60;G.v+=g*d;G.y+=G.v*d;
 var lp=G.p[G.p.length-1];if(!lp||lp.x<W-215)G.p.push({x:W+40,c:110+gp/2+Math.random()*(H-220-gp)});
 for(var i=G.p.length-1;i>=0;i--){var p=G.p[i];p.x-=sp*d;if(p.x<-90){G.p.splice(i,1);continue}
  if(123>p.x&&97<p.x+62&&(G.y-13<p.c-gp/2||G.y+13>p.c+gp/2))bdie();
  if(!p.s&&p.x+62<110){p.s=1;G.sc++;if(G.sc>=C.bird_win&&G.st==1){G.st=2;setTimeout(function(){gift(1)},1000)}}}
 if(G.y>H-40||G.y<-10)bdie();
 if(C.bird_time>0&&G.tm>C.bird_time)bdie(1)}
function pipe(p){var gp=C.bird_gap,t=p.c-gp/2,b=p.c+gp/2,g=x.createLinearGradient(p.x,0,p.x+62,0);
 g.addColorStop(0,'#ff9cc2');g.addColorStop(.5,'#ff5c97');g.addColorStop(1,'#c2185b');x.fillStyle=g;
 x.fillRect(p.x,0,62,t);x.fillRect(p.x,b,62,H-b);x.fillRect(p.x-6,t-26,74,26);x.fillRect(p.x-6,b,74,26);
 x.strokeStyle='#8e1048';x.lineWidth=3;x.strokeRect(p.x-6,t-26,74,26);x.strokeRect(p.x-6,b,74,26);
 for(var y=t-60;y>20;y-=46)heart(p.x+31,y,9,'#fff',.6);
 for(y=b+60;y<H-50;y+=46)heart(p.x+31,y,9,'#fff',.6)}
function bird(){x.save();x.translate(110,G.y);x.rotate(Math.max(-.45,Math.min(1,G.v*.07)));
 heart(-26,4,10,'#ff2f78',1,-1.9);
 x.fillStyle='#ff3d83';x.beginPath();x.ellipse(0,2,21,15,0,0,7);x.fill();
 x.fillStyle='#ffd0e2';x.beginPath();x.ellipse(2,9,13,7,0,0,7);x.fill();
 x.save();x.translate(-4,2);x.rotate(Math.sin(G.t*.5)*.6);x.fillStyle='#c2185b';x.beginPath();x.ellipse(-6,0,14,7,-.4,0,7);x.fill();x.restore();
 x.fillStyle='#ffb000';x.beginPath();x.moveTo(19,-2);x.lineTo(33,3);x.lineTo(19,8);x.closePath();x.fill();
 x.beginPath();x.arc(9,-15,16,0,7);x.fillStyle='#fff';x.fill();
 circImg('bird_head',9,-15,14,function(){x.fillStyle='#ff6fa3';x.fillRect(-10,-35,40,40);heart(9,-15,8,'#fff')});
 heart(9,-37,6,'#ffd34d');x.restore()}
function bdraw(){var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffc2dc');g.addColorStop(.6,'#ff7fae');g.addColorStop(1,'#b3265f');x.fillStyle=g;x.fillRect(0,0,W,H);
 heart(300,160,80,'#fff',.22);hearts(.35);G.p.forEach(pipe);
 x.fillStyle='#7a1442';x.fillRect(0,H-40,W,40);x.fillStyle='#ff4d8d';x.fillRect(0,H-40,W,6);
 for(var i=0;i<12;i++)heart(i*40-(G.t*C.bird_speed)%40+10,H-18,8,'#ff9cc2',.8);
 bird();tx(G.sc+' / '+C.bird_win,W/2,76,46,'#fff',1);
 if(C.bird_time>0&&G.st==1)tx(Math.max(0,Math.ceil(C.bird_time-G.tm))+' sn',W/2,106,20);
 if(G.st==0){tx('Dokun, kalbe doğru uç ❤',W/2,H/2+90,22)}
 if(G.st==3){x.fillStyle='rgba(40,0,20,.5)';x.fillRect(0,0,W,H);tx(G.tout?'Süre doldu ⏰':'Düştün 💔',W/2,H/2-10,40,'#fff',1);tx('Tekrar denemek için dokun',W/2,H/2+34,18)}
 if(G.st==2){x.fillStyle='rgba(255,255,255,.25)';x.fillRect(0,0,W,H);tx('Kazandın! 🎉',W/2,H/2,44,'#fff',1)}}

/* ---------- 2. & 3. OYUN: HOKEY / TENİS ---------- */
function Rr(){return mode==2?36:32}function Br(){return mode==2?20:13}
function pinit(){G={sc:[0,0],m:[{x:200,y:610,tx:200,ty:610,vx:0,vy:0},{x:200,y:90,tx:200,ty:90,vx:0,vy:0}],b:{x:200,y:350,vx:0,vy:0},ptr:{},over:0,wait:110,t:0};serve(Math.random()<.5?0:1);G.wait=110}
function serve(l){var b=G.b;b.x=200;b.y=350;b.vx=(Math.random()-.5)*2;b.vy=(l==0?1:-1)*(mode==2?3.5:5);G.wait=75}
function pt(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)/S,(e.clientY-r.top)/S]}
function sT(i,p){var m=G.m[i],r=Rr();m.tx=Math.max(r,Math.min(W-r,p[0]));m.ty=i==0?Math.max(H/2+r*.6,Math.min(H-r,p[1])):Math.max(r,Math.min(H/2-r*.6,p[1]))}
cv.onpointerdown=function(e){e.preventDefault();if(mode==1){btap();return}if(!mode)return;
 if(G.over){if(G.win==1)pinit();return}
 var p=pt(e),i=p[1]>H/2?0:1;if(G.ptr[i]!==undefined)return;G.ptr[i]=e.pointerId;try{cv.setPointerCapture(e.pointerId)}catch(z){}sT(i,p)};
cv.onpointermove=function(e){if(mode<2||!G.ptr)return;for(var i=0;i<2;i++)if(G.ptr[i]===e.pointerId)sT(i,pt(e))};
cv.onpointerup=cv.onpointercancel=function(e){if(mode<2||!G.ptr)return;for(var i=0;i<2;i++)if(G.ptr[i]===e.pointerId)delete G.ptr[i]};
document.addEventListener('keydown',function(e){if(mode==1&&e.code=='Space'){e.preventDefault();btap()}});
function col(m,rad,post){var b=G.b,h=mode==2,mx=h?C.h_speed:C.t_speed,dx=b.x-m.x,dy=b.y-m.y,l=Math.hypot(dx,dy)||.01,br=Br();
 if(l<rad+br){var nx=dx/l,ny=dy/l;b.x=m.x+nx*(rad+br);b.y=m.y+ny*(rad+br);var rv=(b.vx-m.vx)*nx+(b.vy-m.vy)*ny;
  if(rv<0){b.vx-=1.85*rv*nx;b.vy-=1.85*rv*ny;var s=Math.hypot(b.vx,b.vy)||1,t=post?Math.min(s,mx):(h?Math.min(s,mx):Math.min(mx,Math.max(s*1.04,7)));b.vx*=t/s;b.vy*=t/s;if(!post)G.hit=6}}}
function pscore(i){G.sc[i]++;G.fl=18;var w=mode==2?C.h_win:C.t_win;
 if(G.sc[i]>=w){G.over=1;G.win=i;if(i==0)setTimeout(function(){gift(mode)},1300)}else serve(1-i)}
function pstep(d){var h=mode==2,r=Rr(),br=Br(),b=G.b,gw=C.h_goal/2;
 G.m.forEach(function(m){var dx=m.tx-m.x,dy=m.ty-m.y,l=Math.hypot(dx,dy);if(l>.05){var mv=Math.min(l,34*d);m.x+=dx/l*mv;m.y+=dy/l*mv;m.vx=dx/l*mv/d;m.vy=dy/l*mv/d}else{m.vx=0;m.vy=0}});
 if(G.wait>0||G.over)return;
 b.x+=b.vx*d;b.y+=b.vy*d;
 if(h){var f=Math.pow(.996,d);b.vx*=f;b.vy*=f}
 if(b.x<br){b.x=br;b.vx=Math.abs(b.vx)}if(b.x>W-br){b.x=W-br;b.vx=-Math.abs(b.vx)}
 if(h){if(Math.abs(b.x-W/2)>gw){if(b.y<br){b.y=br;b.vy=Math.abs(b.vy)}if(b.y>H-br){b.y=H-br;b.vy=-Math.abs(b.vy)}}
  [[W/2-gw,0],[W/2+gw,0],[W/2-gw,H],[W/2+gw,H]].forEach(function(q){col({x:q[0],y:q[1],vx:0,vy:0},7,1)})}
 G.m.forEach(function(m){col(m,r,0)});
 var mn=h?0:0;if(b.y<-br*1.5)pscore(0);else if(b.y>H+br*1.5)pscore(1)}
function pup(d){G.t+=d;if(G.wait>0&&!G.over)G.wait-=d;if(G.fl>0)G.fl-=d;for(var i=0;i<4;i++)pstep(d/4)}
function racket(m,top,k,c){var r=Rr(),d=top?-1:1;x.save();x.translate(m.x,m.y);
 x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(6,8,r,r,0,0,7);x.fill();
 x.fillStyle='#4a1d2e';x.fillRect(-5,d>0?r-4:-r-46,10,50);x.fillStyle=c;x.fillRect(-6,d>0?r+18:-r-46,12,26);
 x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.arc(0,0,r,0,7);x.fill();
 x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=1.5;x.beginPath();for(var i=-r+8;i<r;i+=9){x.moveTo(i,-r);x.lineTo(i,r);x.moveTo(-r,i);x.lineTo(r,i)}x.save();x.beginPath();x.arc(0,0,r,0,7);x.clip();x.stroke();x.restore();
 circImg(k,0,0,r-7,0);x.strokeStyle=c;x.lineWidth=7;x.beginPath();x.arc(0,0,r-2,0,7);x.stroke();
 x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=2;x.beginPath();x.arc(0,0,r-5.5,0,7);x.stroke();x.restore()}
function mallet(m,k,c){var r=36,g=x.createRadialGradient(m.x-10,m.y-10,4,m.x,m.y,r);g.addColorStop(0,'#fff');g.addColorStop(.25,c);g.addColorStop(1,'#3a0d3f');
 x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.arc(m.x+5,m.y+7,r,0,7);x.fill();x.fillStyle=g;x.beginPath();x.arc(m.x,m.y,r,0,7);x.fill();
 circImg(k,m.x,m.y,r-10,function(){heart(m.x,m.y,13,'#fff',.9)});x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.arc(m.x,m.y,r-9,0,7);x.stroke();x.beginPath();x.arc(m.x,m.y,r-1,0,7);x.strokeStyle='rgba(255,255,255,.7)';x.stroke()}
function ball(){var b=G.b,h=mode==2,r=Br();x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(b.x+4,b.y+(h?6:12),r,r*(h?1:.7),0,0,7);x.fill();
 if(h){var g=x.createRadialGradient(b.x-6,b.y-6,2,b.x,b.y,r);g.addColorStop(0,'#ffb3cf');g.addColorStop(1,'#d81b60');x.fillStyle=g;x.beginPath();x.arc(b.x,b.y,r,0,7);x.fill();
  circImg('h_ball',b.x,b.y,r-2,function(){heart(b.x,b.y,8,'#fff')});x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.arc(b.x,b.y,r-1,0,7);x.stroke()}
 else{var g2=x.createRadialGradient(b.x-4,b.y-4,1,b.x,b.y,r);g2.addColorStop(0,'#f4ff7a');g2.addColorStop(1,'#a8c000');x.fillStyle=g2;x.beginPath();x.arc(b.x,b.y,r,0,7);x.fill();
  circImg('t_ball',b.x,b.y,r-1,0);x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=2;x.beginPath();x.arc(b.x-r*1.05,b.y,r*.9,-.9,.9);x.stroke();x.beginPath();x.arc(b.x+r*1.05,b.y,r*.9,Math.PI-.9,Math.PI+.9);x.stroke()}}
function pdraw(){var h=mode==2,b=G.b,gw=C.h_goal/2,g;
 if(h){g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#3a0d3f');g.addColorStop(.5,'#5e1553');g.addColorStop(1,'#3a0d3f');x.fillStyle=g;x.fillRect(0,0,W,H);hearts(.12);
  x.strokeStyle='rgba(255,190,220,.5)';x.lineWidth=3;x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.stroke();x.beginPath();x.arc(W/2,H/2,62,0,7);x.stroke();heart(W/2,H/2,14,'#ff9cc2',.7);
  x.shadowColor='#ff4d8d';x.shadowBlur=16;x.strokeStyle='#ff4d8d';x.lineWidth=8;x.beginPath();x.moveTo(0,0);x.lineTo(0,H);x.moveTo(W,0);x.lineTo(W,H);
  x.moveTo(0,0);x.lineTo(W/2-gw,0);x.moveTo(W/2+gw,0);x.lineTo(W,0);x.moveTo(0,H);x.lineTo(W/2-gw,H);x.moveTo(W/2+gw,H);x.lineTo(W,H);x.stroke();x.shadowBlur=0;
  x.fillStyle='#12030d';x.fillRect(W/2-gw,0,2*gw,16);x.fillRect(W/2-gw,H-16,2*gw,16);
  [[W/2-gw,0],[W/2+gw,0],[W/2-gw,H],[W/2+gw,H]].forEach(function(q){x.fillStyle='#ffd34d';x.beginPath();x.arc(q[0],q[1],8,0,7);x.fill()});
  heart(W/2,26,10,'#ff4d8d',.9);heart(W/2,H-26,10,'#ff4d8d',.9)}
 else{g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2f8f63');g.addColorStop(.5,'#3fae78');g.addColorStop(1,'#2f8f63');x.fillStyle=g;x.fillRect(0,0,W,H);hearts(.15);
  x.strokeStyle='#fff';x.lineWidth=4;x.strokeRect(26,46,W-52,H-92);x.lineWidth=3;x.beginPath();x.moveTo(26,H/2-170);x.lineTo(W-26,H/2-170);x.moveTo(26,H/2+170);x.lineTo(W-26,H/2+170);x.moveTo(W/2,H/2-170);x.lineTo(W/2,H/2+170);x.stroke();
  x.fillStyle='rgba(255,255,255,.35)';x.fillRect(0,H/2-7,W,14);x.strokeStyle='#fff';x.lineWidth=2;x.setLineDash([6,6]);x.strokeRect(0,H/2-7,W,14);x.setLineDash([]);x.fillStyle='#fff';x.fillRect(0,H/2-9,10,18);x.fillRect(W-10,H/2-9,10,18)}
 if(G.fl>0){x.fillStyle='rgba(255,255,255,'+(G.fl/60)+')';x.fillRect(0,0,W,H)}
 var sc=G.sc;tx(C.name2+' '+sc[1],62,H/2-34,22);tx(C.name1+' '+sc[0],62,H/2+50,22);
 if(h){mallet(G.m[1],'h_p2','#7aa7ff');mallet(G.m[0],'h_p1','#ff6fa3')}else{racket(G.m[1],1,'t_p2','#5b8cff');racket(G.m[0],0,'t_p1','#ff4d8d')}
 ball();
 if(G.wait>0&&!G.over)tx(Math.ceil(G.wait/25)>3?'Hazır?':String(Math.ceil(G.wait/25)),W/2,H/2+10,64,'#fff',1);
 if(G.over){x.fillStyle='rgba(30,0,15,.6)';x.fillRect(0,0,W,H);tx((G.win==0?C.name1:C.name2)+' kazandı! ❤',W/2,H/2-10,32,'#fff',1);tx(G.win==0?'Hediyen geliyor... 🎁':'Rövanş için dokun',W/2,H/2+34,20)}}

/* ---------- DÖNGÜ ---------- */
function loop(t){requestAnimationFrame(loop);var d=Math.min((t-(loop.l||t))/16.667,3);loop.l=t;T=t/1000;
 if(mode==1){bup(d);bdraw()}else if(mode>1){pup(d);pdraw()}}
fetch('/api/config').then(function(r){return r.json()}).then(function(c){C=c;floaters();menu();requestAnimationFrame(loop)});
</script></body></html>`;

const ADMIN = String.raw`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Yönetim</title>
<style>
body{font-family:system-ui,sans-serif;background:#1a0a14;color:#fff;margin:0 auto;padding:16px;max-width:640px}
h1{color:#ff7eb3}h2{color:#ff7eb3;margin:28px 0 6px;border-bottom:1px solid #5a2a44;padding-bottom:6px}
label{display:block;font-size:13px;opacity:.8;margin:12px 0 4px}
input,textarea{width:100%;padding:10px;border-radius:10px;border:1px solid #5a2a44;background:#2a1220;color:#fff;font-size:15px}
button{padding:12px 18px;border:0;border-radius:12px;background:#ff4d8d;color:#fff;font-size:16px;margin:6px 6px 0 0}
img{max-width:120px;max-height:120px;display:block;margin:6px 0;border-radius:10px;border:2px solid #ff4d8d}
#bar{position:sticky;bottom:0;background:#1a0a14;padding:10px 0}
</style></head><body><h1>❤ Yönetim Paneli</h1><div id="app"></div>
<div id="bar"><button onclick="save()">Kaydet</button><button style="background:#444" onclick="window.open('/')">Siteyi aç</button></div>
<script>
var F=__F__,C={},P=sessionStorage.p||prompt('Yönetici şifresi')||'';sessionStorage.p=P;
function rs(file,k,mx,jpg){if(!file)return;var r=new FileReader();r.onload=function(){var i=new Image();i.onload=function(){var s=Math.min(1,mx/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);C[k]=jpg?c.toDataURL('image/jpeg',.88):c.toDataURL('image/png');R()};i.src=r.result};r.readAsDataURL(file)}
function R(){var a=document.getElementById('app');a.innerHTML='';
 F.forEach(function(f){
  if(f[0]=='#'){var h=document.createElement('h2');h.textContent=f[1];a.appendChild(h);return}
  var k=f[0],t=f[1],l=document.createElement('label'),el;l.textContent=f[2];a.appendChild(l);
  if(t=='img'){el=document.createElement('div');
   if(C[k]){var m=document.createElement('img');m.src=C[k];el.appendChild(m);var b=document.createElement('button');b.textContent='Resmi sil';b.onclick=function(){C[k]='';R()};el.appendChild(b)}
   var fi=document.createElement('input');fi.type='file';fi.accept='image/*';fi.onchange=function(){var g=/^g/.test(k);rs(fi.files[0],k,g?900:320,g)};el.appendChild(fi)}
  else if(t=='area'){el=document.createElement('textarea');el.rows=4;el.value=C[k]||'';el.oninput=function(){C[k]=el.value}}
  else{el=document.createElement('input');el.type=t=='num'?'number':'text';if(t=='num')el.step='any';el.value=C[k]==null?'':C[k];el.oninput=function(){C[k]=el.value}}
  a.appendChild(el)})}
function save(){fetch('/api/config',{method:'POST',headers:{'Content-Type':'application/json','x-pass':P},body:JSON.stringify(C)}).then(function(r){
 if(r.status==401){P=prompt('Şifre yanlış, tekrar dene')||'';sessionStorage.p=P;return}
 return r.json().then(function(){alert('Kaydedildi ✅')})}).catch(function(){alert('Kaydedilemedi, resimler çok büyük olabilir')})}
fetch('/api/config').then(function(r){return r.json()}).then(function(c){C=c;R()});
</script></body></html>`;

app.get('/', (q, r) => r.type('html').send(GAME));
app.get(['/shlevy', '/shlevy/'], (q, r) => r.type('html').send(ADMIN.replace('__F__', () => JSON.stringify(FIELDS))));
app.listen(process.env.PORT || 3000, () => console.log('Hazır ❤'));
