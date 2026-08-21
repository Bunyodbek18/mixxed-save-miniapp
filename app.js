
'use strict';

const TG = window.Telegram?.WebApp;
if (TG) { TG.ready(); TG.expand(); }

const $ = s => document.querySelector(s);
const home = $('#home');
const screen = $('#game');
const box = $('#gamebox');
const scoreEl = $('#gamescore');
const xpEl = $('#xp');

let current = null;
let score = 0;
let best = Number(localStorage.mxBest || 0);
let played = Number(localStorage.mxPlayed || 0);

$('#best').textContent = best;
$('#played').textContent = played;
$('#lvl').textContent = Math.floor(best / 100) + 1;

function scoreSet(n) {
  score = Math.max(0, Math.floor(n));
  scoreEl.textContent = score;
  xpEl.textContent = score;
  if (score > best) {
    best = score;
    localStorage.mxBest = best;
    $('#best').textContent = best;
    $('#lvl').textContent = Math.floor(best / 100) + 1;
  }
}

function cleanGame() {
  if (!current) return;
  current.end = true;
  if (current.timer) clearTimeout(current.timer);
  if (current.interval) clearInterval(current.interval);
  if (current.game) {
    try { current.game.destroy(true); } catch (_) {}
  }
  current = null;
  box.innerHTML = '';
}

function gameOver(title = 'GAME OVER', sub = 'Natija saqlandi') {
  if (!current || current.end) return;
  current.end = true;
  played++;
  localStorage.mxPlayed = played;
  $('#played').textContent = played;

  const name = current.name;
  box.style.position = 'relative';
  box.insertAdjacentHTML('beforeend', `
    <div class="overlay">
      <div class="overlay-box">
        <h2>${title}</h2>
        <p>${sub}<br><b>Score: ${score}</b></p>
        <button class="primary" id="again">QAYTA O‘YNASH</button>
      </div>
    </div>
  `);
  $('#again').onclick = () => launch(name);
}

function mount(scene, physics = false, gravityY = 0) {
  const wrap = document.createElement('div');
  wrap.className = 'phaser-wrap';
  box.appendChild(wrap);

  const cfg = {
    type: Phaser.AUTO,
    width: 640,
    height: 520,
    parent: wrap,
    backgroundColor: '#070b12',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: 640,
      height: 520
    },
    render: { antialias: true, pixelArt: false },
    scene
  };

  if (physics) {
    cfg.physics = {
      default: 'arcade',
      arcade: {
        gravity: { y: gravityY },
        debug: false
      }
    };
  }

  current.game = new Phaser.Game(cfg);
}

function launch(name) {
  cleanGame();
  home.classList.remove('active');
  screen.classList.add('active');
  $('#title').textContent = name === '2048' ? '2048' : name.toUpperCase();
  scoreSet(0);

  if (games[name]) games[name]();
  else gameOver('XATO', 'O‘yin topilmadi');
}

document.addEventListener('click', e => {
  const card = e.target.closest('.card[data-game]');
  if (!card) return;
  e.preventDefault();
  launch(card.dataset.game);
});

$('#back').onclick = () => {
  cleanGame();
  screen.classList.remove('active');
  home.classList.add('active');
};

const COLORS = [
  0xff4d6d, 0xff7a00, 0xffc400, 0x62e66b, 0x20d5a2,
  0x27d9d9, 0x32a8ff, 0x4169e1, 0x7c3aed, 0xd946ef,
  0xf43f5e, 0x84cc16, 0xf97316, 0x06b6d4, 0xec4899,
  0xa855f7, 0x14b8a6, 0xeab308, 0x22c55e, 0x3b82f6
];

function label(scene, text, x=16, y=14) {
  return scene.add.text(x, y, text, {
    fontSize: '15px',
    color: '#9aa8bb',
    fontFamily: 'Arial'
  });
}

