class LoginGame {
    constructor() {
        this.isGameActive = false;
        this.activeInput = null;
        this.paddle = null;
        this.paddlePosition = 0;
        this.isDragging = false;
        this.dragOffset = 0;
        this.fallingChars = [];
        this.gameLoop = null;
        this.spawnInterval = null;
        this.characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        this.paddleWidth = 120;
        this.paddleHeight = 24;
        this.paddleBottomOffset = 50;

        this.init();
    }

    init() {
        document.getElementById('username').addEventListener('click', (e) => {
            e.stopPropagation();
            this.startGame('username');
        });
        document.getElementById('password').addEventListener('click', (e) => {
            e.stopPropagation();
            this.startGame('password');
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('#loginForm')) {
                this.stopGame();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (this.isGameActive) {
                this.handleKeyPress(e);
            }
        });

        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            if (username && password) {
                alert(`Login berhasil!\nUsername: ${username}\nPassword: ${password}`);
            } else {
                alert('Silakan isi username dan password dengan menangkap karakter!');
            }
        });
    }

    startGame(inputId) {
        if (this.isGameActive && this.activeInput === inputId) return;

        this.stopGame();
        this.isGameActive = true;
        this.activeInput = inputId;

        document.getElementById(inputId).classList.add('ring-2', 'ring-blue-500');

        this.createPaddle();
        this.startSpawningChars();
        this.startGameLoop();
    }

    stopGame() {
        this.isGameActive = false;

        document.getElementById('username').classList.remove('ring-2', 'ring-blue-500');
        document.getElementById('password').classList.remove('ring-2', 'ring-blue-500');

        this.removePaddle();
        this.clearFallingChars();

        if (this.gameLoop) {
            cancelAnimationFrame(this.gameLoop);
            this.gameLoop = null;
        }

        if (this.spawnInterval) {
            clearInterval(this.spawnInterval);
            this.spawnInterval = null;
        }

        this.activeInput = null;
    }

    createPaddle() {
        this.paddle = document.createElement('div');
        this.paddle.className = 'paddle';
        this.paddlePosition = window.innerWidth / 2 - this.paddleWidth / 2;
        this.paddle.style.left = this.paddlePosition + 'px';

        this.paddle.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.isDragging = true;
            this.dragOffset = e.clientX - this.paddlePosition;
        });
        document.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                e.preventDefault();
                this.paddlePosition = Math.max(0, Math.min(window.innerWidth - this.paddleWidth, e.clientX - this.dragOffset));
                this.paddle.style.left = this.paddlePosition + 'px';
            }
        });
        document.addEventListener('mouseup', () => {
            this.isDragging = false;
        });

        document.body.appendChild(this.paddle);
    }

    removePaddle() {
        if (this.paddle) {
            this.paddle.remove();
            this.paddle = null;
        }
    }

    handleKeyPress(e) {
        if (!this.isGameActive || !this.paddle) return;

        const speed = 20;
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            this.paddlePosition = Math.max(0, this.paddlePosition - speed);
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            this.paddlePosition = Math.min(window.innerWidth - this.paddleWidth, this.paddlePosition + speed);
        }

        this.paddle.style.left = this.paddlePosition + 'px';
    }

    spawnChar() {
        const char = this.characters[Math.floor(Math.random() * this.characters.length)];
        const charElement = document.createElement('div');
        charElement.className = 'falling-char';
        charElement.textContent = char;
        charElement.style.left = Math.random() * (window.innerWidth - 50) + 'px';
        charElement.style.top = '-50px';

        const fallingChar = {
            element: charElement,
            x: parseFloat(charElement.style.left),
            y: -50,
            speed: Math.random() * 1.5 + 1.5,
            char: char
        };

        this.fallingChars.push(fallingChar);
        document.body.appendChild(charElement);
    }

    startSpawningChars() {
        this.spawnInterval = setInterval(() => {
            if (this.isGameActive) {
                const count = Math.floor(Math.random() * 20) + 1;
                for (let i = 0; i < count; i++) {
                    setTimeout(() => this.spawnChar(), i * 150);
                }
            }
        }, 1500);
    }

    updateChars() {
        this.fallingChars = this.fallingChars.filter(charObj => {
            charObj.y += charObj.speed;
            charObj.element.style.top = charObj.y + 'px';

            if (this.checkPaddleCollision(charObj)) {
                this.catchChar(charObj.char);
                charObj.element.remove();
                return false;
            }

            if (charObj.y > window.innerHeight) {
                charObj.element.remove();
                return false;
            }

            return true;
        });
    }

    checkPaddleCollision(charObj) {
        if (!this.paddle) return false;

        const paddleTop = window.innerHeight - this.paddleBottomOffset - this.paddleHeight;
        const paddleBottom = window.innerHeight - this.paddleBottomOffset;
        const paddleLeft = this.paddlePosition;
        const paddleRight = this.paddlePosition + this.paddleWidth;

        return (charObj.y + 24 >= paddleTop && charObj.y <= paddleBottom &&
            charObj.x + 16 >= paddleLeft && charObj.x <= paddleRight);
    }

    catchChar(char) {
        if (this.activeInput) {
            const input = document.getElementById(this.activeInput);
            input.value += char;

            input.classList.add('bg-green-100');
            setTimeout(() => {
                input.classList.remove('bg-green-100');
            }, 200);
        }
    }

    clearFallingChars() {
        this.fallingChars.forEach(charObj => {
            charObj.element.remove();
        });
        this.fallingChars = [];
    }

    startGameLoop() {
        const gameLoop = () => {
            if (this.isGameActive) {
                this.updateChars();
                this.gameLoop = requestAnimationFrame(gameLoop);
            }
        };
        gameLoop();
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new LoginGame();
});
