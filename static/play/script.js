const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const loggedInDiv = document.getElementById("logged-in");
const username = localStorage.getItem("username");
if (username && loggedInDiv) {
    loggedInDiv.textContent = "Logged in as " + username;
}

const tileSize = 40;
const width = tileSize * 20; // Example: 40 tiles wide
const height = tileSize * 20; // Example: 30 tiles high

canvas.width = width;
canvas.height = height;

let snake = [{ x: width / 2, y: height / 2 }];
let direction = "right";
let nextDirection = "right";
let score = 0;
let food = null;
let gameOver = false;
let paused = false;

const pauseOverlay = document.getElementById("pause-overlay");
const resumeButton = document.getElementById("resume-button");
const pauseButton = document.getElementById("pause-button");
const menuButton = document.getElementById("menu");
const scoreElement = document.getElementById("score");
const timeElement = document.getElementById("Time");
const gameOverOverlay = document.getElementById("gameover-overlay");
const finalScoreElement = document.getElementById("final-score");
const restartButton = document.getElementById("restart-button");
let time = 0;

const trashImage = new Image();
trashImage.src = "../static/images/trash.jpg";


function setPaused(isPaused) {
    if (gameOver) return;

    paused = isPaused;
    pauseOverlay.classList.toggle("visible", paused);
    pauseOverlay.setAttribute("aria-hidden", String(!paused));
    pauseButton.setAttribute("aria-pressed", String(paused));
    pauseButton.setAttribute(
        "aria-label",
        paused ? "Resume game" : "Pause game",
    );
}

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
        ctx.drawImage(trashImage, food.x, food.y, tileSize, tileSize);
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
        scoreElement.textContent = "Score: " + score;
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
    const key = event.key.toLowerCase();
    if (event.key === "Escape" || key === "p") {
        event.preventDefault();
        setPaused(!paused);
        return;
    }

    if (paused) return;

    if ((event.key === "ArrowUp" || key === "w") && direction !== "down")
        nextDirection = "up";
    if ((event.key === "ArrowDown" || key === "s") && direction !== "up")
        nextDirection = "down";
    if ((event.key === "ArrowLeft" || key === "a") && direction !== "right")
        nextDirection = "left";
    if ((event.key === "ArrowRight" || key === "d") && direction !== "left")
        nextDirection = "right";
});

resumeButton.addEventListener("click", () => setPaused(false));
pauseButton.addEventListener("click", () => setPaused(!paused));
pauseButton.addEventListener("click", () => setPaused(true));
restartButton.addEventListener("click", resetGame);

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60)
        .toString()
        .padStart(2, "0");
    const secs = (seconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
}

function resetGame() {
    gameOverOverlay.classList.remove("visible");
    gameOverOverlay.setAttribute("aria-hidden", "true");
    snake = [{ x: width / 2, y: height / 2 }];
    direction = "right";
    nextDirection = "right";
    score = 0;
    scoreElement.textContent = "Score: 0";
    time = 0;
    timeElement.textContent = "Time: 00:00";
    food = new Food();
    gameOver = false;
}

async function endGame() {
    gameOver = true;
    finalScoreElement.textContent = score;
    gameOverOverlay.classList.add("visible");
    gameOverOverlay.setAttribute("aria-hidden", "false");
    const response = await fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ score }),
    });

    if (!response.ok) {
        console.error("Score request failed", response.url, response.status, await response.text());
    }
}

food = new Food();
setInterval(() => {
    if (!paused) update();
    draw();
}, 100);
setInterval(() => {
    if (!paused && !gameOver) {
        time++;
        timeElement.textContent = "Time: " + formatTime(time);
    }
}, 1000);
