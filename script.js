const game = document.getElementById("game");
const player = document.getElementById("player");
const scoreBox = document.getElementById("scoreBox");
const livesBox = document.getElementById("livesBox");
const boostBox = document.getElementById("boostBox");


const startBox = document.getElementById("startBox");
const endBox = document.getElementById("endBox");
const endScore = document.getElementById("endScore");



const startBtn = document.getElementById("startBtn");
const againBtn = document.getElementById("againBtn");
const soundBtn = document.getElementById("soundBtn");

let playerX = window.innerWidth / 2;
let score = 0;
let lives = 3;
let speed = 5;
let isRun = false;
let isBoost = false;
let isSound = true;



let spawnLoop = null;
let musicLoop = null;
let boostStop = null;
let audio = null;

function playSound(freq, time) {
    if (!isSound) return;
    if (!audio) {
        audio = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = "triangle";
    osc.frequency.value = freq;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + time);
}



function startMusic() {
    clearInterval(musicLoop);
    const notes = [523, 659, 784, 659, 587, 698, 880, 784];
    let step = 0;
    musicLoop = setInterval(() => {
        if (!isRun || !isSound) return;
        playSound(notes[step], 0.16);
        step = (step + 1) % notes.length;
    }, 380);
}

soundBtn.addEventListener("click", () => {
    isSound = !isSound;
    soundBtn.textContent = isSound ? "Ton an" : "Ton aus";
});

function setPlayerPos(clientX) {
    if (!isRun) return;
    const rect = game.getBoundingClientRect();
    playerX = clientX - rect.left;

    const maxX = game.offsetWidth - player.offsetWidth;
    let x = playerX - player.offsetWidth / 2;

    if (x < 0) x = 0;
    if (x > maxX) x = maxX;

    player.style.left = x + "px";
}

game.addEventListener("touchmove", (event) => {
    setPlayerPos(event.touches[0].clientX);
});

game.addEventListener("mousemove", (event) => {
    setPlayerPos(event.clientX);
});

function startGame() {
    score = 0;
    lives = 3;
    speed = 5;
    isRun = true;

    isBoost = false;

    scoreBox.textContent = "Punkte: " + score;
    livesBox.textContent = "Leben: " + lives;
    boostBox.classList.add("hide");
    startBox.classList.add("hide");
    endBox.classList.add("hide");

    player.style.left = (game.offsetWidth - player.offsetWidth) / 2 + "px";

    clearInterval(spawnLoop);
    spawnLoop = setInterval(spawnItem, 1000);
    startMusic();
}

function spawnItem() {
    if (!isRun) return;



    const item = document.createElement("div");
    item.classList.add("item");

    const rand = Math.random();
    let type = "donut";

    if (rand < 0.22) {
        type = "broc";
        item.classList.add("brocItem");
    } else if (rand < 0.37) {
        type = "cake";
        item.classList.add("cakeItem");
    } else if (rand < 0.47) {
        type = "star";
        item.classList.add("starItem");
    } else {
        type = "donut";
        item.classList.add("donutItem");
    }

    item.style.left = Math.random() * (game.offsetWidth - 50) + "px";
    item.style.top = "-50px";
    game.appendChild(item);
    moveItem(item, type);
}

function moveItem(item, type) {
    let y = -50;
    const itemSpeed = speed;

    const interval = setInterval(() => {
        if (!isRun) {
            item.remove();
            clearInterval(interval);
            return;
        }

        y += itemSpeed;
        item.style.top = y + "px";

        const itemRect = item.getBoundingClientRect();
        const playerRect = player.getBoundingClientRect();

        if (
            itemRect.left < playerRect.right &&
            itemRect.right > playerRect.left &&
            itemRect.top < playerRect.bottom &&
            itemRect.bottom > playerRect.top
        ) {
            catchItem(type);
            item.remove();
            clearInterval(interval);
            return;
        }

        if (y > game.offsetHeight) {
            if (type === "donut" || type === "cake") {
                hitLife();
            }
            item.remove();
            clearInterval(interval);
        }
    }, 20);
}

function catchItem(type) {
    player.classList.add("bigPop");
    setTimeout(() => player.classList.remove("bigPop"), 120);

    if (type === "broc") {
        playSound(180, 0.25);
        hitLife();
        return;
    }

    if (type === "star") {
        playSound(980, 0.25);
        isBoost = true;
        boostBox.classList.remove("hide");
        clearTimeout(boostStop);
        boostStop = setTimeout(() => {
            isBoost = false;
            boostBox.classList.add("hide");
        }, 5000);
        return;
    }

    let add = type === "cake" ? 3 : 1;
    if (isBoost) add = add * 2;

    score += add;
    scoreBox.textContent = "Punkte: " + score;
    playSound(740, 0.12);

    speed = 5 + Math.floor(score / 5);
}

function hitLife() {
    lives -= 1;
    livesBox.textContent = "Leben: " + lives;

    if (lives <= 0) {
        isRun = false;
        clearInterval(spawnLoop);
        clearInterval(musicLoop);
        playSound(220, 0.4);
        endScore.textContent = "Deine Punkte: " + score;
        endBox.classList.remove("hide");
    }
}

startBtn.addEventListener("click", startGame);
againBtn.addEventListener("click", startGame);

/*auch hier habe ich ein paar mal KI verwendet, für das 2x punkte system und ein paar mal bei algorythmischen Denkfehlern.*/