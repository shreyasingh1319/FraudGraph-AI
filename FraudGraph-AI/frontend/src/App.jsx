
import { NavLink, Routes, Route, Navigate } from 'react-router-dom'
import FraudDashboard from './FraudDashboard'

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
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/complaint', label: 'Register Complaint / FIR' },
  { path: '/transaction', label: 'Transaction Details' },
  { path: '/beneficiary', label: 'Beneficiary Details' },
  { path: '/money-trail', label: 'Money Trail Investigation' },
  { path: '/bank-communication', label: 'Bank Communication' },
  { path: '/evidence', label: 'Evidence Management' },
  { path: '/freeze-lien', label: 'Freeze / Lien Management' },
  { path: '/investigation-status', label: 'Investigation Status' },
  { path: '/report', label: 'PDF Report' },
  { path: '/risk-analysis', label: 'Account Risk Analysis' },
  { path: '/ai-assistant', label: 'AI Investigation Assistant' },
  { path: '/similar-cases', label: 'Similar Case Finder' },
  { path: '/csv-upload', label: 'CSV Upload' },
  { path: '/fraud-network', label: 'Fraud Network Graph' }
]

function App() {
  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      background: '#070b18',
      color: '#e6edff',
      fontFamily: 'Arial'
    }}>
      <aside style={{
        width: '260px',
        minWidth: '260px',
        background: '#101a30',
        padding: '20px 12px',
        boxSizing: 'border-box'
      }}>
        <h2 style={{ color: '#60a5fa' }}>FraudGraph AI</h2>
        <p style={{ color: '#91a4c4', fontSize: '12px' }}>
          INVESTIGATION MENU
        </p>

        {menuItems.map((item, index) => (
          <NavLink
            key={item.path}
            to={item.path}
            style={({ isActive }) => ({
              display: 'block',
              padding: '11px 10px',
              margin: '5px 0',
              borderRadius: '6px',
              textDecoration: 'none',
              color: '#e6edff',
              background: isActive ? '#2563eb' : 'transparent',
              fontSize: '13px'
            })}
          >
            {String(index + 1).padStart(2, '0')} {item.label}
          </NavLink>
        ))}
      </aside>

      <main style={{
        flex: 1,
        minWidth: 0,
        padding: '30px'
      }}>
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
      </main>
    </div>
  )
}


export default App
