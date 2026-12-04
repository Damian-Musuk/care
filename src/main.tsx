import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { PostPage } from './PostPage'
import { KetoGrid } from './KetoGrid'
import { SourdoughGuide } from './SourdoughGuide'
import './styles.css'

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
    {page()}
  </StrictMode>,
)
