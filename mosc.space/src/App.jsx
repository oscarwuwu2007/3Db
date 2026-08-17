import { useCallback, useRef, useState } from 'react'
import Sidebar from './Sidebar'
import RoomView from './RoomView'
import StoreView from './StoreView'
import ProfileView from './ProfileView'

export default function App() {
  const [view, setView] = useState('room')
  // Sólo un panel izquierdo a la vez dentro de la vista Cuartos: cuartos, pintura o proyectos.
  const [leftPanel, setLeftPanel] = useState(null)
  const [view2d, setView2d] = useState(true)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)
  const [projectId, setProjectId] = useState(null)
  const [projectName, setProjectName] = useState(null)

  const notify = useCallback((msg) => {
    setToast(msg)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 1900)
  }, [])

  const handleProjectChange = (id, name) => {
    setProjectId(id)
    setProjectName(name)
  }

  return (
    <>
      <Sidebar view={view} onChange={setView} />
      <div className="content-area">
        {view === 'store' && (
          <StoreView
            onOpenRoom={() => setView('room')}
            onOpenProfile={() => setView('profile')}
            notify={notify}
          />
        )}

        {view === 'room' && (
          <RoomView
            leftPanel={leftPanel}
            setLeftPanel={setLeftPanel}
            view2d={view2d}
            setView2d={setView2d}
            notify={notify}
            projectId={projectId}
            projectName={projectName}
            onProjectChange={handleProjectChange}
          />
        )}

        {view === 'profile' && <ProfileView notify={notify} />}

        {toast && <div className="toast">{toast}</div>}
      </div>
    </>
  )
}
