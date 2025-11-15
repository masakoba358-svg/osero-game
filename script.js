// --- 定数と変数の設定 ---
const BOARD_SIZE = 8;
const EMPTY = 0;
const BLACK = 1;
const WHITE = 2;
let currentPlayer = BLACK;
let board = []; // 盤面の状態を保持する配列
const container = document.getElementById('game-container');
const statusText = document.getElementById('current-player');
const scoreBlack = document.getElementById('score-black');
const scoreWhite = document.getElementById('score-white');

// 8方向の定義 (dx, dy)
const directions = [
    [0, 1], [0, -1], [1, 0], [-1, 0], // 縦・横
    [1, 1], [1, -1], [-1, 1], [-1, -1] // 斜め
];

// --- ゲームの初期化 ---
function initializeBoard() {
    // 8x8の配列を0 (EMPTY)で初期化
    board = Array(BOARD_SIZE).fill(0).map(() => Array(BOARD_SIZE).fill(EMPTY));
    
    // 初期配置 (中央4マス)
    board[3][3] = WHITE; // (3, 3) 白
    board[3][4] = BLACK; // (3, 4) 黒
    board[4][3] = BLACK; // (4, 3) 黒
    board[4][4] = WHITE; // (4, 4) 白
}

// --- 盤面のHTML要素を生成/更新 ---
function renderBoard() {
    container.innerHTML = ''; // 既存の要素をクリア
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = r;
            cell.dataset.col = c;
            cell.addEventListener('click', () => handleCellClick(r, c));

            // 石があれば描画
            if (board[r][c] !== EMPTY) {
                const stone = document.createElement('div');
                stone.className = 'stone ' + (board[r][c] === BLACK ? 'black' : 'white');
                cell.appendChild(stone);
            }
            container.appendChild(cell);
        }
    }
}

// --- ロジック: 石を置いたときにひっくり返る石を探す ---
function getFlippableStones(r, c, player) {
    if (board[r][c] !== EMPTY) return []; // 既に石がある場合は置けない

    const opponent = player === BLACK ? WHITE : BLACK;
    let flippable = [];

    // 8方向をチェック
    for (const [dr, dc] of directions) {
        let currentR = r + dr;
        let currentC = c + dc;
        let line = []; // この方向でひっくり返せる石の候補

        while (currentR >= 0 && currentR < BOARD_SIZE && currentC >= 0 && currentC < BOARD_SIZE) {
            const currentStone = board[currentR][currentC];
            
            if (currentStone === EMPTY) {
                // 空きマスに当たったら終了
                break;
            } else if (currentStone === opponent) {
                // 相手の石を見つけたら候補に追加して、さらに奥へ
                line.push({ r: currentR, c: currentC });
            } else if (currentStone === player) {
                // 自分の石に当たったら、間にあった候補をひっくり返す確定リストに追加
                flippable = flippable.concat(line);
                break;
            }
            
            currentR += dr;
            currentC += dc;
        }
    }

    return flippable;
}

// --- ロジック: 石を置く処理 ---
function placeStone(r, c, player, flippable) {
    board[r][c] = player; // 石を置く
    
    // ひっくり返す処理
    for (const { r: fr, c: fc } of flippable) {
        board[fr][fc] = player;
    }
}

// --- クリック時の処理 ---
function handleCellClick(r, c) {
    const flippable = getFlippableStones(r, c, currentPlayer);

    if (flippable.length > 0) {
        // ひっくり返せる石がある場合のみ、石を置き、ターンを交代する
        placeStone(r, c, currentPlayer, flippable);
        
        // ターン交代
        currentPlayer = currentPlayer === BLACK ? WHITE : BLACK;
        
        updateGameStatus();
        renderBoard();
    } else {
        //alert('そこには置けません！'); // デバッグ用
    }
}

// --- スコアとステータスの更新 ---
function updateGameStatus() {
    let countBlack = 0;
    let countWhite = 0;

    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            if (board[r][c] === BLACK) countBlack++;
            if (board[r][c] === WHITE) countWhite++;
        }
    }
    
    scoreBlack.textContent = countBlack;
    scoreWhite.textContent = countWhite;
    statusText.textContent = currentPlayer === BLACK ? '黒' : '白';
    
    // TODO: パスやゲーム終了のロジックを追加
}

// --- メイン実行 ---
initializeBoard();
renderBoard();
updateGameStatus();