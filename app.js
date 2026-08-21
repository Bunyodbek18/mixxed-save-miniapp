const TG=window.Telegram?.WebApp;if(TG){TG.ready();TG.expand();}
const $=s=>document.querySelector(s),home=$('#home'),screen=$('#game'),box=$('#gamebox'),scoreEl=$('#gamescore'),xp=$('#xp');
let current=null,score=0,best=+localStorage.mxBest||0,played=+localStorage.mxPlayed||0;$('#best').textContent=best;$('#played').textContent=played;$('#lvl').textContent=Math.floor(best/100)+1;
function scoreSet(n){score=Math.max(0,Math.floor(n));scoreEl.textContent=score;xp.textContent=score;if(score>best){best=score;localStorage.mxBest=best;$('#best').textContent=best;$('#lvl').textContent=Math.floor(best/100)+1;localStorage.mxBest=best}}
function clean(){if(!current)return;if(current.t)clearTimeout(current.t);if(current.game)try{current.game.destroy(true)}catch(e){}current=null;box.innerHTML=''}
function over(t='GAME OVER',sub='Natija saqlandi'){if(!current||current.end)return;current.end=1;played++;localStorage.mxPlayed=played;$('#played').textContent=played;const n=current.name;box.style.position='relative';box.innerHTML=`<div class="overlay"><div class="overlay-box"><h2>${t}</h2><p>${sub}<br><b>Score: ${score}</b></p><button class="primary" id="again">QAYTA O‘YNASH</button></div></div>`;$('#again').onclick=()=>launch(n)}
function mount(scene,physics=false){const w=document.createElement('div');w.className='phaser-wrap';box.appendChild(w);const c={type:Phaser.AUTO,width:640,height:520,parent:w,backgroundColor:'#070b12',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH,width:640,height:520},scene};if(physics)c.physics={default:'arcade',arcade:{gravity:{y:0}}};current.game=new Phaser.Game(c)}
function launch(n){clean();home.classList.remove('active');screen.classList.add('active');$('#title').textContent=n==='2048'?'2048':n.toUpperCase();scoreSet(0);if(games[n])games[n]();else over('XATO','O‘yin topilmadi')}
document.addEventListener('click',e=>{const b=e.target.closest('.card[data-game]');if(b){e.preventDefault();launch(b.dataset.game)}});$('#back').onclick=()=>{clean();screen.classList.remove('active');home.classList.add('active')};
const C=[0xff4d6d,0xffb000,0x62e66b,0x20d5a2,0x27d9d9,0x32a8ff,0x7c3aed,0xd946ef,0xf43f5e,0x84cc16,0xf97316,0x06b6d4];const games={};

games.snake=()=>{const s=current={name:'snake',body:[{x:10,y:13},{x:9,y:13}],d:{x:1,y:0},next:{x:1,y:0},food:{x:22,y:13},a:0,speed:120};let st=null;mount({create(){const q=this;s.g=q;s.gfx=q.add.graphics();q.add.text(16,12,'SWIPE ← ↑ ↓ →',{fontSize:'15px',color:'#9aa8bb'});q.input.on('pointerdown',p=>st=p);q.input.on('pointerup',p=>{if(!st)return;let x=p.x-st.x,y=p.y-st.y;if(Math.max(Math.abs(x),Math.abs(y))>20)s.next=Math.abs(x)>Math.abs(y)?(x>0?{x:1,y:0}:{x:-1,y:0}):(y>0?{x:0,y:1}:{x:0,y:-1});st=null});q.input.keyboard?.on('keydown-UP',()=>s.next={x:0,y:-1});q.input.keyboard?.on('keydown-DOWN',()=>s.next={x:0,y:1});q.input.keyboard?.on('keydown-LEFT',()=>s.next={x:-1,y:0});q.input.keyboard?.on('keydown-RIGHT',()=>s.next={x:1,y:0})},update(_,dt){if(s.end)return;s.a+=dt;if(s.a<s.speed)return;s.a=0;if(s.next.x!==-s.d.x||s.next.y!==-s.d.y)s.d=s.next;let h={x:s.body[0].x+s.d.x,y:s.body[0].y+s.d.y};if(h.x<0||h.x>=32||h.y<1||h.y>=26||s.body.some(p=>p.x===h.x&&p.y===h.y))return over('GAME OVER','Snake urildi');s.body.unshift(h);if(h.x===s.food.x&&h.y===s.food.y){scoreSet(score+10);do{s.food={x:Phaser.Math.Between(1,30),y:Phaser.Math.Between(2,24)}}while(s.body.some(p=>p.x===s.food.x&&p.y===s.food.y));s.speed=Math.max(65,s.speed-2)}else s.body.pop();s.gfx.clear();s.gfx.fillStyle(0xff4668);s.gfx.fillCircle(s.food.x*20+10,s.food.y*20+10,8);s.body.forEach((p,i)=>{s.gfx.fillStyle(i?0x2dcf88:0x66f2a5);s.gfx.fillRoundedRect(p.x*20+2,p.y*20+2,16,16,5)})}})};

