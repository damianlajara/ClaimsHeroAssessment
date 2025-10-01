import { Route, Routes } from 'react-router'
import ProtectedRoute from './components/ProtectedRoute'
import Chat from './pages/Chat'
import Home from './pages/Home'
import Messages from './pages/Messages'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route
        path="/chat"
        element={
          <ProtectedRoute>
            <Chat />
          </ProtectedRoute>
        }
      />
      <Route
        path="/messages"
        element={
          <ProtectedRoute>
            <Messages />
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}

export default App
