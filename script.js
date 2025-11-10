class TetrisGame {
    constructor() {
        this.canvas = document.getElementById('gameBoard');
        this.ctx = this.canvas.getContext('2d');
        this.nextCanvas = document.getElementById('nextPiece');
        this.nextCtx = this.nextCanvas.getContext('2d');
        
        this.boardWidth = 10;
        this.boardHeight = 20;
        this.blockSize = 30;
        
        this.board = this.createBoard();
        this.currentPiece = null;
        this.nextPiece = null;
        this.gameOver = false;
        this.isPaused = false;
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.dropTime = 0;
        this.dropInterval = 1000;
        
        // 方块定义
        this.tetrominoes = {
            I: {
                shape: [
                    [0, 0, 0, 0],
                    [1, 1, 1, 1],
                    [0, 0, 0, 0],
                    [0, 0, 0, 0]
                ],
                color: '#00f0f0'
            },
            O: {
                shape: [
                    [1, 1],
                    [1, 1]
                ],
                color: '#f0f000'
            },
            T: {
                shape: [
                    [0, 1, 0],
                    [1, 1, 1],
                    [0, 0, 0]
                ],
                color: '#a000f0'
            },
            S: {
                shape: [
                    [0, 1, 1],
                    [1, 1, 0],
                    [0, 0, 0]
                ],
                color: '#00f000'
            },
            Z: {
                shape: [
                    [1, 1, 0],
                    [0, 1, 1],
                    [0, 0, 0]
                ],
                color: '#f00000'
            },
            J: {
                shape: [
                    [1, 0, 0],
                    [1, 1, 1],
                    [0, 0, 0]
                ],
                color: '#0000f0'
            },
            L: {
                shape: [
                    [0, 0, 1],
                    [1, 1, 1],
                    [0, 0, 0]
                ],
                color: '#f0a000'
            }
        };
        
        this.initializeGame();
        this.setupEventListeners();
        this.gameLoop();
    }
    
    createBoard() {
        return Array.from({ length: this.boardHeight }, () => 
            Array(this.boardWidth).fill(0)
        );
    }
    
    initializeGame() {
        this.board = this.createBoard();
        this.currentPiece = this.createRandomPiece();
        this.nextPiece = this.createRandomPiece();
        this.gameOver = false;
        this.isPaused = false;
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.dropInterval = 1000;
        
        this.updateDisplay();
        this.drawNextPiece();
        this.hideGameStatus();
    }
    
    createRandomPiece() {
        const pieces = Object.keys(this.tetrominoes);
        const randomPiece = pieces[Math.floor(Math.random() * pieces.length)];
        return {
            shape: this.tetrominoes[randomPiece].shape,
            color: this.tetrominoes[randomPiece].color,
            x: Math.floor(this.boardWidth / 2) - Math.floor(this.tetrominoes[randomPiece].shape[0].length / 2),
            y: 0
        };
    }
    
    drawBoard() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格背景
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 1;
        for (let row = 0; row < this.boardHeight; row++) {
            for (let col = 0; col < this.boardWidth; col++) {
                this.ctx.strokeRect(col * this.blockSize, row * this.blockSize, this.blockSize, this.blockSize);
            }
        }
        
        // 绘制已固定的方块
        for (let row = 0; row < this.boardHeight; row++) {
            for (let col = 0; col < this.boardWidth; col++) {
                if (this.board[row][col]) {
                    this.drawBlock(col, row, this.board[row][col]);
                }
            }
        }
        
        // 绘制当前下落的方块
        if (this.currentPiece) {
            this.drawPiece(this.currentPiece);
        }
    }
    
    drawPiece(piece) {
        for (let row = 0; row < piece.shape.length; row++) {
            for (let col = 0; col < piece.shape[row].length; col++) {
                if (piece.shape[row][col]) {
                    this.drawBlock(piece.x + col, piece.y + row, piece.color);
                }
            }
        }
    }
    
    drawBlock(x, y, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x * this.blockSize, y * this.blockSize, this.blockSize, this.blockSize);
        
        // 添加方块内部高光效果
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(x * this.blockSize + 2, y * this.blockSize + 2, this.blockSize - 4, this.blockSize - 4);
        
        // 添加阴影效果
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(x * this.blockSize, y * this.blockSize, this.blockSize, this.blockSize);
    }
    
    drawNextPiece() {
        this.nextCtx.clearRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        
        if (!this.nextPiece) return;
        
        const piece = this.nextPiece;
        const blockSize = 20;
        const offsetX = (this.nextCanvas.width - piece.shape[0].length * blockSize) / 2;
        const offsetY = (this.nextCanvas.height - piece.shape.length * blockSize) / 2;
        
        for (let row = 0; row < piece.shape.length; row++) {
            for (let col = 0; col < piece.shape[row].length; col++) {
                if (piece.shape[row][col]) {
                    this.nextCtx.fillStyle = piece.color;
                    this.nextCtx.fillRect(offsetX + col * blockSize, offsetY + row * blockSize, blockSize, blockSize);
                    
                    this.nextCtx.strokeStyle = '#fff';
                    this.nextCtx.lineWidth = 1;
                    this.nextCtx.strokeRect(offsetX + col * blockSize + 2, offsetY + row * blockSize + 2, blockSize - 4, blockSize - 4);
                }
            }
        }
    }
    
    movePiece(dx, dy) {
        if (this.gameOver || this.isPaused) return;
        
        this.currentPiece.x += dx;
        this.currentPiece.y += dy;
        
        if (this.isCollision()) {
            this.currentPiece.x -= dx;
            this.currentPiece.y -= dy;
            
            if (dy > 0) {
                this.lockPiece();
                return false;
            }
        }
        
        return true;
    }
    
    rotatePiece() {
        if (this.gameOver || this.isPaused) return;
        
        const originalShape = this.currentPiece.shape;
        const rows = originalShape.length;
        const cols = originalShape[0].length;
        
        // 创建旋转后的形状
        const rotated = Array.from({ length: cols }, (_, i) =>
            Array.from({ length: rows }, (_, j) => originalShape[rows - 1 - j][i])
        );
        
        const originalShapeBackup = this.currentPiece.shape;
        this.currentPiece.shape = rotated;
        
        // 如果旋转后发生碰撞，尝试墙踢
        if (this.isCollision()) {
            // 尝试向左移动
            this.currentPiece.x -= 1;
            if (this.isCollision()) {
                // 尝试向右移动
                this.currentPiece.x += 2;
                if (this.isCollision()) {
                    // 恢复原始位置和形状
                    this.currentPiece.x -= 1;
                    this.currentPiece.shape = originalShapeBackup;
                }
            }
        }
    }
    
    isCollision() {
        const piece = this.currentPiece;
        
        for (let row = 0; row < piece.shape.length; row++) {
            for (let col = 0; col < piece.shape[row].length; col++) {
                if (piece.shape[row][col]) {
                    const newX = piece.x + col;
                    const newY = piece.y + row;
                    
                    if (
                        newX < 0 ||
                        newX >= this.boardWidth ||
                        newY >= this.boardHeight ||
                        (newY >= 0 && this.board[newY][newX])
                    ) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }
    
    lockPiece() {
        const piece = this.currentPiece;
        
        for (let row = 0; row < piece.shape.length; row++) {
            for (let col = 0; col < piece.shape[row].length; col++) {
                if (piece.shape[row][col]) {
                    const boardY = piece.y + row;
                    const boardX = piece.x + col;
                    
                    if (boardY < 0) {
                        this.gameOver = true;
                        this.showGameStatus('游戏结束！');
                        return;
                    }
                    
                    this.board[boardY][boardX] = piece.color;
                }
            }
        }
        
        this.clearLines();
        this.currentPiece = this.nextPiece;
        this.nextPiece = this.createRandomPiece();
        this.drawNextPiece();
        
        // 检查游戏是否结束
        if (this.isCollision()) {
            this.gameOver = true;
            this.showGameStatus('游戏结束！');
        }
    }
    
    clearLines() {
        let linesCleared = 0;
        
        for (let row = this.boardHeight - 1; row >= 0; row--) {
            if (this.board[row].every(cell => cell !== 0)) {
                // 移除该行
                this.board.splice(row, 1);
                // 在顶部添加新行
                this.board.unshift(Array(this.boardWidth).fill(0));
                linesCleared++;
                row++; // 重新检查当前行
            }
        }
        
        if (linesCleared > 0) {
            this.lines += linesCleared;
            this.score += this.calculateScore(linesCleared);
            this.level = Math.floor(this.lines / 10) + 1;
            this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 100);
            this.updateDisplay();
        }
    }
    
    calculateScore(linesCleared) {
        const baseScores = [0, 40, 100, 300, 1200];
        return baseScores[linesCleared] * this.level;
    }
    
    hardDrop() {
        if (this.gameOver || this.isPaused) return;
        
        while (this.movePiece(0, 1)) {
            // 继续下落直到碰撞
        }
    }
    
    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('level').textContent = this.level;
        document.getElementById('lines').textContent = this.lines;
    }
    
    showGameStatus(message) {
        const statusElement = document.getElementById('gameStatus');
        statusElement.textContent = message;
        statusElement.classList.add('show');
    }
    
    hideGameStatus() {
        const statusElement = document.getElementById('gameStatus');
        statusElement.classList.remove('show');
    }
    
    startGame() {
        if (this.gameOver) {
            this.initializeGame();
        }
        this.isPaused = false;
        this.hideGameStatus();
    }
    
    pauseGame() {
        if (!this.gameOver) {
            this.isPaused = !this.isPaused;
            document.getElementById('pauseBtn').textContent = this.isPaused ? '继续' : '暂停';
            
            if (this.isPaused) {
                this.showGameStatus('游戏暂停');
            } else {
                this.hideGameStatus();
            }
        }
    }
    
    resetGame() {
        this.initializeGame();
        this.hideGameStatus();
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            if (this.gameOver) return;
            
            switch (e.key) {
                case 'ArrowLeft':
                    this.movePiece(-1, 0);
                    break;
                case 'ArrowRight':
                    this.movePiece(1, 0);
                    break;
                case 'ArrowDown':
                    this.movePiece(0, 1);
                    break;
                case 'ArrowUp':
                    this.rotatePiece();
                    break;
                case ' ':
                    this.hardDrop();
                    break;
                case 'p':
                case 'P':
                    this.pauseGame();
                    break;
            }
        });
        
        document.getElementById('startBtn').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.pauseGame();
        });
        
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetGame();
        });
    }
    
    gameLoop(time = 0) {
        if (!this.isPaused && !this.gameOver) {
            if (time - this.dropTime > this.dropInterval) {
                this.movePiece(0, 1);
                this.dropTime = time;
            }
        }
        
        this.drawBoard();
        requestAnimationFrame(this.gameLoop.bind(this));
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new TetrisGame();
});
