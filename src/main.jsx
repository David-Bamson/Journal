import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Journal from './journal.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Journal />
  </StrictMode>,
)
