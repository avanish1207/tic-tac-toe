// ==========================================
// MODULE ARCHITECTURE PLAN
// ==========================================

// 1. Player Factory Function
// - Creates player objects with name and marker (X or O)
// - Returns: { name, marker }

// 2. Gameboard Module (IIFE - Singleton)
// - Manages the 3x3 game board as an array
// - Methods: getBoard(), setCell(), resetBoard(), isFull(), checkWinner()
// - Private: board array

// 3. GameController Module (IIFE - Singleton) 
// - Controls game flow and player turns
// - Methods: initializePlayers(), getCurrentPlayer(), switchPlayer(), 
//           startGame(), playRound(), isGameActive(), resetGame()
// - Private: player1, player2, currentPlayer, gameActive

// 4. DisplayController Module (IIFE - Singleton)
// - Handles all DOM interactions and UI updates
// - Methods: renderBoard(), updateDisplay(), showGameResult()
// - Event handlers for user interactions


// ==========================================
// DATA FLOW ARCHITECTURE
// ==========================================

// User clicks cell → DisplayController.handleCellClick()
//                 ↓
// GameController.playRound(cellIndex)
//                 ↓
// Gameboard.setCell(index, marker) → Updates board array
//                 ↓
// Gameboard.checkWinner() → Returns winner or null
//                 ↓
// GameController updates game state → Returns result object
//                 ↓
// DisplayController.renderBoard() → Updates DOM
//                 ↓
// DisplayController.updateDisplay() → Shows current player/status

// ==========================================
// PSEUDO-CODE FOR MAIN FUNCTIONS
// ==========================================

/*
Player Factory:
- Input: name (string), marker (string)
- Output: player object
- Purpose: Create consistent player objects
*/

/*
Gameboard Methods:
- getBoard(): return current board state
- setCell(index, marker): place marker if cell empty, return success/failure
- resetBoard(): clear all cells to empty strings
- isFull(): check if no empty cells remain
- checkWinner(): check all win patterns, return winning marker or null
*/

/*
GameController Methods:
- initializePlayers(name1, name2): create two player objects
- getCurrentPlayer(): return active player object
- switchPlayer(): toggle between player1 and player2
- startGame(): reset board, set game active, reset to player1
- playRound(index): main game logic - make move, check win/tie, switch players
- isGameActive(): return current game state
- resetGame(): prepare for new game
*/

/*
DisplayController Methods:
- renderBoard(): update DOM with current board state
- updateDisplay(): show current player turn
- showGameResult(result): display winner or tie message
- handleCellClick(event): process user clicks on board
- handleStartGame(): initialize new game with player names
- handleRestartGame(): reset and start new game
*/

const Player = (name, marker) => {
    // Validate inputs
    const playerName = name && name.trim() ? name.trim() : 'Anonymous';
    const playerMarker = marker === 'X' || marker === 'O' ? marker : 'X';
    
    // Return player object with public properties
    return { 
        name: playerName, 
        marker: playerMarker 
    };
};


const Gameboard = (() => {
    // Private variable - only accessible within this module
    let board = Array(9).fill('');

    // Public method: Get current board state
    const getBoard = () => board;
    
    // Public method: Set a cell with a marker (X or O)
    const setCell = (index, marker) => {
        // Check if index is valid and cell is empty
        if (index >= 0 && index < 9 && board[index] === '') {
            board[index] = marker;
            return true; // Success
        }
        return false; // Failed - cell taken or invalid index
    };

    // Public method: Reset board to empty state
    const resetBoard = () => {
        board = Array(9).fill('');
    };

    // Public method: Check if board is completely full
    const isFull = () => {
        return board.every(cell => cell !== '');
    };

    // Public method: Check for winner
    const checkWinner = () => {
        // All possible winning combinations
        const winPatterns = [
            // Horizontal rows
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            // Vertical columns  
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            // Diagonals
            [0, 4, 8], [2, 4, 6]
        ];

        // Check each winning pattern
        for (let pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return board[a]; // Return the winning marker ('X' or 'O')
            }
        }
        return null; // No winner found
    };

    // Return public interface (exposed methods)
    return {
        getBoard,
        setCell,
        resetBoard,
        isFull,
        checkWinner
    };
})();

