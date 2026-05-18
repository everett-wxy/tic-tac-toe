// gameboard state storage and modification

const createPlayer = (name, marker) => {
    return { name, marker };
};

const GameBoard = (() => {
    const board = ["", "", "", "", "", "", "", "", ""];

    const getBoard = () => board;

    const resetBoard = () => board.fill("");

    const fillBoard = (index, marker) => {
        if (board[index] !== "") return false;

        board[index] = marker;
        return true;
    };

    return { getBoard, resetBoard, fillBoard };
})();

// game logic state storage and modification
const GameController = (() => {
    // configuration
    const winningPattern = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6],
    ];

    // state
    const player1 = createPlayer("Player 1", "X");
    const player2 = createPlayer("Player 2", "O");
    let currentPlayer = player1;
    let gameOver = false;
    let winningCombo = null;
    let winner = null;

    const updatePlayer = (player1Name, player2Name) => {
        player1.name = player1Name || "Player 1";
        player2.name = player2Name || "Player 2";
    };
    const isGameOver = () => gameOver;
    const getCurrentPlayer = () => currentPlayer;
    const getWinner = () => winner;
    const getWinningCombo = () => winningCombo;
    const checkWinner = (board) => {
        for (const combo of winningPattern) {
            const a = combo[0];
            const b = combo[1];
            const c = combo[2];

            if (board[a] === "") {
                continue;
            }

            if (board[a] === board[b] && board[b] === board[c]) {
                return combo;
            }
        }
        return null;
    };
    const checkTie = (board) => {
        return board.every((cell) => cell !== "");
    };
    const switchPlayer = () => {
        currentPlayer = currentPlayer === player1 ? player2 : player1;
    };
    const playRound = (index) => {
        if (gameOver) return;

        const success = GameBoard.fillBoard(index, currentPlayer.marker);
        if (!success) {
            console.log("Invalid move");
            return;
        }

        const board = GameBoard.getBoard();
        if (checkWinner(board)) {
            gameOver = true;
            winner = currentPlayer.name;
            winningCombo = checkWinner(board);
            return;
        }
        if (checkTie(board)) {
            gameOver = true;
            return;
        }

        switchPlayer();
    };
    const resetGame = () => {
        GameBoard.resetBoard();
        currentPlayer = player1;
        gameOver = false;
        winner = null;
        winningCombo = null;
    };
    return {
        playRound,
        resetGame,
        getCurrentPlayer,
        updatePlayer,
        isGameOver,
        getWinner,
        getWinningCombo,
    };
})();

// DOM
const DisplayController = (() => {
    // DOM selectors
    const container = document.querySelector("#container");
    const changeNameBtn = document.querySelector("#change-player-btn");
    const resetBtn = document.querySelector("#reset-btn");
    const displayText = document.querySelector("#display-text");
    const dialog = document.querySelector("dialog");
    const form = document.querySelector("form");
    const player1Input = document.querySelector("#player-1-name");
    const player2Input = document.querySelector("#player-2-name");

    // UI helpers
    const updateDisplayText = () => {
        if (GameController.isGameOver()) {
            const winner = GameController.getWinner();
            displayText.textContent = winner ? `${winner} wins!` : "Game Tie!";
            return;
        }

        if (GameBoard.getBoard().every((cell) => cell === "")) {
            displayText.textContent = "Click to start";
            return;
        }

        const player = GameController.getCurrentPlayer();
        displayText.textContent = `${player.name}'s turn`;
    };

    const createCell = (value, index, winningCombo) => {
        const cell = document.createElement("div");

        cell.classList.add("cell");
        cell.dataset.index = index;
        cell.textContent = value;

        if (winningCombo && winningCombo.includes(index)) {
            cell.classList.add("winning-cell");
        }

        cell.addEventListener("click", handleCellClick);

        return cell;
    };

    // render
    const renderBoard = () => {
        container.innerHTML = "";

        const board = GameBoard.getBoard();
        const winningCombo = GameController.getWinningCombo();

        board.forEach((value, index) => {
            const cell = createCell(value, index, winningCombo);
            container.append(cell);
        });
    };

    const render = () => {
        renderBoard();
        updateDisplayText();
    };

    // event handlers
    const handleCellClick = (event) => {
        const index = Number(event.target.dataset.index);

        GameController.playRound(index);
        render();
    };

    const handleResetClick = () => {
        GameController.resetGame();
        render();
    };

    const handleChangeNameClick = () => {
        dialog.showModal();
    };

    const handleFormSubmit = () => {
        GameController.updatePlayer(
            player1Input.value,
            player2Input.value
        );

        render();
    };

    const handleDialogClick = (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    };

    const bindEvents = () => {
        resetBtn.addEventListener("click", handleResetClick);
        changeNameBtn.addEventListener("click", handleChangeNameClick);
        form.addEventListener("submit", handleFormSubmit);
        dialog.addEventListener("click", handleDialogClick);
    };

    const init = () => {
        bindEvents();
        render();
    };

    return { init };
})();

DisplayController.init();