games.flappy=()=>{
 const s=current={name:'flappy',pipes:[],spawn:0,passed:0};
 mount({
  create(){const q=this;s.b=q.add.circle(110,250,18,Phaser.Utils.Array.GetRandom(C));q.physics.add.existing(s.b);s.b.body.setCircle(18);q.add.text(16,12,'TAP / SPACE',{fontSize:'15px',color:'#9aa8bb'});const f=()=>s.b.body.setVelocityY(-330);q.input.on('pointerdown',f);q.input.keyboard?.on('keydown-SPACE',f);},
  update(_,dt){
   if(s.end)return;s.spawn+=dt;
   if(s.spawn>1400){s.spawn=0;const y=Phaser.Math.Between(145,350),gap=145,c=Phaser.Utils.Array.GetRandom(C);const a=qrect(this,670,y-gap/2-260,50,520,c),b=qrect(this,670,y+gap/2+260,50,520,c);s.pipes.push({a,b});this.physics.add.overlap(s.b,a,()=>over('GAME OVER','Devor tegdi'));this.physics.add.overlap(s.b,b,()=>over('GAME OVER','Devor tegdi'));}
   s.pipes.forEach(p=>{p.a.x-=3;p.b.x-=3;if(p.a.x<100&&!p.done){p.done=1;s.passed++;scoreSet(s.passed*10);}});
   if(s.b.y<0||s.b.y>520)over('GAME OVER','Maydondan chiqdi');
  }
 });
 function qrect(q,x,y,w,h,c){const r=q.add.rectangle(x,y,w,h,c);q.physics.add.existing(r,true);return r;}
};

games.memory=()=>{
 const st=current={name:'memory',level:1,used:[]};const A=['🍎','🍋','🍇','🍒','🥝','🍕','🍩','🚀','🎮','⚽','🐱','🐶','🦊','🐼','🦄','🌈','⭐','🔥','💎','👑','🎁','🌙','☀️','🎯'];level();
 function level(){
  if(st.level>5){over('MEMORY MASTER','5 level tugadi');return;}
  const p=Phaser.Utils.Array.Shuffle(A.filter(x=>!st.used.includes(x))).slice(0,st.level+3);st.used.push(...p);const cards=Phaser.Utils.Array.Shuffle(p.concat(p));let game;
  game=mount({create(){
   const q=this,open=[];let lock=false,found=0;q.add.text(16,15,`LEVEL ${st.level}`,{fontSize:'17px',color:'#67e8f9'});
   cards.forEach((v,i)=>{const cols=p.length<=4?4:6,x=80+(i%cols)*100,y=100+Math.floor(i/cols)*80,r=q.add.rectangle(x,y,70,60,0x172334).setInteractive();r.v=v;r.on('pointerdown',()=>{
    if(lock||r.open)return;r.open=true;r.setFillStyle(0x334c69);r.t=q.add.text(x,y,v,{fontSize:'26px'}).setOrigin(.5);open.push(r);if(open.length!==2)return;lock=true;const a=open[0],b=open[1];
    if(a.v===b.v){found++;scoreSet(score+20);open.length=0;lock=false;if(found===p.length){st.level++;st.t=setTimeout(()=>{try{game.destroy(true)}catch(e){};level()},600)}}
    else st.t=setTimeout(()=>{a.open=b.open=false;a.setFillStyle(0x172334);b.setFillStyle(0x172334);a.t?.destroy();b.t?.destroy();open.length=0;lock=false},650);
   });});
  }});
 }
};