const GameController = (() => {
    // Private variables - only accessible within this module
    let player1, player2, currentPlayer;
    let gameActive = false;

    // Public method: Initialize players with names
    const initializePlayers = (name1, name2) => {
        player1 = Player(name1 || "Player 1", "X");
        player2 = Player(name2 || "Player 2", "O");
        currentPlayer = player1; // X always starts first
    };

    // Public method: Get the current active player
    const getCurrentPlayer = () => currentPlayer;

    // Public method: Switch to the other player
    const switchPlayer = () => {
        currentPlayer = currentPlayer === player1 ? player2 : player1;
    };

    // Public method: Start/restart the game
    const startGame = () => {
        gameActive = true;
        Gameboard.resetBoard();
        currentPlayer = player1; // Reset to player 1 (X)
    };

    // Public method: Main game logic - process a player's move
    const playRound = (cellIndex) => {
        // Check if game is active
        if (!gameActive) {
            return { error: "Game is not active" };
        }
        
        // Try to make the move
        const moveSuccessful = Gameboard.setCell(cellIndex, currentPlayer.marker);
        
        if (!moveSuccessful) {
            return { error: "Invalid move - cell already occupied" };
        }
        
        // Check for winner after the move
        const winner = Gameboard.checkWinner();
        
        if (winner) {
            gameActive = false;
            return { 
                gameOver: true, 
                winner: currentPlayer,
                winType: "win"
            };
        }
        
        // Check for tie (board full, no winner)
        if (Gameboard.isFull()) {
            gameActive = false;
            return { 
                gameOver: true, 
                winner: null,
                winType: "tie"
            };
        }
        
        // Game continues - switch players
        switchPlayer();
        return { 
            gameOver: false,
            currentPlayer: currentPlayer
        };
    };

    // Public method: Check if game is currently active
    const isGameActive = () => gameActive;

    // Public method: Get both players (for display purposes)
    const getPlayers = () => ({ player1, player2 });

    // Public method: Reset game state
    const resetGame = () => {
        gameActive = false;
        Gameboard.resetBoard();
        if (player1) currentPlayer = player1; // Reset to player 1 if players exist
    };

    // Return public interface
    return {
        initializePlayers,
        getCurrentPlayer,
        switchPlayer,
        startGame,
        playRound,
        isGameActive,
        getPlayers,
        resetGame
    };
})();

// ==========================================
// DISPLAY CONTROLLER MODULE - IIFE (Singleton)
// ==========================================

const DisplayController = (() => {
    // Cache DOM elements for better performance
    const gameboardElement = document.getElementById('gameboard');
    const currentPlayerElement = document.getElementById('current-player');
    const gameStatusElement = document.getElementById('game-status');
    const startButton = document.getElementById('start-game');
    const restartButton = document.getElementById('restart-game');
    const player1Input = document.getElementById('player1-name');
    const player2Input = document.getElementById('player2-name');

    // Public method: Render the current board state to DOM
    const renderBoard = () => {
        const board = Gameboard.getBoard();
        const cells = gameboardElement.querySelectorAll('.cell');
        
        cells.forEach((cell, index) => {
            // Update cell content
            cell.textContent = board[index];
            
            // Add visual indicator for occupied cells
            if (board[index] !== '') {
                cell.classList.add('taken');
                cell.style.pointerEvents = 'none'; // Disable clicking
            } else {
                cell.classList.remove('taken');
                cell.style.pointerEvents = 'auto'; // Enable clicking
            }
        });
    };

    // Public method: Update game information display
    const updateDisplay = () => {
        if (GameController.isGameActive()) {
            const currentPlayer = GameController.getCurrentPlayer();
            currentPlayerElement.textContent = `Current Player: ${currentPlayer.name} (${currentPlayer.marker})`;
            gameStatusElement.textContent = '';
        }
    };

    // Public method: Show game result
    const showGameResult = (result) => {
        if (result.winner) {
            gameStatusElement.textContent = `🎉 ${result.winner.name} wins!`;
            gameStatusElement.style.color = '#28a745';
        } else if (result.winType === 'tie') {
            gameStatusElement.textContent = "🤝 It's a tie!";
            gameStatusElement.style.color = '#ffc107';
        }
        
        currentPlayerElement.textContent = '';
        restartButton.style.display = 'block';
    };

    // Initialize the display
    const initializeDisplay = () => {
        renderBoard();
        currentPlayerElement.textContent = 'Click "Start Game" to begin!';
        gameStatusElement.textContent = '';
        restartButton.style.display = 'none';
    };

    const handleCellClick = (e) => {
        // Only process clicks on cell elements
        if (!e.target.classList.contains('cell')) return;
        
        const cellIndex = parseInt(e.target.dataset.index);
        
        // Attempt to make the move
        const result = GameController.playRound(cellIndex);
        
        // Handle different result types
        if (result.error) {
            console.log("Invalid move:", result.error);
            return; // Don't update display for invalid moves
        }
        
        // Update the visual board
        renderBoard();
        
        // Check if game ended
        if (result.gameOver) {
            showGameResult(result);
        } else {
            // Game continues - update current player display
            updateDisplay();
        }
    };

    // Handle start game button click
    const handleStartGame = () => {
        const player1Name = player1Input.value.trim() || 'Player 1';
        const player2Name = player2Input.value.trim() || 'Player 2';
        
        // Initialize and start the game
        GameController.initializePlayers(player1Name, player2Name);
        GameController.startGame();
        
        // Update the display
        renderBoard();
        updateDisplay();
        
        // Hide restart button if visible
        restartButton.style.display = 'none';
        
        console.log(`Game started: ${player1Name} (X) vs ${player2Name} (O)`);
    };

    // Handle restart game button click
    const handleRestartGame = () => {
        // Get current player names to preserve them
        const players = GameController.getPlayers();
        const player1Name = players.player1?.name || 'Player 1';
        const player2Name = players.player2?.name || 'Player 2';
        
        // Reset and restart
        GameController.resetGame();
        GameController.initializePlayers(player1Name, player2Name);
        GameController.startGame();
        
        // Update display
        renderBoard();
        updateDisplay();
        restartButton.style.display = 'none';
        
        // Reset status colors
        gameStatusElement.style.color = '';
        
        console.log("Game restarted!");
    };

    // Initialize event listeners
    const initializeEventListeners = () => {
        // Add click handler to the gameboard (using event delegation)
        gameboardElement.addEventListener('click', handleCellClick);
        
        // Add handlers to buttons
        startButton.addEventListener('click', handleStartGame);
        restartButton.addEventListener('click', handleRestartGame);
        
        console.log("Event listeners initialized");
    };

    // Return public interface
    return {
        renderBoard,
        updateDisplay,
        showGameResult,
        initializeDisplay,
        handleCellClick,
        handleStartGame,
        handleRestartGame,
        initializeEventListeners
    };
})();