/* ---------------- SNAKE ---------------- */
const games = {};
games.snake = () => {
  const st = current = {
    name: 'snake',
    body: [{x: 10, y: 13}, {x: 9, y: 13}, {x: 8, y: 13}],
    dir: {x: 1, y: 0},
    next: {x: 1, y: 0},
    food: {x: 22, y: 13},
    acc: 0,
    speed: 115
  };

  mount({
    create() {
      const q = this;
      st.gfx = q.add.graphics();
      label(q, 'SWIPE ← ↑ ↓ →', 16, 12);

      let start = null;
      q.input.on('pointerdown', p => { start = {x: p.x, y: p.y}; });
      q.input.on('pointerup', p => {
        if (!start || st.end) return;
        const dx = p.x - start.x;
        const dy = p.y - start.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) >= 18) {
          st.next = Math.abs(dx) > Math.abs(dy)
            ? (dx > 0 ? {x:1,y:0} : {x:-1,y:0})
            : (dy > 0 ? {x:0,y:1} : {x:0,y:-1});
        }
        start = null;
      });

      q.input.keyboard?.on('keydown-UP', () => st.next={x:0,y:-1});
      q.input.keyboard?.on('keydown-DOWN', () => st.next={x:0,y:1});
      q.input.keyboard?.on('keydown-LEFT', () => st.next={x:-1,y:0});
      q.input.keyboard?.on('keydown-RIGHT', () => st.next={x:1,y:0});
    },

    update(_, dt) {
      if (st.end) return;
      st.acc += dt;
      if (st.acc < st.speed) return;
      st.acc = 0;

      if (st.next.x !== -st.dir.x || st.next.y !== -st.dir.y) st.dir = st.next;

      const head = {
        x: st.body[0].x + st.dir.x,
        y: st.body[0].y + st.dir.y
      };

      if (
        head.x < 0 || head.x >= 32 || head.y < 2 || head.y >= 26 ||
        st.body.some(p => p.x === head.x && p.y === head.y)
      ) {
        return gameOver('GAME OVER', 'Snake urildi');
      }

      st.body.unshift(head);

      if (head.x === st.food.x && head.y === st.food.y) {
        scoreSet(score + 10);
        do {
          st.food = {
            x: Phaser.Math.Between(1, 30),
            y: Phaser.Math.Between(3, 24)
          };
        } while (st.body.some(p => p.x === st.food.x && p.y === st.food.y));
        st.speed = Math.max(65, st.speed - 2);
      } else {
        st.body.pop();
      }

      st.gfx.clear();

      // food
      st.gfx.fillStyle(0xff496c, 1);
      st.gfx.fillCircle(st.food.x*20+10, st.food.y*20+10, 8);

      // snake with head + eyes
      st.body.forEach((p, i) => {
        st.gfx.fillStyle(i === 0 ? 0x7cf5a8 : 0x2dcc82, 1);
        st.gfx.fillRoundedRect(p.x*20+2, p.y*20+2, 16, 16, 6);
      });

      const h = st.body[0];
      st.gfx.fillStyle(0x0b1720, 1);
      const ex = st.dir.x !== 0 ? 5 : 4;
      const ey = st.dir.y !== 0 ? 5 : 4;
      st.gfx.fillCircle(h.x*20+10+ex, h.y*20+10+ey, 2);
      st.gfx.fillCircle(h.x*20+10-ex, h.y*20+10-ey, 2);
    }
  });
};