games.breakout=()=>{
 const st=current={name:'breakout',level:1};level();
 function level(){
  if(st.level>6){over('BREAKOUT MASTER','6 level yakunlandi');return;}
  mount({create(){
   const q=this,rows=2+st.level;st.p=q.add.rectangle(320,488,130,16,0x63e6ff);st.ball=q.add.circle(320,450,9,0xff5572);q.add.text(16,12,`LEVEL ${st.level}`,{fontSize:'17px',color:'#9aa8bb'});
   q.physics.add.existing(st.p,true);q.physics.add.existing(st.ball);st.ball.body.setCollideWorldBounds(true);st.ball.body.setBounce(1);st.ball.body.setVelocity(220,-310);st.br=[];
   for(let y=0;y<rows;y++)for(let x=0;x<8;x++){const b=q.add.rectangle(48+x*68,55+y*24,62,19,Phaser.Utils.Array.GetRandom(C));q.physics.add.existing(b,true);st.br.push(b);q.physics.add.collider(st.ball,b,()=>{if(!b.active)return;b.disableBody(true,true);scoreSet(score+10);if(st.br.every(z=>!z.active)){st.level++;st.t=setTimeout(()=>{try{st.game.destroy(true)}catch(e){}level()},450)}});}
   q.physics.add.collider(st.ball,st.p,()=>{const h=(st.ball.x-st.p.x)/60;st.ball.body.setVelocityX(Phaser.Math.Clamp(h*380,-380,380));st.ball.body.setVelocityY(-Math.abs(st.ball.body.velocity.y));});
   const move=p=>st.p.x=Phaser.Math.Clamp(p.x,65,575);q.input.on('pointermove',move);q.input.on('pointerdown',move);
  },update(){if(!st.end&&st.ball.y>535)over('GAME OVER','To‘p tushib ketdi')}});
 }
};

games['2048']=()=>{
 const st=current={name:'2048',g:Array(16).fill(0),tiles:[]};
 mount({create(){
  const q=this; q.add.text(16,12,'SWIPE TO MOVE',{fontSize:'15px',color:'#9aa8bb'});
  for(let i=0;i<16;i++){const r=q.add.rectangle(90+(i%4)*120,120+Math.floor(i/4)*85,105,72,0x172334);r.t=q.add.text(r.x,r.y,'',{fontSize:'24px',fontStyle:'bold',color:'#fff'}).setOrigin(.5);st.tiles.push(r)}
  const add=()=>{const f=st.g.map((v,i)=>v?null:i).filter(v=>v!==null);if(f.length)st.g[Phaser.Utils.Array.GetRandom(f)]=Math.random()<.9?2:4};
  const draw=()=>st.tiles.forEach((r,i)=>r.t.setText(st.g[i]||''));
  const move=d=>{let old=st.g.join();for(let l=0;l<4;l++){let ids=[];for(let k=0;k<4;k++)ids.push(d==='l'||d==='r'?l*4+k:k*4+l);let v=ids.map(i=>st.g[i]).filter(Boolean);if(d==='r'||d==='d')v.reverse();for(let i=0;i<v.length-1;i++)if(v[i]===v[i+1]){v[i]*=2;scoreSet(score+v[i]);v.splice(i+1,1)}while(v.length<4)v.push(0);if(d==='r'||d==='d')v.reverse();ids.forEach((id,k)=>st.g[id]=v[k])}if(old!==st.g.join())add();draw();if(!st.g.some((v,i)=>!v||(i%4<3&&v===st.g[i+1])||(i<12&&v===st.g[i+4])))over('GAME OVER','Yurish qolmadi')};
  add();add();draw();let z=null;q.input.on('pointerdown',p=>z=p);q.input.on('pointerup',p=>{if(!z)return;const x=p.x-z.x,y=p.y-z.y;if(Math.max(Math.abs(x),Math.abs(y))>25)move(Math.abs(x)>Math.abs(y)?x>0?'r':'l':y>0?'d':'u');z=null});q.input.keyboard?.on('keydown-LEFT',()=>move('l'));q.input.keyboard?.on('keydown-RIGHT',()=>move('r'));q.input.keyboard?.on('keydown-UP',()=>move('u'));q.input.keyboard?.on('keydown-DOWN',()=>move('d'));
 }});
};

