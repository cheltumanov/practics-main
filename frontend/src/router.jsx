import { createBrowserRouter } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Notes from './pages/Notes.jsx'
import Minesweeper from './pages/Minesweeper.jsx'
import TicTac from './pages/TicTac.jsx'

export const router = createBrowserRouter([
    {
        path: '/',
        element: <Home />,
        index: true,
    },
    {
        path: '/minesweeper',
        element: <Minesweeper />,
    },
    {
        path: '/notes',
        element: <Notes />,
    },
    {
        path: '/tic-Tac',
        element: <TicTac />,
    },
])
