import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { PostPage } from './PostPage'
import { KetoGrid } from './KetoGrid'
import { SourdoughGuide } from './SourdoughGuide'
import './styles.css'

const isLocal = /^(localhost|127\.0\.0\.1|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname)

function LocalBar() {
  if (!isLocal) return null
  return (
    <nav
      aria-label="Local navigation"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        padding: '6px 14px',
        fontSize: 13,
        fontFamily: 'system-ui, sans-serif',
        background: '#171d28',
        borderBottom: '1px solid #303846',
      }}
    >
      <a href="/index.html" style={{ color: '#a5c7ff', textDecoration: 'none', fontWeight: 600 }}>
        ← Coding
      </a>
      <a
        href="https://care.damian-mus.uk/"
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: '#cfe3ff', textDecoration: 'none' }}
      >
        Open Live website ↗
      </a>
    </nav>
  )
}

/** /post/ is the editor; /sourdough/ and /keto/ are the guides on their own, to share without the journal. */
function page() {
  const path = location.pathname.replace(/\/+$/, '')
  if (path === '/post') return <PostPage />
  if (path === '/sourdough') return <SourdoughGuide />
  if (path === '/keto') return <KetoGrid />
  return <App />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LocalBar />
    {page()}
  </StrictMode>,
)
