import { TasksProvider } from './features/tasks/context/TasksContext'
import TaskPage from './features/tasks/components/TaskPage'
import { ThemeProvider } from './features/theme/context/ThemeContext'
import { ModalProvider } from './shared/context/ModalContext'
import './App.css'

function App() {
  return (
    <ThemeProvider>
      <ModalProvider>
        <TasksProvider>
          <TaskPage />
        </TasksProvider>
      </ModalProvider>
    </ThemeProvider>
  )
}

export default App