/* ---------------- FLAPPY ---------------- */
games.flappy = () => {
  const st = current = {
    name: 'flappy',
    y: 260,
    vy: 0,
    gravity: 920,
    jump: -330,
    spawn: 0,
    pipes: [],
    passed: 0,
    birdColor: Phaser.Utils.Array.GetRandom(COLORS),
    end: false
  };

  mount({
    create() {
      const q = this;
      st.gfx = q.add.graphics();
      st.bird = q.add.circle(115, st.y, 18, st.birdColor);
      label(q, 'TAP / SWIPE UP / SPACE', 16, 12);

      q.input.on('pointerdown', () => {
        if (!st.end) st.vy = st.jump;
      });
      q.input.keyboard?.on('keydown-SPACE', () => {
        if (!st.end) st.vy = st.jump;
      });
    },

    update(_, dt) {
      if (st.end) return;
      const d = Math.min(dt, 32) / 1000;

      st.vy += st.gravity * d;
      st.y += st.vy * d;
      st.bird.y = st.y;

      st.spawn += dt;
      if (st.spawn >= 1450) {
        st.spawn = 0;
        const gap = 155;
        const center = Phaser.Math.Between(135, 370);
        const color = Phaser.Utils.Array.GetRandom(COLORS);

        st.pipes.push({
          x: 680,
          w: 58,
          gapTop: center - gap/2,
          gapBottom: center + gap/2,
          color,
          passed: false
        });
      }

      st.gfx.clear();

      for (const p of st.pipes) {
        p.x -= 240 * d;

        st.gfx.fillStyle(p.color, 1);
        st.gfx.fillRoundedRect(p.x, 0, p.w, p.gapTop, 9);
        st.gfx.fillRoundedRect(p.x, p.gapBottom, p.w, 520-p.gapBottom, 9);

        st.gfx.fillStyle(0xffffff, 0.15);
        st.gfx.fillRect(p.x+8, 0, 6, p.gapTop);
        st.gfx.fillRect(p.x+8, p.gapBottom, 6, 520-p.gapBottom);

        const hitX = 115 + 17 > p.x && 115 - 17 < p.x+p.w;
        const hitY = st.y - 17 < p.gapTop || st.y + 17 > p.gapBottom;
        if (hitX && hitY) return gameOver('GAME OVER', 'Devor tegdi');

        if (!p.passed && p.x+p.w < 115) {
          p.passed = true;
          st.passed++;
          scoreSet(st.passed * 10);
        }
      }

      st.pipes = st.pipes.filter(p => p.x + p.w > -20);

      if (st.y < 0 || st.y > 520) gameOver('GAME OVER', 'Maydondan chiqdingiz');
    }
  });
};

/* ---------------- MEMORY ---------------- */
games.memory = () => {
  const all = [
    '🍎','🍋','🍇','🍒','🥝','🍕','🍩','🚀','🎮','⚽','🐱','🐶',
    '🦊','🐼','🦄','🌈','⭐','🔥','💎','👑','🎁','🌙','☀️','🎯',
    '🍔','🍓','🍉','🥑','🐸','🐵','🦁','🐯','🐨','🐼','🦋','🐝',
    '🌻','🌹','🍀','⚡','🎲','🎧','🎸','🚗','✈️','🚀','🏀','🏆',
    '💡','🔮','🛸','🎃','🍪','🍫','🥤','🍭','🧸','🪐','🌟','💫'
  ];

  const st = current = {
    name: 'memory',
    level: 1,
    used: [],
    locked: false
  };

  function startLevel() {
    if (st.level > 5) {
      gameOver('MEMORY MASTER', '5 level yakunlandi');
      return;
    }

    // 4x4, 5x5, 6x6, 7x7, 8x8
    const size = st.level + 3;
    const total = size * size;
    const pairCount = Math.floor(total / 2);

    const available = all.filter(x => !st.used.includes(x));
    Phaser.Utils.Array.Shuffle(available);
    const chosen = available.slice(0, pairCount);
    st.used.push(...chosen);

    // Odd grids have one Joker in the center.
    const values = Phaser.Utils.Array.Shuffle(
      chosen.concat(chosen).concat(total % 2 ? ['⭐'] : [])
    );

    mount({
      create() {
        const q = this;
        const cols = size;
        const cell = Math.min(70, Math.floor(600 / size));
        const boardW = cols * cell;
        const startX = (640-boardW)/2 + cell/2;
        const startY = 70 + cell/2;

        q.add.text(16, 12, `LEVEL ${st.level} • ${size}×${size}`, {
          fontSize:'17px', color:'#67e8f9', fontStyle:'bold'
        });

        const cards = [];
        let open = [];
        let found = 0;

        values.forEach((value, i) => {
          const x = startX + (i % cols) * cell;
          const y = startY + Math.floor(i / cols) * cell;

          const card = q.add.rectangle(x, y, cell-5, cell-5, 0x172334)
            .setStrokeStyle(1, 0x33455d)
            .setInteractive({useHandCursor:false});

          const txt = q.add.text(x, y, '', {
            fontSize: Math.max(16, Math.floor(cell*0.38))+'px'
          }).setOrigin(.5).setVisible(false);

          const item = {card, txt, value, open:false, matched:false};
          cards.push(item);

          card.on('pointerdown', () => {
            if (st.end || st.locked || item.open || item.matched) return;

            item.open = true;
            card.setFillStyle(0x304969);
            txt.setText(value).setVisible(true);
            open.push(item);

            if (open.length < 2) return;

            st.locked = true;
            const [a,b] = open;

            if (a.value === b.value || a.value === '⭐' || b.value === '⭐') {
              a.matched = b.matched = true;
              found += 2;
              scoreSet(score + 20);
              open = [];
              st.locked = false;

              if (found >= total) {
                st.level++;
                st.timer = setTimeout(() => {
                  if (!current || current.end) return;
                  if (current.game) {
                    try { current.game.destroy(true); } catch (_) {}
                  }
                  box.innerHTML = '';
                  startLevel();
                }, 700);
              }
            } else {
              st.timer = setTimeout(() => {
                if (!current || current.end) return;
                a.open = b.open = false;
                a.card.setFillStyle(0x172334);
                b.card.setFillStyle(0x172334);
                a.txt.setVisible(false);
                b.txt.setVisible(false);
                open = [];
                st.locked = false;
              }, 650);
            }
          });
        });
      }
    });
  }

  startLevel();
};

