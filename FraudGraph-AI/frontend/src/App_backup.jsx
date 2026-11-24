
import { useEffect, useState } from 'react'
import axios from 'axios'
import FraudGraph from './FraudGraph'
import './App.css'

const API = 'http://127.0.0.1:8002'

function App() {
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [graphKey, setGraphKey] = useState(0)
  const [error, setError] = useState('')

  const [complaintId, setComplaintId] = useState('C001')
  const [investigation, setInvestigation] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')

  const [similarCases, setSimilarCases] = useState([])
  const [similarLoading, setSimilarLoading] = useState(false)
  const [similarError, setSimilarError] = useState('')

  const [csvFile, setCsvFile] = useState(null)
  const [uploadMessage, setUploadMessage] = useState('')
  const [uploading, setUploading] = useState(false)

  // Complaint registration form
  const [complaint, setComplaint] = useState({
    complaint_id: '',
    complainant_name: '',
    mobile: '',
    ncrp_acknowledgement: '',
    fir_number: '',
    fir_date: '',
    police_station: '',
    fraud_type: 'UPI Fraud',
    fraud_amount: ''
  })

  const [complaintMessage, setComplaintMessage] = useState('')
  const [complaintLoading, setComplaintLoading] = useState(false)

  const loadAccounts = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await axios.get(`${API}/risk-analysis`)
      setAccounts(response.data.accounts)
    } catch (err) {
      setError('Backend connection failed. Please check the backend server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAccounts()
  }, [])

  const handleComplaintChange = (event) => {
    const { name, value } = event.target

    setComplaint(previous => ({
      ...previous,
      [name]: value
    }))
  }

  const registerComplaint = async (event) => {
    event.preventDefault()
    setComplaintMessage('')

    if (!complaint.complaint_id.trim() ||
        !complaint.complainant_name.trim() ||
        !complaint.mobile.trim() ||
        !complaint.fraud_amount) {
      setComplaintMessage('Please fill all required fields.')
      return
    }

    setComplaintLoading(true)

    try {
      const payload = {
        ...complaint,
        fraud_amount: Number(complaint.fraud_amount)
      }

      await axios.post(`${API}/investigation/complaints`, payload)

      setComplaintMessage('Complaint registered successfully!')

      setComplaint({
        complaint_id: '',
        complainant_name: '',
        mobile: '',
        ncrp_acknowledgement: '',
        fir_number: '',
        fir_date: '',
        police_station: '',
        fraud_type: 'UPI Fraud',
        fraud_amount: ''
      })
    } catch (err) {
      setComplaintMessage(
        err.response?.data?.detail || 'Complaint registration failed.'
      )
    } finally {
      setComplaintLoading(false)
    }
  }

  const investigateComplaint = async () => {
    if (!complaintId.trim()) {
      setAiError('Please enter a complaint ID.')
      return
    }

    setAiLoading(true)
    setAiError('')
    setInvestigation('')

    try {
      const response = await axios.get(
        `${API}/ai-investigation/${encodeURIComponent(complaintId.trim())}`
      )
      setInvestigation(response.data.ai_explanation)
    } catch (err) {
      setAiError(err.response?.data?.detail || 'Investigation failed.')
    } finally {
      setAiLoading(false)
    }
  }

  const findSimilarCases = async () => {
    if (!complaintId.trim()) {
      setSimilarError('Please enter a complaint ID.')
      return
    }

    setSimilarLoading(true)
    setSimilarError('')
    setSimilarCases([])

    try {
      const response = await axios.get(
        `${API}/similar-cases/${encodeURIComponent(complaintId.trim())}`
      )
      setSimilarCases(response.data.similar_cases)
    } catch (err) {
      setSimilarError(
        err.response?.data?.detail || 'Unable to find similar cases.'
      )
    } finally {
      setSimilarLoading(false)
    }
  }

  const uploadCSV = async () => {
    if (!csvFile) {
      setUploadMessage('Please select a CSV file first.')
      return
    }

    const formData = new FormData()
    formData.append('file', csvFile)

    setUploading(true)
    setUploadMessage('')

    try {
      const response = await axios.post(`${API}/upload-csv`, formData)

      setUploadMessage(
        `Success! ${response.data.complaints_processed} complaints uploaded.`
      )

      setCsvFile(null)
      await loadAccounts()
      setGraphKey(previous => previous + 1)
    } catch (err) {
      setUploadMessage(
        err.response?.data?.detail || 'CSV upload failed.'
      )
    } finally {
      setUploading(false)
    }
  }

  const getRiskColor = (level) => {
    if (level === 'High') return '#ff6b6b'
    if (level === 'Medium') return '#fbbf24'
    return '#34d399'
  }

  const inputStyle = {
    display: 'block',
    width: '100%',
    maxWidth: '500px',
    padding: '11px',
    margin: '9px 0 16px',
    borderRadius: '6px',
    border: '1px solid #405477',
    background: '#101a30',
    color: '#e6edff',
    boxSizing: 'border-box'
  }

  return (
    <div style={{
      padding: '30px',
      fontFamily: 'Arial',
      background: '#070b18',
      color: '#e6edff',
      minHeight: '100vh'
    }}>

      <h1>FraudGraph AI</h1>
      <p>Financial Fraud Network Detection Dashboard</p>

      {/* Complaint / FIR Registration */}
      <section>
        <h2>Register Complaint / FIR</h2>
        <p>Enter the complainant and fraud details to register a case.</p>

        <form onSubmit={registerComplaint}>
          <label>Complaint ID *</label>
          <input
            style={inputStyle}
            name="complaint_id"
            value={complaint.complaint_id}
            onChange={handleComplaintChange}
            placeholder="Example: INV002"
            required
          />

          <label>Complainant Name *</label>
          <input
            style={inputStyle}
            name="complainant_name"
            value={complaint.complainant_name}
            onChange={handleComplaintChange}
            placeholder="Enter complainant name"
            required
          />

          <label>Mobile Number *</label>
          <input
            style={inputStyle}
            name="mobile"
            value={complaint.mobile}
            onChange={handleComplaintChange}
            placeholder="Enter mobile number"
            required
          />

          <label>NCRP Acknowledgement Number</label>
          <input
            style={inputStyle}
            name="ncrp_acknowledgement"
            value={complaint.ncrp_acknowledgement}
            onChange={handleComplaintChange}
            placeholder="Enter NCRP number"
          />

          <label>FIR Number</label>
          <input
            style={inputStyle}
            name="fir_number"
            value={complaint.fir_number}
            onChange={handleComplaintChange}
            placeholder="Enter FIR number"
          />

          <label>FIR Date</label>
          <input
            style={inputStyle}
            type="date"
            name="fir_date"
            value={complaint.fir_date}
            onChange={handleComplaintChange}
          />

          <label>Police Station</label>
          <input
            style={inputStyle}
            name="police_station"
            value={complaint.police_station}
            onChange={handleComplaintChange}
            placeholder="Enter police station"
          />

          <label>Fraud Type</label>
          <select
            style={inputStyle}
            name="fraud_type"
            value={complaint.fraud_type}
            onChange={handleComplaintChange}
          >
            <option value="UPI Fraud">UPI Fraud</option>
            <option value="Phishing">Phishing</option>
            <option value="Investment Fraud">Investment Fraud</option>
            <option value="Credit Card Fraud">Credit Card Fraud</option>
            <option value="Internet Banking Fraud">Internet Banking Fraud</option>
            <option value="Other">Other</option>
          </select>

          <label>Fraud Amount (₹) *</label>
          <input
            style={inputStyle}
            type="number"
            min="1"
            name="fraud_amount"
            value={complaint.fraud_amount}
            onChange={handleComplaintChange}
            placeholder="Enter cheated amount"
            required
          />

          <button type="submit" disabled={complaintLoading}>
            {complaintLoading ? 'Registering...' : 'Register Complaint'}
          </button>
        </form>

        {complaintMessage && (
          <p style={{ color: complaintMessage.includes('successfully') ? '#34d399' : '#ff7777' }}>
            {complaintMessage}
          </p>
        )}
      </section>

      {/* Account Risk Analysis */}
      <section>
        <h2>Account Risk Analysis</h2>

        <button onClick={() => {
          loadAccounts()
          setGraphKey(previous => previous + 1)
        }}>
          Refresh Analysis
        </button>

        {loading && <p>Loading account data...</p>}
        {error && <p style={{ color: '#ff7777' }}>{error}</p>}

        {!loading && !error && (
          <>
            <h3>Total Accounts: {accounts.length}</h3>

            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Account ID</th>
                    <th>Complaints</th>
                    <th>Transaction Amount</th>
                    <th>Shared Identifiers</th>
                    <th>Network Connections</th>
                    <th>Risk Score</th>
                    <th>Risk Level</th>
                  </tr>
                </thead>

                <tbody>
                  {accounts.map(account => (
                    <tr key={account.account_id}>
                      <td>{account.account_id}</td>
                      <td>{account.complaint_count}</td>
                      <td>
                        ₹{Number(account.total_amount).toLocaleString('en-IN')}
                      </td>
                      <td>{account.shared_identifiers}</td>
                      <td>{account.network_connections}</td>
                      <td><strong>{account.risk_score}/100</strong></td>
                      <td>
                        <span style={{
                          color: getRiskColor(account.risk_level),
                          fontWeight: 'bold'
                        }}>
                          {account.risk_level}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p style={{ fontSize: '12px', marginTop: '12px' }}>
              Risk scores are rule-based investigation indicators,
              not confirmed fraud probabilities.
            </p>
          </>
        )}
      </section>

      {/* AI Investigation Assistant */}
      <section>
        <h2>AI Investigation Assistant</h2>
        <p>Enter a complaint ID to find connected complaints and investigation clues.</p>

        <input
          type="text"
          value={complaintId}
          onChange={event => setComplaintId(event.target.value)}
          placeholder="Enter complaint ID, e.g. C001"
        />

        <button onClick={investigateComplaint} disabled={aiLoading}>
          {aiLoading ? 'Investigating...' : 'Investigate'}
        </button>

        {aiError && <p style={{ color: '#ff7777' }}>{aiError}</p>}

        {investigation && (
          <div style={{
            marginTop: '20px',
            padding: '18px',
            background: '#172440',
            border: '1px solid #30466b',
            borderRadius: '8px',
            whiteSpace: 'pre-wrap',
            lineHeight: '1.6'
          }}>
            <h3>Investigation Result</h3>
            {investigation}
          </div>
        )}
      </section>

      {/* Similar Case Finder */}
      <section>
        <h2>Similar Case Finder</h2>
        <p>Find complaints connected through shared identifiers.</p>

        <p>Complaint ID: <strong>{complaintId}</strong></p>

        <button onClick={findSimilarCases} disabled={similarLoading}>
          {similarLoading ? 'Searching...' : 'Find Similar Cases'}
        </button>

        {similarError && (
          <p style={{ color: '#ff7777' }}>{similarError}</p>
        )}

        {!similarLoading && !similarError && similarCases.length === 0 && (
          <p>No results yet. Click Find Similar Cases to search.</p>
        )}

        {similarCases.length > 0 && (
          <div>
            <h3>Found {similarCases.length} similar complaint(s)</h3>

            {similarCases.map(item => (
              <div key={item.similar_complaint_id} style={{
                background: '#172440',
                border: '1px solid #30466b',
                padding: '15px',
                marginTop: '12px',
                borderRadius: '8px'
              }}>
                <h4>Complaint: {item.similar_complaint_id}</h4>
                <p>Type: {item.complaint_type}</p>
                <p>Shared identifiers: {item.shared_count}</p>
                <p>
                  Similarity Score: {Math.round((item.shared_count / 3) * 100)}%
                </p>

                {item.shared_entities.map((entity, index) => (
                  <p key={index}>
                    {entity.entity_type}: {entity.entity_id}
                  </p>
                ))}
              </div>
            ))}
          </div>
        )}

        <p style={{ color: '#91a4c4', fontSize: '13px' }}>
          Shared identifiers are investigation leads, not proof of fraud.
        </p>
      </section>

      {/* CSV Upload */}
      <section>
        <h2>Upload Fraud Complaints</h2>
        <p>Select a CSV file containing complaint records.</p>

        <input
          type="file"
          accept=".csv"
          onChange={event => {
            setCsvFile(event.target.files[0] || null)
            setUploadMessage('')
          }}
        />

        <button onClick={uploadCSV} disabled={uploading}>
          {uploading ? 'Uploading...' : 'Upload CSV'}
        </button>

        {uploadMessage && <p>{uploadMessage}</p>}
      </section>

      {/* Fraud Network Graph */}
      <FraudGraph key={graphKey} />

    </div>
  )
}

export default App
