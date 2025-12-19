import { useState, useCallback, useEffect } from 'react'

const ROWS = 9
const COLS = 9
const MINES = 10

function createEmptyBoard() {
    return Array.from({ length: ROWS }, () =>
        Array.from({ length: COLS }, () => ({
            isMine: false,
            isRevealed: false,
            isFlagged: false,
            adjacentMines: 0,
        }))
    )
}

function placeMines(board, firstClickRow, firstClickCol) {
    let minesPlaced = 0
    const newBoard = board.map((row) => row.map((cell) => ({ ...cell })))

    while (minesPlaced < MINES) {
        const row = Math.floor(Math.random() * ROWS)
        const col = Math.floor(Math.random() * COLS)

        // Don't place mine on first click or where mine already exists
        if (
            (row === firstClickRow && col === firstClickCol) ||
            newBoard[row][col].isMine
        ) {
            continue
        }

        newBoard[row][col].isMine = true
        minesPlaced++
    }

    // Calculate adjacent mines
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            if (newBoard[row][col].isMine) {
                newBoard[row][col].adjacentMines = -1 // -1 for mines
            } else {
                let count = 0
                for (
                    let r = Math.max(0, row - 1);
                    r <= Math.min(ROWS - 1, row + 1);
                    r++
                ) {
                    for (
                        let c = Math.max(0, col - 1);
                        c <= Math.min(COLS - 1, col + 1);
                        c++
                    ) {
                        if (newBoard[r][c].isMine) count++
                    }
                }
                newBoard[row][col].adjacentMines = count
            }
        }
    }

    return newBoard
}

// Функция для рекурсивного раскрытия клеток (BFS)
function revealCell(board, row, col) {
    const newBoard = board.map((rowArr) => rowArr.map((cell) => ({ ...cell })))
    
    // Используем очередь для BFS
    const queue = [[row, col]]
    
    while (queue.length > 0) {
        const [currentRow, currentCol] = queue.shift()
        
        // Проверяем границы
        if (currentRow < 0 || currentRow >= ROWS || currentCol < 0 || currentCol >= COLS) {
            continue
        }
        
        const cell = newBoard[currentRow][currentCol]
        
        // Если клетка уже раскрыта или помечена флажком, пропускаем
        if (cell.isRevealed || cell.isFlagged) {
            continue
        }
        
        // Раскрываем клетку
        cell.isRevealed = true
        
        // Если это мина - останавливаемся (для случая проигрыша)
        if (cell.isMine) {
            break
        }
        
        // Если клетка пустая (adjacentMines === 0), добавляем всех соседей в очередь
        if (cell.adjacentMines === 0) {
            // Проверяем всех 8 соседей
            for (let r = -1; r <= 1; r++) {
                for (let c = -1; c <= 1; c++) {
                    if (r === 0 && c === 0) continue // Пропускаем текущую клетку
                    
                    const newRow = currentRow + r
                    const newCol = currentCol + c
                    
                    // Проверяем, что сосед в пределах поля
                    if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS) {
                        // Проверяем, что сосед еще не в очереди и не раскрыт
                        const neighbor = newBoard[newRow][newCol]
                        if (!neighbor.isRevealed && !neighbor.isFlagged) {
                            // Добавляем в очередь только если еще не добавляли
                            if (!queue.some(([qRow, qCol]) => qRow === newRow && qCol === newCol)) {
                                queue.push([newRow, newCol])
                            }
                        }
                    }
                }
            }
        }
    }
    
    return newBoard
}

function checkWin(board) {
    let unrevealedSafeCells = 0
    let revealedMines = 0

    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            const cell = board[row][col]
            if (cell.isMine && cell.isRevealed) {
                revealedMines++
            } else if (!cell.isMine && !cell.isRevealed) {
                unrevealedSafeCells++
            }
        }
    }

    if (revealedMines > 0) return 'lose'
    if (unrevealedSafeCells === 0) return 'win'
    return null
}

export function useMinesweeper() {
    const [board, setBoard] = useState(createEmptyBoard())
    const [gameStatus, setGameStatus] = useState('playing') // 'playing' | 'won' | 'lost'
    const [firstClick, setFirstClick] = useState(true)
    const [flagsCount, setFlagsCount] = useState(0)

    const handleCellClick = useCallback(
        (row, col) => {
            if (gameStatus !== 'playing') return

            const cell = board[row][col]
            if (cell.isRevealed || cell.isFlagged) return

            if (firstClick) {
                // Place mines after first click
                const boardWithMines = placeMines(board, row, col)
                setBoard(boardWithMines)
                setFirstClick(false)

                // Раскрываем клетку (с рекурсивным раскрытием пустых)
                const revealedBoard = revealCell(boardWithMines, row, col)
                setBoard(revealedBoard)

                const result = checkWin(revealedBoard)
                if (result) {
                    setGameStatus(result === 'win' ? 'won' : 'lost')
                }
                return
            }

            // Если кликнули на мину
            if (cell.isMine) {
                const newBoard = board.map((rowArr) => rowArr.map((cell) => ({ ...cell })))
                // Раскрываем все мины
                for (let r = 0; r < ROWS; r++) {
                    for (let c = 0; c < COLS; c++) {
                        if (newBoard[r][c].isMine) {
                            newBoard[r][c].isRevealed = true
                        }
                    }
                }
                setBoard(newBoard)
                setGameStatus('lost')
                return
            }

            // Обычный клик на безопасную клетку
            const newBoard = revealCell(board, row, col)
            setBoard(newBoard)

            const result = checkWin(newBoard)
            if (result) {
                setGameStatus(result === 'win' ? 'won' : 'lost')
            }
        },
        [board, gameStatus, firstClick]
    )

    const handleRightClick = useCallback(
        (row, col, e) => {
            e.preventDefault()
            if (gameStatus !== 'playing') return

            const newBoard = board.map((rowArr) =>
                rowArr.map((cell) => ({ ...cell }))
            )
            const cell = newBoard[row][col]

            if (cell.isRevealed) return

            cell.isFlagged = !cell.isFlagged
            setBoard(newBoard)

            const newFlagsCount = flagsCount + (cell.isFlagged ? 1 : -1)
            setFlagsCount(newFlagsCount)
        },
        [board, gameStatus, flagsCount]
    )

    const handleReset = useCallback(() => {
        setBoard(createEmptyBoard())
        setGameStatus('playing')
        setFirstClick(true)
        setFlagsCount(0)
    }, [])

    return {
        board,
        gameStatus,
        flagsCount,
        handleCellClick,
        handleRightClick,
        handleReset,
    }
}