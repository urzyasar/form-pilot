import ProfileManager from './components/ProfileManager.jsx'
import FieldScanner from './components/FieldScanner.jsx'
import ChatInput from './components/ChatInput.jsx'
import WalkthroughLauncher from './components/WalkthroughLauncher.jsx'

function App() {
  return (
    <main className="container">
      <h3>Fill Genie</h3>
      <ProfileManager />
      <FieldScanner />
      <ChatInput />
      <WalkthroughLauncher />
    </main>
  )
}

export default App
