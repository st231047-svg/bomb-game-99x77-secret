// ゲームの変数
let targetNumber = 0;
let currentCount = 0;
let players = [];
let currentPlayerIndex = 0;
let playerPushCounts = {}; 

// HTMLの要素を取得
const setupScreen = document.getElementById('setup-screen');
const gameScreen = document.getElementById('game-screen');
const step1Box = document.getElementById('step1-box');
const step2Box = document.getElementById('step2-box');

const playerCountInput = document.getElementById('player-count');
const maxNumberInput = document.getElementById('max-number');
const nextToNamesBtn = document.getElementById('next-to-names-btn');
const nameInputsContainer = document.getElementById('name-inputs-container');
const backToCountBtn = document.getElementById('back-to-count-btn');
const startGameBtn = document.getElementById('start-game-btn');

const orderDisplay = document.getElementById('order-display');
const turnDisplay = document.getElementById('turn-display');
const pushBtn = document.getElementById('push-btn');
const passBtn = document.getElementById('pass-btn');
const resetBtn = document.getElementById('reset-btn');
const countDisplay = document.getElementById('count');
const messageDisplay = document.getElementById('message');
const historyList = document.getElementById('history-list'); 

const bgmVolumeSlider = document.getElementById('bgm-volume'); // ★ BGM音量スライダー

// ★ 音声ファイルを読み込む（新しいファイル名に合わせてください）
const explosionSound = new Audio('爆発1.mp3');
const clickSound = new Audio('決定ボタンを押す40.mp3'); // カチッというクリック音
const bgm = new Audio('Escort.mp3'); // BGM

// BGMの初期設定
bgm.loop = true; // ループ再生にする
bgm.volume = bgmVolumeSlider.value; // スライダーの初期値(0.3)に合わせる

// --- ★ 追加：音量スライダーを動かした時の処理 ---
bgmVolumeSlider.addEventListener('input', (e) => {
    bgm.volume = e.target.value;
});

// --- 配列をランダムにシャッフルする関数 ---
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function updateTurnDisplay() {
    turnDisplay.innerText = `今は 【 ${players[currentPlayerIndex]} 】 の番です！`;
}

function updateHistoryDisplay() {
    historyList.innerHTML = ''; 
    players.forEach(player => {
        const li = document.createElement('li');
        li.innerText = `${player} ： ${playerPushCounts[player]}回`;
        historyList.appendChild(li);
    });
}

function switchScreen(showScreen, hideScreen) {
    hideScreen.classList.remove('active');
    showScreen.classList.add('active');
}

// --- 「次へ」ボタン ---
nextToNamesBtn.addEventListener('click', () => {
    const count = parseInt(playerCountInput.value);
    const maxNum = parseInt(maxNumberInput.value);

    if (count < 2) {
        alert("2人以上で遊んでね！");
        return;
    }
    if (maxNum < 5) {
        alert("爆発の確率は5回以上にしてね！");
        return;
    }

    nameInputsContainer.innerHTML = '';
    for (let i = 1; i <= count; i++) {
        const div = document.createElement('div');
        div.className = 'name-input-row';
        div.innerHTML = `P${i}: <input type="text" class="player-name-input" placeholder="名前（P${i}）">`;
        nameInputsContainer.appendChild(div);
    }
    step1Box.style.display = 'none';
    step2Box.style.display = 'block';
});

// --- 「戻る」ボタン ---
backToCountBtn.addEventListener('click', () => {
    step2Box.style.display = 'none';
    step1Box.style.display = 'block';
});

// --- 「スタート」ボタン ---
startGameBtn.addEventListener('click', () => {
    players = [];
    playerPushCounts = {}; 
    
    const nameInputs = document.querySelectorAll('.player-name-input');
    nameInputs.forEach((input, index) => {
        let name = input.value.trim();
        if (name === '') name = `プレイヤー${index + 1}`;
        players.push(name);
        playerPushCounts[name] = 0;
    });

    shuffleArray(players);
    orderDisplay.innerText = "順番: " + players.join(" ➡️ ");

    let maxNum = parseInt(maxNumberInput.value);
    if (!maxNum || maxNum < 5) maxNum = 100; 
    
    targetNumber = Math.floor(Math.random() * maxNum) + 1;
    currentCount = 0;
    currentPlayerIndex = 0;
    
    countDisplay.innerText = currentCount;
    messageDisplay.innerText = "";
    pushBtn.disabled = false;
    passBtn.disabled = true; 
    document.body.classList.remove('explosion');
    resetBtn.style.display = 'none';

    switchScreen(gameScreen, setupScreen);
    updateTurnDisplay();
    updateHistoryDisplay(); 

    // ★ 追加：ゲームスタート時にBGMを再生する！
    bgm.play().catch(error => {
        console.log("ブラウザの制限でBGMが自動再生できませんでした", error);
    });
});

// --- 「押す！」ボタン ---
pushBtn.addEventListener('click', () => {
    currentCount++;
    countDisplay.innerText = currentCount;

    const currentPlayerName = players[currentPlayerIndex];
    playerPushCounts[currentPlayerName]++;
    updateHistoryDisplay();

    passBtn.disabled = false; 

    if (currentCount === targetNumber) {
        // 爆発の時
        document.body.classList.add('explosion');
        messageDisplay.innerText = `💥 ドカーン！！！ 💥\n【 ${currentPlayerName} 】 の負けです！`;
        
        bgm.pause(); // 爆発したらBGMを止める
        bgm.currentTime = 0;

        explosionSound.currentTime = 0;
        explosionSound.play();

        pushBtn.disabled = true;
        passBtn.disabled = true;
        resetBtn.style.display = 'inline-block';
    } else {
        // ★ 追加：爆発しなかった時（セーフの時）にクリック音を鳴らす！
        clickSound.currentTime = 0;
        clickSound.play();
    }
});

// --- 「次に渡す」ボタン ---
passBtn.addEventListener('click', () => {
    currentPlayerIndex++;
    if (currentPlayerIndex >= players.length) {
        currentPlayerIndex = 0;
    }
    updateTurnDisplay();
    passBtn.disabled = true; 
});

// --- 「選択画面に戻る」ボタン ---
resetBtn.addEventListener('click', () => {
    switchScreen(setupScreen, gameScreen);
    step2Box.style.display = 'none';
    step1Box.style.display = 'block';
    document.body.classList.remove('explosion');
});