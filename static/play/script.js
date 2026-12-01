const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 600;

const snake = [{ x: 400, y: 300 }];
let direction =  "right";
let nextDirection = "right";
let score = 0;

// Drawing functions
function drawRect(x, y, size, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, size, size);
}

function drawGame() {
    // Clear canvas
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw snake
    snake.forEach(segment => {
        drawRect(segment.x, segment.y, 20, "lime");
    });

    // Draw food
    if (food) {
        drawRect(food.x, food.y, 20, "red");
    }

    // Draw score
    ctx.fillStyle = "white";
    ctx.font = "16px Arial";
    ctx.fillText(`Score: ${score}`, 10, 20);
}

// Game logic
function update() {
    direction = nextDirection;
    
    // Calculate new head position
    const head = { ...snake[0] };
    if (direction === "right") head.x += 20;
    if (direction === "left") head.x -= 20;
    if (direction === "up") head.y -= 20;
    if (direction === "down") head.y += 20;

    // Check wall collision
    if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height) {
        gameOver();
        return;
    }

    // Check self collision
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }

    snake.unshift(head);

    // Check food collision
    if (food && head.x === food.x && head.y === food.y) {
        score += 10;
        spawnFood();
    } else {
        snake.pop();
    }
}

function spawnFood() {
    food = {
        x: Math.floor(Math.random() * (canvas.width / 20)) * 20,
        y: Math.floor(Math.random() * (canvas.height / 20)) * 20
    };
}

function gameOver() {
    //alert(`Game Over! Final Score: ${score}`);
    location.reload();
}

function gameLoop() {
    update();
    drawGame();
}

// Keyboard controls
document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && direction !== "down") nextDirection = "up";
    if (e.key === "ArrowDown" && direction !== "up") nextDirection = "down";
    if (e.key === "ArrowLeft" && direction !== "right") nextDirection = "left";
    if (e.key === "ArrowRight" && direction !== "left") nextDirection = "right";
});

// Initialize food and start game
let food = null;
spawnFood();
setInterval(gameLoop, 100);