/* ---------------- BREAKOUT ---------------- */
games.breakout = () => {
  const st = current = {name:'breakout', level:1, bricks:[]};

  function startLevel() {
    if (st.level > 6) {
      gameOver('BREAKOUT MASTER', '6 level yakunlandi');
      return;
    }

    mount({
      create() {
        const q = this;
        const rows = 3 + st.level;
        const cols = 9;

        st.paddle = q.add.rectangle(320, 480, 125, 18, 0x63e6ff);
        st.ball = q.add.circle(320, 430, 9, 0xff5572);
        st.bricks = [];

        q.physics.add.existing(st.paddle, true);
        q.physics.add.existing(st.ball);
        st.ball.body.setCircle(9);
        st.ball.body.setCollideWorldBounds(true, true);
        st.ball.body.setBounce(1, 1);
        st.ball.body.setVelocity(
          Phaser.Math.Between(-180,180),
          -330
        );

        q.add.text(16, 12, `LEVEL ${st.level}`, {
          fontSize:'17px', color:'#67e8f9', fontStyle:'bold'
        });

        for (let y=0; y<rows; y++) {
          for (let x=0; x<cols; x++) {
            const bw = 59;
            const bh = 21;
            const bx = 28 + x*65;
            const by = 55 + y*25;
            const brick = q.add.rectangle(bx+bw/2, by+bh/2, bw, bh,
              COLORS[(x+y*3+st.level)%COLORS.length]);
            q.physics.add.existing(brick, true);
            st.bricks.push(brick);

            q.physics.add.collider(st.ball, brick, () => {
              if (!brick.active || st.end) return;
              brick.disableBody(true, true);
              scoreSet(score + 10);

              if (st.bricks.every(b => !b.active)) {
                st.level++;
                st.timer = setTimeout(() => {
                  if (!current || current.end) return;
                  try { current.game.destroy(true); } catch (_) {}
                  box.innerHTML = '';
                  startLevel();
                }, 500);
              }
            });
          }
        }

        q.physics.add.collider(st.ball, st.paddle, () => {
          const offset = (st.ball.x - st.paddle.x) / (st.paddle.width/2);
          const speed = Math.max(320, st.ball.body.velocity.length());
          st.ball.body.setVelocityX(Phaser.Math.Clamp(offset * 360, -380, 380));
          st.ball.body.setVelocityY(-Math.max(260, Math.abs(speed * 0.78)));
        });

        const move = p => {
          st.paddle.x = Phaser.Math.Clamp(p.x, 65, 575);
          st.paddle.body.updateFromGameObject();
        };
        q.input.on('pointermove', move);
        q.input.on('pointerdown', move);
      },

      update() {
        if (!st.ball || st.end) return;
        if (st.ball.y > 535) gameOver('GAME OVER', 'To‘p tushib ketdi');
      }
    }, true, 0);
  }

  startLevel();
};

