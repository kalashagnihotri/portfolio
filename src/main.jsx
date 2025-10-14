/**
 * Application Entry Point
 * 
 * Initializes React application with global styles and root component
 * Sets up the foundation for the portfolio website with routing support
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import Router from './components/Router'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router />
  </React.StrictMode>,
)