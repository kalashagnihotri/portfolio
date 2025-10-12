/**
 * Application Entry Point
 * 
 * Initializes React application with global styles and root component
 * Sets up the foundation for the portfolio website
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)