/* ---------------- 2048 ---------------- */
games['2048'] = () => {
  const st = current = {name:'2048', g:Array(16).fill(0), tiles:[]};

  mount({
    create() {
      const q = this;
      label(q, 'SWIPE TO MOVE', 16, 12);

      const size = 105;
      for (let i=0; i<16; i++) {
        const x = 50 + (i%4)*135;
        const y = 105 + Math.floor(i/4)*92;
        const r = q.add.rectangle(x, y, size, 72, 0x172334)
          .setStrokeStyle(1, 0x2d3d53);
        r.t = q.add.text(x, y, '', {
          fontSize:'25px', fontStyle:'bold', color:'#fff'
        }).setOrigin(.5);
        st.tiles.push(r);
      }

      const add = () => {
        const empty = st.g.map((v,i)=>v===0?i:-1).filter(i=>i>=0);
        if (empty.length) st.g[Phaser.Utils.Array.GetRandom(empty)] = Math.random()<.9?2:4;
      };

      const draw = () => st.tiles.forEach((r,i) => {
        r.t.setText(st.g[i] ? String(st.g[i]) : '');
      });

      const move = dir => {
        const before = st.g.join(',');
        for (let line=0; line<4; line++) {
          const ids=[];
          for (let k=0;k<4;k++) ids.push(
            dir==='l'||dir==='r' ? line*4+k : k*4+line
          );

          let vals=ids.map(i=>st.g[i]).filter(Boolean);
          if (dir==='r'||dir==='d') vals.reverse();

          for(let i=0;i<vals.length-1;i++){
            if(vals[i]===vals[i+1]){
              vals[i]*=2;
              scoreSet(score+vals[i]);
              vals.splice(i+1,1);
            }
          }
          while(vals.length<4) vals.push(0);
          if(dir==='r'||dir==='d') vals.reverse();
          ids.forEach((id,k)=>st.g[id]=vals[k]);
        }

        if(before!==st.g.join(',')) add();
        draw();

        const can = st.g.some((v,i)=>
          !v ||
          (i%4<3 && v===st.g[i+1]) ||
          (i<12 && v===st.g[i+4])
        );
        if(!can) gameOver('GAME OVER','Yurish qolmadi');
      };

      let start=null;
      q.input.on('pointerdown', p => {start={x:p.x,y:p.y};});
      q.input.on('pointerup', p => {
        if(!start) return;
        const dx=p.x-start.x, dy=p.y-start.y;
        if(Math.max(Math.abs(dx),Math.abs(dy))>25) {
          move(Math.abs(dx)>Math.abs(dy) ? (dx>0?'r':'l') : (dy>0?'d':'u'));
        }
        start=null;
      });

      q.input.keyboard?.on('keydown-LEFT',()=>move('l'));
      q.input.keyboard?.on('keydown-RIGHT',()=>move('r'));
      q.input.keyboard?.on('keydown-UP',()=>move('u'));
      q.input.keyboard?.on('keydown-DOWN',()=>move('d'));

      add(); add(); draw();
    }
  });
};

