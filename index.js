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