// ACESSO AO DOM
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreVal = document.getElementById('score-val');
const livesVal = document.getElementById('lives-val');
const levelVal = document.getElementById('level-val');
const specialCharge = document.getElementById('special-charge');
const menuScreen = document.getElementById('menu-screen');

// CONFIGURAÇÕES
const CONFIG = {
    PLAYER_SPEED: 400,
    BULLET_SPEED: 700,
    ENEMY_BASE_SPEED: 180,
    PARTICLE_COUNT: 15
};

// ESTADO DO JOGO
let gameState = 'MENU';
let score = 0;
let lives = 3;
let currentWave = 1;
let lastTime = 0;
let enemies = [];
let bullets = [];
let particles = [];
let player = {
    x: 0,
    y: 0,
    w: 40,
    h: 40,
    vx: 0,
    vy: 0,
    special: 100
};

// INICIALIZAÇÃO
function init() {
    resize();
    player.x = canvas.width / 2 - 20;
    player.y = canvas.height - 100;
    
    // Controles Touch/Clique
    setupControls();
    
    requestAnimationFrame(gameLoop);
}

function resize() {
    const wrapper = document.getElementById('game-wrapper');
    canvas.width = wrapper.clientWidth;
    canvas.height = wrapper.clientHeight;
}

function setupControls() {
    document.getElementById('start-btn').onclick = () => {
        menuScreen.classList.add('hidden');
        gameState = 'PLAYING';
    };

    // D-PAD
    const btns = {
        'btn-up': {y: -1}, 'btn-down': {y: 1},
        'btn-left': {x: -1}, 'btn-right': {x: 1}
    };

    Object.keys(btns).forEach(id => {
        const el = document.getElementById(id);
        el.ontouchstart = (e) => { e.preventDefault(); if(btns[id].x) player.vx = btns[id].x; if(btns[id].y) player.vy = btns[id].y; };
        el.ontouchend = () => { player.vx = 0; player.vy = 0; };
        el.onmousedown = () => { if(btns[id].x) player.vx = btns[id].x; if(btns[id].y) player.vy = btns[id].y; };
        el.onmouseup = () => { player.vx = 0; player.vy = 0; };
    });

    // TIRO
    document.getElementById('btn-shoot').onclick = spawnBullet;
}

function spawnBullet() {
    bullets.push({x: player.x + 18, y: player.y, v: -CONFIG.BULLET_SPEED});
}

function spawnEnemy() {
    if (Math.random() < 0.03 + (currentWave * 0.01)) {
        enemies.push({
            x: Math.random() * (canvas.width - 30),
            y: -30,
            v: CONFIG.ENEMY_BASE_SPEED + (currentWave * 10),
            hp: 1
        });
    }
}

function update(dt) {
    if (gameState !== 'PLAYING') return;

    // Mover Player
    player.x += player.vx * CONFIG.PLAYER_SPEED * dt;
    player.y += player.vy * CONFIG.PLAYER_SPEED * dt;

    // Limites da tela
    player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));
    player.y = Math.max(0, Math.min(canvas.height - player.h, player.y));

    // Gerar Inimigos
    spawnEnemy();

    // Mover Inimigos e Colisão
    enemies.forEach((en, i) => {
        en.y += en.v * dt;
        if (en.y > canvas.height) enemies.splice(i, 1);
        
        // Colisão com Player
        if (en.x < player.x + player.w && en.x + 30 > player.x && en.y < player.y + player.h && en.y + 30 > player.y) {
            enemies.splice(i, 1);
            lives--;
            livesVal.innerText = "❤".repeat(lives);
            if(lives <= 0) location.reload();
        }
    });

    // Mover Tiros
    bullets.forEach((b, i) => {
        b.y += b.v * dt;
        if (b.y < 0) bullets.splice(i, 1);

        // Colisão Tiro x Inimigo
        enemies.forEach((en, j) => {
            if (b.x < en.x + 30 && b.x + 5 > en.x && b.y < en.y + 30 && b.y + 5 > en.y) {
                enemies.splice(j, 1);
                bullets.splice(i, 1);
                score += 100;
                scoreVal.innerText = score.toString().padStart(6, '0');
            }
        });
    });
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Nave (Triângulo Neon)
    ctx.strokeStyle = '#00f2ff';
    ctx.lineWidth = 3;
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#00f2ff';
    ctx.beginPath();
    ctx.moveTo(player.x + 20, player.y);
    ctx.lineTo(player.x, player.y + 40);
    ctx.lineTo(player.x + 40, player.y + 40);
    ctx.closePath();
    ctx.stroke();

    // Inimigos
    ctx.strokeStyle = '#ff007a';
    ctx.shadowColor = '#ff007a';
    enemies.forEach(en => {
        ctx.strokeRect(en.x, en.y, 30, 30);
    });

    // Tiros
    ctx.fillStyle = '#39ff14';
    ctx.shadowColor = '#39ff14';
    bullets.forEach(b => {
        ctx.fillRect(b.x, b.y, 4, 15);
    });
}

function gameLoop(time) {
    const dt = (time - lastTime) / 1000;
    lastTime = time;
    update(dt || 0);
    draw();
    requestAnimationFrame(gameLoop);
}

init();
