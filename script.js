document.addEventListener('DOMContentLoaded', () => {
    // 获取Canvas元素和上下文
    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    
    // 游戏设置
    const gridSize = 20; // 网格大小
    const tileCount = canvas.width / gridSize; // 网格数量
    let speed = 7; // 游戏速度
    
    // 蛇的初始位置和速度
    let snake = [
        { x: 10, y: 10 } // 蛇头的初始位置
    ];
    let velocityX = 0;
    let velocityY = 0;
    
    // 食物的初始位置
    let foodX = 5;
    let foodY = 5;
    
    // 游戏状态
    let gameStarted = false;
    let gamePaused = false;
    let gameOver = false;
    let score = 0;
    let highScore = localStorage.getItem('snakeHighScore') || 0;
    
    // 更新分数显示
    document.getElementById('high-score').textContent = highScore;
    
    // 游戏循环
    function gameLoop() {
        if (gameStarted && !gamePaused && !gameOver) {
            updateGame();
            drawGame();
        }
        setTimeout(gameLoop, 1000 / speed);
    }
    
    // 更新游戏状态
    function updateGame() {
        // 移动蛇头
        const head = { x: snake[0].x + velocityX, y: snake[0].y + velocityY };
        
        // 检查游戏结束条件
        if (checkCollision(head)) {
            gameOver = true;
            showGameOver();
            return;
        }
        
        // 添加新的蛇头
        snake.unshift(head);
        
        // 检查是否吃到食物
        if (head.x === foodX && head.y === foodY) {
            // 增加分数
            score += 10;
            document.getElementById('score').textContent = score;
            
            // 更新最高分
            if (score > highScore) {
                highScore = score;
                document.getElementById('high-score').textContent = highScore;
                localStorage.setItem('snakeHighScore', highScore);
            }
            
            // 生成新的食物
            generateFood();
            
            // 每得100分增加速度
            if (score % 100 === 0) {
                speed += 1;
            }
        } else {
            // 如果没有吃到食物，移除蛇尾
            snake.pop();
        }
    }
    
    // 绘制游戏
    function drawGame() {
        // 清空画布
        ctx.fillStyle = '#222';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 绘制蛇
        ctx.fillStyle = '#4CAF50';
        for (let i = 0; i < snake.length; i++) {
            // 蛇头使用不同颜色
            if (i === 0) {
                ctx.fillStyle = '#45a049';
            } else {
                ctx.fillStyle = '#4CAF50';
            }
            
            ctx.fillRect(
                snake[i].x * gridSize,
                snake[i].y * gridSize,
                gridSize - 2, // 留出一点间隙
                gridSize - 2
            );
        }
        
        // 绘制食物
        ctx.fillStyle = '#FF5722';
        ctx.fillRect(
            foodX * gridSize,
            foodY * gridSize,
            gridSize - 2,
            gridSize - 2
        );
    }
    
    // 检查碰撞
    function checkCollision(head) {
        // 检查是否撞墙
        if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
            return true;
        }
        
        // 检查是否撞到自己
        for (let i = 0; i < snake.length; i++) {
            if (snake[i].x === head.x && snake[i].y === head.y) {
                return true;
            }
        }
        
        return false;
    }
    
    // 生成食物
    function generateFood() {
        // 随机生成食物位置
        function getRandomPosition() {
            return Math.floor(Math.random() * tileCount);
        }
        
        let newFoodX, newFoodY;
        let foodOnSnake = true;
        
        // 确保食物不会生成在蛇身上
        while (foodOnSnake) {
            newFoodX = getRandomPosition();
            newFoodY = getRandomPosition();
            
            foodOnSnake = false;
            for (let i = 0; i < snake.length; i++) {
                if (snake[i].x === newFoodX && snake[i].y === newFoodY) {
                    foodOnSnake = true;
                    break;
                }
            }
        }
        
        foodX = newFoodX;
        foodY = newFoodY;
    }
    
    // 显示游戏结束
    function showGameOver() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = 'white';
        ctx.font = '30px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2 - 20);
        
        ctx.font = '20px Arial';
        ctx.fillText(`得分: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
        ctx.fillText('按空格键重新开始', canvas.width / 2, canvas.height / 2 + 50);
    }
    
    // 重置游戏
    function resetGame() {
        snake = [{ x: 10, y: 10 }];
        velocityX = 0;
        velocityY = 0;
        foodX = 5;
        foodY = 5;
        gameOver = false;
        gameStarted = false;
        gamePaused = false;
        score = 0;
        speed = 7;
        document.getElementById('score').textContent = '0';
    }
    
    // 开始游戏
    function startGame() {
        if (!gameStarted) {
            gameStarted = true;
            velocityX = 1; // 开始时向右移动
            velocityY = 0;
        }
    }
    
    // 暂停游戏
    function togglePause() {
        if (gameStarted && !gameOver) {
            gamePaused = !gamePaused;
            document.getElementById('pause-btn').textContent = gamePaused ? '继续' : '暂停';
        }
    }
    
    // 键盘控制
    document.addEventListener('keydown', (e) => {
        // 空格键重新开始游戏
        if (e.code === 'Space') {
            if (gameOver) {
                resetGame();
                startGame();
            } else {
                togglePause();
            }
            return;
        }
        
        // 如果游戏未开始或已结束或已暂停，不处理方向键
        if (!gameStarted || gameOver || gamePaused) {
            return;
        }
        
        // 防止反方向移动
        switch (e.key) {
            case 'ArrowUp':
                if (velocityY !== 1) { // 不允许向下时按上
                    velocityX = 0;
                    velocityY = -1;
                }
                break;
            case 'ArrowDown':
                if (velocityY !== -1) { // 不允许向上时按下
                    velocityX = 0;
                    velocityY = 1;
                }
                break;
            case 'ArrowLeft':
                if (velocityX !== 1) { // 不允许向右时按左
                    velocityX = -1;
                    velocityY = 0;
                }
                break;
            case 'ArrowRight':
                if (velocityX !== -1) { // 不允许向左时按右
                    velocityX = 1;
                    velocityY = 0;
                }
                break;
        }
    });
    
    // 按钮控制
    document.getElementById('start-btn').addEventListener('click', () => {
        if (!gameStarted || gameOver) {
            if (gameOver) {
                resetGame();
            }
            startGame();
        }
    });
    
    document.getElementById('pause-btn').addEventListener('click', togglePause);
    
    document.getElementById('restart-btn').addEventListener('click', () => {
        resetGame();
        startGame();
    });
    
    // 移动设备触摸控制
    document.getElementById('up-btn').addEventListener('click', () => {
        if (gameStarted && !gameOver && !gamePaused && velocityY !== 1) {
            velocityX = 0;
            velocityY = -1;
        }
    });
    
    document.getElementById('down-btn').addEventListener('click', () => {
        if (gameStarted && !gameOver && !gamePaused && velocityY !== -1) {
            velocityX = 0;
            velocityY = 1;
        }
    });
    
    document.getElementById('left-btn').addEventListener('click', () => {
        if (gameStarted && !gameOver && !gamePaused && velocityX !== 1) {
            velocityX = -1;
            velocityY = 0;
        }
    });
    
    document.getElementById('right-btn').addEventListener('click', () => {
        if (gameStarted && !gameOver && !gamePaused && velocityX !== -1) {
            velocityX = 1;
            velocityY = 0;
        }
    });
    
    // 初始绘制游戏
    drawGame();
    
    // 启动游戏循环
    gameLoop();
});