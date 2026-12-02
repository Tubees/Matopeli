const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const loggedInDiv = document.getElementById("logged-in");
const username = localStorage.getItem("username");
if (username && loggedInDiv) {
    loggedInDiv.textContent = "Logged in as " + username;
}

const tileSize = 20;
const width = tileSize * 40; // Example: 40 tiles wide
const height = tileSize * 30; // Example: 30 tiles high

canvas.width = width;
canvas.height = height;

let snake = [{ x: width / 2, y: height / 2 }];
let direction = "right";
let nextDirection = "right";
let score = 0;
let food = null;
let gameOver = false;

//Get random position for food and check if it collides with the snake
function Food() {
    do {
        this.x = Math.floor(Math.random() * (width / tileSize)) * tileSize;
        this.y = Math.floor(Math.random() * (height / tileSize)) * tileSize;
    } while (
        snake.some((segment) => segment.x === this.x && segment.y === this.y)
    );
}

//draw game
function draw() {
    // Draw black background
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, width, height);

    // Draw snake
    ctx.fillStyle = "green";
    for (const segment of snake) {
        ctx.fillRect(segment.x, segment.y, tileSize, tileSize);
    }

    // Draw food
    if (food) {
        ctx.fillStyle = "red";
        ctx.fillRect(food.x, food.y, tileSize, tileSize);
    }
}

function update() {
    if (gameOver) return;

    direction = nextDirection;
    const head = { ...snake[0] };
    if (direction === "up") head.y -= tileSize;
    if (direction === "down") head.y += tileSize;
    if (direction === "left") head.x -= tileSize;
    if (direction === "right") head.x += tileSize;

    snake.unshift(head);

    if (food && head.x === food.x && head.y === food.y) {
        score++;
        food = new Food();
    } else {
        snake.pop();
    }
    // Check for collision with walls
    if (head.x < 0 || head.x >= width || head.y < 0 || head.y >= height) {
        endGame();
        return;
    }
    // Check for collision with itself
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            endGame();
            return;
        }
    }
}
document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp" && direction !== "down") nextDirection = "up";
    if (event.key === "ArrowDown" && direction !== "up") nextDirection = "down";
    if (event.key === "ArrowLeft" && direction !== "right")
        nextDirection = "left";
    if (event.key === "ArrowRight" && direction !== "left")
        nextDirection = "right";
});

async function endGame() {
    gameOver = true;
    try {
        await fetch("/api/score", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ score }),
        });
    } catch (error) {
        console.error("Error sending score:", error);
    }
    snake = [{ x: width / 2, y: height / 2 }];
    direction = "right";
    nextDirection = "right";
    score = 0;
    food = new Food();
    gameOver = false;
    alert("Game Over! Your score: " + score);
}

food = new Food();
setInterval(() => {
    update();
    draw();
}, 100);