games.tetris=()=>{const st=current={name:'tetris'},S=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0],[1,1],[0,1]]];mount({create(){let q=this,B=Array.from({length:20},()=>Array(10).fill(0)),p,a=0;function valid(x,y,m){for(let j=0;j<m.length;j++)for(let i=0;i<m[j].length;i++)if(m[j][i]&&(x+i<0||x+i>=10||y+j>=20||(y+j>=0&&B[y+j][x+i])))return 0;return 1}function spawn(){p={m:Phaser.Utils.Array.GetRandom(S).map(r=>r.slice()),x:3,y:0,c:Phaser.Utils.Array.GetRandom(C)};if(!valid(p.x,p.y,p.m))over('GAME OVER','Tetris tugadi')}function draw(){q.children.removeAll();B.forEach((r,y)=>r.forEach((c,x)=>c&&q.add.rectangle(195+x*25,10+y*25,23,23,c)));p.m.forEach((r,y)=>r.forEach((v,x)=>v&&q.add.rectangle(195+(p.x+x)*25,10+(p.y+y)*25,23,23,p.c)));q.add.text(16,14,'SWIPE ← → ↓ • ↑ ROTATE',{fontSize:'13px',color:'#9aa8bb'})}function drop(){if(valid(p.x,p.y+1,p.m))p.y++;else{p.m.forEach((r,y)=>r.forEach((v,x)=>v&&p.y+y>=0&&(B[p.y+y][p.x+x]=p.c)));for(let y=19;y>=0;y--)if(B[y].every(Boolean)){B.splice(y,1);B.unshift(Array(10).fill(0));scoreSet(score+100);y++}spawn()}draw()}function rot(){let m=p.m[0].map((_,i)=>p.m.map(r=>r[i]).reverse());if(valid(p.x,p.y,m))p.m=m;draw()}q.add.text(16,14,'SWIPE ← → ↓ • ↑ ROTATE',{fontSize:'13px',color:'#9aa8bb'});q.input.on('pointerdown',p=>st.t=p);q.input.on('pointerup',p=>{if(!st.t)return;let x=p.x-st.t.x,y=p.y-st.t.y;if(Math.abs(x)>35)(x>0?()=>{if(valid(p.x+1,p.y,p.m))p.x++}:()=>{if(valid(p.x-1,p.y,p.m))p.x--})();else if(y>35)drop();else if(y<-35)rot();draw();st.t=null});q.input.keyboard?.on('keydown-LEFT',()=>{if(valid(p.x-1,p.y,p.m))p.x--;draw()});q.input.keyboard?.on('keydown-RIGHT',()=>{if(valid(p.x+1,p.y,p.m))p.x++;draw()});q.input.keyboard?.on('keydown-DOWN',drop);q.input.keyboard?.on('keydown-UP',rot);spawn();draw();st.u=(_,dt)=>{a+=dt;if(a>500){a=0;drop()}}},update(t,dt){st.u?.(t,dt)}})};

games.mines=()=>{
 const st=current={name:'mines'},W=8,H=8,M=10;mount({create(){
  const q=this,c=[],mines=new Set();let first=true;q.add.text(16,12,'MINES • 10 BOMBA',{fontSize:'15px',color:'#9aa8bb'});
  const neigh=i=>{const x=i%W,y=Math.floor(i/W),a=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if((dx||dy)&&X>=0&&X<W&&Y>=0&&Y<H)a.push(Y*W+X)}return a};
  const place=safe=>{while(mines.size<M){const i=Phaser.Math.Between(0,63);if(i!==safe&&!neigh(safe).includes(i))mines.add(i)}};
  const reveal=i=>{const r=c[i];if(!r||r.open||current.end)return;r.open=1;r.setFillStyle(0x2a3a50);const n=neigh(i).filter(x=>mines.has(x)).length;r.t.setText(n||'');scoreSet(score+5);if(!n)neigh(i).forEach(reveal)};
  for(let i=0;i<64;i++){const r=q.add.rectangle(95+(i%8)*62,65+Math.floor(i/8)*52,54,44,0x182335).setInteractive();r.t=q.add.text(r.x,r.y,'',{fontSize:'18px',color:'#67e8f9'}).setOrigin(.5);r.on('pointerdown',()=>{if(first){place(i);first=false}if(mines.has(i)){r.setFillStyle(0xef4444);r.t.setText('💣');over('BOOM','Mina topildi')}else reveal(i)});c.push(r)}
 }});
};

games.color=()=>{
 const st=current={name:'color',round:0};next();
 function next(){
  if(st.round>=15)return over('COLOR MASTER','15 raund tugadi');
  mount({create(){
   const q=this,target=Phaser.Utils.Array.GetRandom(C),shown=Phaser.Utils.Array.GetRandom(C);
   q.add.text(320,70,`RANGNI TOPING • ${st.round+1}/15`,{fontSize:'17px',color:'#8e9aab'}).setOrigin(.5);
   q.add.text(320,180,'COLOR',{fontSize:'58px',fontStyle:'bold',color:shown}).setOrigin(.5);
   let opts=Phaser.Utils.Array.Shuffle(C.slice()).slice(0,4);if(!opts.includes(target))opts[0]=target;
   opts.forEach((c,i)=>{const r=q.add.rectangle(180+(i%2)*280,320+Math.floor(i/2)*80,230,58,c).setInteractive();r.on('pointerdown',()=>{if(c===target)scoreSet(score+10);else scoreSet(Math.max(0,score-5));st.round++;next()})});
  }});
 }
};