/* ---------------- TETRIS ---------------- */
games.tetris = () => {
  const shapes = [
    [[1,1,1,1]],
    [[1,1],[1,1]],
    [[0,1,0],[1,1,1]],
    [[1,0],[1,1],[0,1]],
    [[0,1],[1,1],[1,0]],
    [[1,1,1],[1,0,0]],
    [[1,1,1],[0,0,1]]
  ];

  const st = current = {name:'tetris'};

  mount({
    create() {
      const q=this;
      const board=Array.from({length:20},()=>Array(10).fill(0));
      let piece=null, dropAcc=0;

      function valid(x,y,m) {
        for(let r=0;r<m.length;r++) for(let c=0;c<m[r].length;c++) {
          if(!m[r][c]) continue;
          const xx=x+c, yy=y+r;
          if(xx<0||xx>=10||yy>=20) return false;
          if(yy>=0&&board[yy][xx]) return false;
        }
        return true;
      }

      function spawn() {
        piece={
          m: Phaser.Utils.Array.GetRandom(shapes).map(r=>r.slice()),
          x:3, y:0,
          color:Phaser.Utils.Array.GetRandom(COLORS)
        };
        if(!valid(piece.x,piece.y,piece.m)) gameOver('GAME OVER','Tetris tugadi');
      }

      function rotate() {
        const m=piece.m[0].map((_,i)=>piece.m.map(r=>r[i]).reverse());
        if(valid(piece.x,piece.y,m)) piece.m=m;
        draw();
      }

      function drop() {
        if(valid(piece.x,piece.y+1,piece.m)) piece.y++;
        else {
          piece.m.forEach((r,yy)=>r.forEach((v,xx)=>{
            if(v&&piece.y+yy>=0) board[piece.y+yy][piece.x+xx]=piece.color;
          }));

          for(let y=19;y>=0;y--) {
            if(board[y].every(Boolean)) {
              board.splice(y,1);
              board.unshift(Array(10).fill(0));
              scoreSet(score+100);
              y++;
            }
          }
          spawn();
        }
        draw();
      }

      function draw() {
        q.children.removeAll(true);
        q.add.text(16,14,'SWIPE ← → ↓ • ↑ ROTATE',{
          fontSize:'13px',color:'#9aa8bb'
        });

        board.forEach((row,y)=>row.forEach((c,x)=>{
          if(c) q.add.rectangle(195+x*25,10+y*25,23,23,c);
        }));

        if(piece) piece.m.forEach((row,y)=>row.forEach((v,x)=>{
          if(v) q.add.rectangle(
            195+(piece.x+x)*25,
            10+(piece.y+y)*25,
            23,23,piece.color
          );
        }));
      }

      q.input.keyboard?.on('keydown-LEFT',()=>{
        if(valid(piece.x-1,piece.y,piece.m)) piece.x--;
        draw();
      });
      q.input.keyboard?.on('keydown-RIGHT',()=>{
        if(valid(piece.x+1,piece.y,piece.m)) piece.x++;
        draw();
      });
      q.input.keyboard?.on('keydown-DOWN',drop);
      q.input.keyboard?.on('keydown-UP',rotate);

      let start=null;
      q.input.on('pointerdown',p=>start={x:p.x,y:p.y});
      q.input.on('pointerup',p=>{
        if(!start)return;
        const dx=p.x-start.x,dy=p.y-start.y;
        if(Math.max(Math.abs(dx),Math.abs(dy))>25) {
          if(Math.abs(dx)>Math.abs(dy)) {
            if(dx>0&&valid(piece.x+1,piece.y,piece.m))piece.x++;
            if(dx<0&&valid(piece.x-1,piece.y,piece.m))piece.x--;
          } else if(dy>0) drop();
          else rotate();
          draw();
        }
        start=null;
      });

      spawn();
      draw();

      st.tick=(dt)=>{
        dropAcc+=dt;
        if(dropAcc>650){dropAcc=0;drop();}
      };
    },

    update(_,dt) {
      if(!st.end && st.tick) st.tick(dt);
    }
  });
};

