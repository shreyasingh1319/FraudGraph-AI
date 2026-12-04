
import { NavLink, Routes, Route, Navigate } from 'react-router-dom'
import FraudDashboard from './FraudDashboard'
import { useState } from 'react'

import Dashboard from './pages/Dashboard'
import Complaint from './pages/Complaint'
import Transaction from './pages/Transaction'
import Beneficiary from './pages/Beneficiary'
import MoneyTrail from './pages/MoneyTrail'
import BankCommunication from './pages/BankCommunication'
import Evidence from './pages/Evidence'
import FreezeLien from './pages/FreezeLien'
import InvestigationStatus from './pages/InvestigationStatus'
import Report from './pages/Report'
import RiskAnalysis from './pages/RiskAnalysis'
import AIAssistant from './pages/AIAssistant'
import SimilarCases from './pages/SimilarCases'
import CSVUpload from './pages/CSVUpload'
import FraudNetwork from './pages/FraudNetwork'

const menuItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '◈' },
  { path: '/complaint', label: 'Register Complaint / FIR', icon: '▣' },
  { path: '/transaction', label: 'Transaction Details', icon: '⇄' },
  { path: '/beneficiary', label: 'Beneficiary Details', icon: '♙' },
  { path: '/money-trail', label: 'Money Trail Investigation', icon: '⌁' },
  { path: '/bank-communication', label: 'Bank Communication', icon: '▤' },
  { path: '/evidence', label: 'Evidence Management', icon: '◫' },
  { path: '/freeze-lien', label: 'Freeze / Lien Management', icon: '⊗' },
  { path: '/investigation-status', label: 'Investigation Status', icon: '◎' },
  { path: '/report', label: 'PDF Report', icon: '▧' },
  { path: '/risk-analysis', label: 'Account Risk Analysis', icon: '⌁' },
  { path: '/ai-assistant', label: 'AI Investigation Assistant', icon: '✧' },
  { path: '/similar-cases', label: 'Similar Case Finder', icon: '⌕' },
  { path: '/csv-upload', label: 'CSV Upload', icon: '⇧' },
  { path: '/fraud-network', label: 'Fraud Network Graph', icon: '⌘' }
]

function App() {
  const [theme, setTheme] = useState('dark')

const toggleTheme = () => {
  setTheme(current => current === 'dark' ? 'light' : 'dark')
}
  return (
    <div className={`app-shell ${theme}-theme`}>

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon"></div>
          <div>
            <h2>FraudGraph <span>AI</span></h2>
            <small>INTELLIGENCE SYSTEM</small>
          </div>
        </div>

        <div className="sidebar-divider"></div>

        <p className="menu-heading"></p>

        <nav className="navigation">
          {menuItems.map((item, index) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
              <span className="nav-number">
                
              </span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot"></span>
        
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        <div className="topbar">
  <div>
    <h1>Fraud Intelligence Center</h1>
    <p>AI-powered financial fraud detection and investigation</p>
  </div>

  <button className="theme-toggle" onClick={toggleTheme}>
    {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
  </button>
</div>
          <div className="system-status">
            <span className="status-dot"></span>
            ALL SYSTEMS ACTIVE
          </div>
        

        <div className="page-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/complaint" element={<Complaint />} />
            <Route path="/transaction" element={<Transaction />} />
            <Route path="/beneficiary" element={<Beneficiary />} />
            <Route path="/money-trail" element={<MoneyTrail />} />
            <Route path="/bank-communication" element={<BankCommunication />} />
            <Route path="/evidence" element={<Evidence />} />
            <Route path="/freeze-lien" element={<FreezeLien />} />
            <Route path="/investigation-status" element={<InvestigationStatus />} />
            <Route path="/report" element={<Report />} />
            <Route path="/risk-analysis" element={<RiskAnalysis />} />
            <Route path="/ai-assistant" element={<AIAssistant />} />
            <Route path="/similar-cases" element={<SimilarCases />} />
            <Route path="/csv-upload" element={<CSVUpload />} />
            <Route path="/fraud-network" element={<FraudNetwork />} />
            <Route path="/original-dashboard" element={<FraudDashboard />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>

        <footer className="app-footer">
          FRAUDGRAPH AI <span>•</span> FINANCIAL SECURITY INTELLIGENCE
        </footer>

      </main>
    </div>
  )
}

export default App