DisplayController.initializeDisplay();
DisplayController.initializeEventListeners();

// ==========================================
// COMPREHENSIVE WIN DETECTION TESTING
// ==========================================

console.log("\n=== WIN DETECTION LOGIC TESTING ===");

// Helper function to test a specific scenario
const testWinScenario = (description, positions, expectedWinner) => {
    Gameboard.resetBoard();
    
    // Set up the board according to positions array
    positions.forEach((move, index) => {
        if (move) Gameboard.setCell(index, move);
    });
    
    const result = Gameboard.checkWinner();
    const passed = result === expectedWinner;
    
    console.log(`${passed ? '✅' : '❌'} ${description}`);
    console.log(`   Board: [${Gameboard.getBoard().map(cell => cell || '-').join(', ')}]`);
    console.log(`   Expected: ${expectedWinner}, Got: ${result}\n`);
    
    return passed;
};

// Test all possible winning scenarios
let passedTests = 0;
let totalTests = 0;

// HORIZONTAL WINS (Rows)
totalTests++;
if (testWinScenario("Row 1 - X wins", ['X','X','X','','','','','',''], 'X')) passedTests++;

totalTests++;
if (testWinScenario("Row 2 - O wins", ['','','','O','O','O','','',''], 'O')) passedTests++;

totalTests++;
if (testWinScenario("Row 3 - X wins", ['','','','','','','X','X','X'], 'X')) passedTests++;

// VERTICAL WINS (Columns)
totalTests++;
if (testWinScenario("Column 1 - O wins", ['O','','','O','','','O','',''], 'O')) passedTests++;

totalTests++;
if (testWinScenario("Column 2 - X wins", ['','X','','','X','','','X',''], 'X')) passedTests++;

totalTests++;
if (testWinScenario("Column 3 - O wins", ['','','O','','','O','','','O'], 'O')) passedTests++;

// DIAGONAL WINS
totalTests++;
if (testWinScenario("Diagonal 1 (top-left to bottom-right) - X wins", ['X','','','','X','','','','X'], 'X')) passedTests++;

totalTests++;
if (testWinScenario("Diagonal 2 (top-right to bottom-left) - O wins", ['','','O','','O','','O','',''], 'O')) passedTests++;

// NO WINNER SCENARIOS
totalTests++;
if (testWinScenario("No winner - empty board", ['','','','','','','','',''], null)) passedTests++;

totalTests++;
if (testWinScenario("No winner - partial game", ['X','O','','','X','','','','O'], null)) passedTests++;

totalTests++;
if (testWinScenario("No winner - full board tie", ['X','O','X','O','O','X','O','X','O'], null)) passedTests++;

// EDGE CASES
totalTests++;
if (testWinScenario("Mixed markers - no winner", ['X','O','X','O','X','O','O','X','O'], null)) passedTests++;

// Final test results
console.log(`=== WIN DETECTION TEST RESULTS ===`);
console.log(`Passed: ${passedTests}/${totalTests} tests`);
console.log(`Success Rate: ${Math.round((passedTests/totalTests) * 100)}%`);

if (passedTests === totalTests) {
    console.log("🎉 All win detection tests passed! Your logic is working correctly.");
} else {
    console.log("❌ Some tests failed. Check your checkWinner() implementation.");
}