/* ---------------- DODGE / NEW GAME ---------------- */
games.dodge = () => {
  const st = current = {
    name:'dodge',
    x:320,
    spawn:0,
    objects:[],
    speed:210
  };

  mount({
    create() {
      const q=this;
      st.gfx=q.add.graphics();
      st.player=q.add.circle(320,470,20,0x55d6ff);
      label(q,'SWIPE ← → • yoki barmoq bilan',16,12);

      const move = p => {
        st.x = Phaser.Math.Clamp(p.x, 25, 615);
        st.player.x = st.x;
      };
      q.input.on('pointermove',move);
      q.input.on('pointerdown',move);
      q.input.keyboard?.on('keydown-LEFT',()=>st.x=Math.max(25,st.x-35));
      q.input.keyboard?.on('keydown-RIGHT',()=>st.x=Math.min(615,st.x+35));
    },

    update(_,dt) {
      if(st.end)return;
      const d=Math.min(dt,32)/1000;
      st.spawn+=dt;

      if(st.spawn>500) {
        st.spawn=0;
        st.objects.push({
          x:Phaser.Math.Between(25,615),
          y:-25,
          r:Phaser.Math.Between(10,22),
          color:Phaser.Utils.Array.GetRandom(COLORS)
        });
      }

      st.gfx.clear();
      st.objects.forEach(o=>{
        o.y+=st.speed*d;
        st.gfx.fillStyle(o.color,1);
        st.gfx.fillCircle(o.x,o.y,o.r);
      });

      for(const o of st.objects) {
        if(Math.hypot(o.x-st.player.x,o.y-st.player.y)<o.r+17) {
          return gameOver('GAME OVER','Meteor urildi');
        }
      }

      st.objects=st.objects.filter(o=>o.y<545);
      st.speed+=7*d;
      scoreSet(score+Math.floor(d*10));
    }
  });
};


/* ---------------- COLOR RUSH ---------------- */
games.color = () => {
  const st = current = {
    name:'color',
    round:0,
    time:0,
    answer:null,
    scene:null
  };

  const palette = [
    {name:'QIZIL',color:0xef4444},
    {name:'KO‘K',color:0x3b82f6},
    {name:'YASHIL',color:0x22c55e},
    {name:'SARIQ',color:0xeab308},
    {name:'BINAFSHA',color:0x8b5cf6},
    {name:'PUSHTI',color:0xec4899},
    {name:'ZANGORI',color:0x06b6d4},
    {name:'TO‘Q SARIQ',color:0xf97316}
  ];

  mount({
    create() {
      const q=this;
      st.scene=q;
      st.question=q.add.text(320,70,'',{
        fontSize:'23px',fontStyle:'bold',color:'#fff',
        align:'center',wordWrap:{width:600}
      }).setOrigin(.5);

      st.swatch=q.add.rectangle(320,165,180,100,0xffffff)
        .setStrokeStyle(2,0x33455d);

      st.timerText=q.add.text(320,240,'',{
        fontSize:'17px',color:'#9aa8bb'
      }).setOrigin(.5);

      startRound();
    },

    update(_,dt) {
      if(st.end)return;
      st.time-=dt;
      st.timerText.setText(`Vaqt: ${Math.max(0,st.time/1000).toFixed(1)} s`);
      if(st.time<=0) gameOver('GAME OVER','Vaqt tugadi');
    }
  });

  function startRound() {
    if(!current || current.end)return;

    st.round++;
    st.time=Math.max(1200,3200-st.round*100);
    const answer=Phaser.Utils.Array.GetRandom(palette);
    st.answer=answer;

    st.question.setText(`Qaysi rang?  ${answer.name}`);
    st.swatch.setFillStyle(answer.color);

    // Clear previous answer buttons.
    st.scene.children.list
      .filter(o=>o.getData && o.getData('colorChoice'))
      .forEach(o=>{
        const txt=o.getData('colorText');
        o.destroy();
        if(txt)txt.destroy();
      });

    let choices=Phaser.Utils.Array.Shuffle(palette.slice()).slice(0,4);
    if(!choices.some(c=>c.name===answer.name)) choices[0]=answer;
    choices=Phaser.Utils.Array.Shuffle(choices);

    choices.forEach((c,i)=>{
      const x=155+(i%2)*170;
      const y=315+Math.floor(i/2)*80;

      const r=st.scene.add.rectangle(x,y,145,58,c.color)
        .setInteractive();
      r.setData('colorChoice',true);

      const t=st.scene.add.text(x,y,c.name,{
        fontSize:'15px',fontStyle:'bold',color:'#fff',
        align:'center',wordWrap:{width:130}
      }).setOrigin(.5);
      r.setData('colorText',t);

      r.on('pointerdown',()=>{
        if(st.end)return;

        if(c.name===st.answer.name) {
          scoreSet(score+10+Math.max(0,Math.floor(st.time/300)));
          startRound();
        } else {
          gameOver('GAME OVER','Noto‘g‘ri rang');
        }
      });
    });
  }
};
