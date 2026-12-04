
import { useEffect, useState } from 'react'
import axios from 'axios'
import FraudGraph from './FraudGraph'
import './App.css'

const API = 'http://127.0.0.1:8003'

function InvestigationPage({ activePage }) {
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
// Transaction registration form
const [transaction, setTransaction] = useState({
  complaint_id: '',
  transaction_id: '',
  utr_number: '',
  transaction_date: '',
  sender_account: '',
  beneficiary_account: '',
  bank_name: '',
  amount: ''
})

const [transactionMessage, setTransactionMessage] = useState('')
const [transactionLoading, setTransactionLoading] = useState(false)

// Beneficiary registration form
const [beneficiary, setBeneficiary] = useState({
  complaint_id: '',
  transaction_id: '',
  account_holder: '',
  account_number: '',
  bank_name: '',
  amount: '',
  utr_number: '',
  credit_date: ''
})

const [beneficiaryMessage, setBeneficiaryMessage] = useState('')
const [beneficiaryLoading, setBeneficiaryLoading] = useState(false)
// Money Trail registration form
const [moneyTrail, setMoneyTrail] = useState({
  complaint_id: '',
  transaction_id: '',
  source_account: '',
  destination_account: '',
  destination_holder: '',
  destination_bank: '',
  utr_number: '',
  amount: '',
  transfer_date: '',
  layer: 2
})

const [moneyTrailMessage, setMoneyTrailMessage] = useState('')
const [moneyTrailLoading, setMoneyTrailLoading] = useState(false)

// Bank Communication form
const [bankCommunication, setBankCommunication] = useState({
  complaint_id: '',
  communication_id: '',
  bank_name: '',
  nodal_officer: '',
  email: '',
  notice_number: '',
  notice_date: '',
  response_date: '',
  bank_response: '',
  communication_status: ''
})

const [bankMessage, setBankMessage] = useState('')
const [bankLoading, setBankLoading] = useState(false)

// Evidence Management form
const [evidence, setEvidence] = useState({
  complaint_id: '',
  evidence_id: '',
  evidence_type: '',
  description: '',
  file_reference: '',
  collected_date: '',
  collected_by: ''
})

const [evidenceMessage, setEvidenceMessage] = useState('')
const [evidenceLoading, setEvidenceLoading] = useState(false)

// Freeze / Lien Management form
const [freezeRecord, setFreezeRecord] = useState({
  complaint_id: '',
  freeze_id: '',
  account_number: '',
  bank_name: '',
  frozen_amount: '',
  lien_amount: '',
  pending_amount: '',
  freeze_date: '',
  order_number: '',
  action_status: '',
  remarks: ''
})

const [freezeMessage, setFreezeMessage] = useState('')
const [freezeLoading, setFreezeLoading] = useState(false)

// Investigation Status form
const [investigationStatus, setInvestigationStatus] = useState({
  complaint_id: '',
  investigation_status: '',
  last_action_taken: '',
  next_action: '',
  investigating_officer: '',
  follow_up_date: '',
  investigation_remarks: ''
})

const [statusMessage, setStatusMessage] = useState('')
const [statusLoading, setStatusLoading] = useState(false)
// PDF Investigation Report
const [reportLoading, setReportLoading] = useState(false)
const [reportMessage, setReportMessage] = useState('')

const [reportComplaintId, setReportComplaintId] = useState('INV001')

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
    if (activePage === 'dashboard' || activePage === 'risk-analysis') {
      loadAccounts()
    }
  }, [activePage])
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

  if (
    !complaint.complaint_id.trim() ||
    !complaint.complainant_name.trim() ||
    !complaint.mobile.trim() ||
    !complaint.fraud_amount
  ) {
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

const handleTransactionChange = (event) => {
  const { name, value } = event.target
  setTransaction(previous => ({ ...previous, [name]: value }))
}

const addTransaction = async (event) => {
  event.preventDefault()
  setTransactionMessage('')
  setTransactionLoading(true)

  try {
    const payload = {
      ...transaction,
      transaction_date: transaction.transaction_date
        ? `${transaction.transaction_date.replace('T', ' ')}:00`
        : '',
      amount: Number(transaction.amount)
    }

    await axios.post(`${API}/investigation/transactions`, payload)

    setTransactionMessage('Transaction details saved successfully!')

    setTransaction({
      complaint_id: '',
      transaction_id: '',
      utr_number: '',
      transaction_date: '',
      sender_account: '',
      beneficiary_account: '',
      bank_name: '',
      amount: ''
    })
  } catch (err) {
    setTransactionMessage(
      err.response?.data?.detail || 'Unable to save transaction details.'
    )
  } finally {
    setTransactionLoading(false)
  }
}

const handleBeneficiaryChange = (event) => {
  const { name, value } = event.target
  setBeneficiary(previous => ({ ...previous, [name]: value }))
}

const addBeneficiary = async (event) => {
  event.preventDefault()
  setBeneficiaryMessage('')
  setBeneficiaryLoading(true)

  try {
    const payload = {
      ...beneficiary,
      amount: Number(beneficiary.amount)
    }

    await axios.post(`${API}/investigation/beneficiaries`, payload)

    setBeneficiaryMessage('Beneficiary details saved successfully!')

    setBeneficiary({
      complaint_id: '',
      transaction_id: '',
      account_holder: '',
      account_number: '',
      bank_name: '',
      amount: '',
      utr_number: '',
      credit_date: ''
    })
  } catch (err) {
    setBeneficiaryMessage(
      err.response?.data?.detail || 'Unable to save beneficiary details.'
    )
  } finally {
    setBeneficiaryLoading(false)
  }
}

const handleMoneyTrailChange = (event) => {
  const { name, value } = event.target
  setMoneyTrail(previous => ({ ...previous, [name]: value }))
}

const addMoneyTrail = async (event) => {
  event.preventDefault()
  setMoneyTrailMessage('')
  setMoneyTrailLoading(true)

  try {
    const payload = {
      ...moneyTrail,
      amount: Number(moneyTrail.amount),
      transfer_date: moneyTrail.transfer_date
        ? `${moneyTrail.transfer_date.replace('T', ' ')}:00`
        : ''
    }

    await axios.post(`${API}/investigation/money-trail`, payload)

    setMoneyTrailMessage('Money trail details saved successfully!')

    setMoneyTrail({
      complaint_id: '',
      transaction_id: '',
      source_account: '',
      destination_account: '',
      destination_holder: '',
      destination_bank: '',
      utr_number: '',
      amount: '',
      transfer_date: '',
      layer: 2
    })
  } catch (err) {
    setMoneyTrailMessage(
      err.response?.data?.detail || 'Unable to save money trail details.'
    )
  } finally {
    setMoneyTrailLoading(false)
  }
}

const handleBankChange = (event) => {
  const { name, value } = event.target
  setBankCommunication(previous => ({
    ...previous,
    [name]: value
  }))
}

const addBankCommunication = async (event) => {
  event.preventDefault()
  setBankMessage('')
  setBankLoading(true)

  try {
    const payload = { ...bankCommunication }

    await axios.post(
      `${API}/investigation/bank-communications`,
      payload
    )

    setBankMessage('Bank communication saved successfully!')

    setBankCommunication({
      complaint_id: '',
      communication_id: '',
      bank_name: '',
      nodal_officer: '',
      email: '',
      notice_number: '',
      notice_date: '',
      response_date: '',
      bank_response: '',
      communication_status: ''
    })
  } catch (err) {
    setBankMessage(
      err.response?.data?.detail ||
      'Unable to save bank communication.'
    )
  } finally {
    setBankLoading(false)
  }
}
const handleEvidenceChange = (event) => {
  const { name, value } = event.target
  setEvidence(previous => ({
    ...previous,
    [name]: value
  }))
}

const addEvidence = async (event) => {
  event.preventDefault()
  setEvidenceMessage('')
  setEvidenceLoading(true)

  try {
    await axios.post(
      `${API}/investigation/evidence`,
      { ...evidence }
    )

    setEvidenceMessage('Evidence details saved successfully!')

    setEvidence({
      complaint_id: '',
      evidence_id: '',
      evidence_type: '',
      description: '',
      file_reference: '',
      collected_date: '',
      collected_by: ''
    })
  } catch (err) {
    setEvidenceMessage(
      err.response?.data?.detail ||
      'Unable to save evidence details.'
    )
  } finally {
    setEvidenceLoading(false)
  }
}

const handleFreezeChange = (event) => {
  const { name, value } = event.target
  setFreezeRecord(previous => ({
    ...previous,
    [name]: value
  }))
}

const addFreezeRecord = async (event) => {
  event.preventDefault()
  setFreezeMessage('')
  setFreezeLoading(true)

  try {
    const payload = {
      ...freezeRecord,
      frozen_amount: Number(freezeRecord.frozen_amount),
      lien_amount: Number(freezeRecord.lien_amount),
      pending_amount: Number(freezeRecord.pending_amount)
    }

    await axios.post(
      `${API}/investigation/freeze-records`,
      payload
    )

    setFreezeMessage('Freeze / lien record saved successfully!')

    setFreezeRecord({
      complaint_id: '',
      freeze_id: '',
      account_number: '',
      bank_name: '',
      frozen_amount: '',
      lien_amount: '',
      pending_amount: '',
      freeze_date: '',
      order_number: '',
      action_status: '',
      remarks: ''
    })
  } catch (err) {
    setFreezeMessage(
      err.response?.data?.detail ||
      'Unable to save freeze / lien record.'
    )
  } finally {
    setFreezeLoading(false)
  }
}

const handleStatusChange = (event) => {
  const { name, value } = event.target
  setInvestigationStatus(previous => ({
    ...previous,
    [name]: value
  }))
}

const updateInvestigationStatus = async (event) => {
  event.preventDefault()
  setStatusMessage('')
  setStatusLoading(true)

  try {
    await axios.post(
      `${API}/investigation/status`,
      { ...investigationStatus }
    )

    setStatusMessage('Investigation status updated successfully!')

    setInvestigationStatus({
      complaint_id: '',
      investigation_status: '',
      last_action_taken: '',
      next_action: '',
      investigating_officer: '',
      follow_up_date: '',
      investigation_remarks: ''
    })
  } catch (err) {
    setStatusMessage(
      err.response?.data?.detail ||
      'Unable to update investigation status.'
    )
  } finally {
    setStatusLoading(false)
  }
}

const downloadInvestigationReport = async () => {
  const id = reportComplaintId.trim()

  if (!id) {
    setReportMessage('Please enter a complaint ID first.')
    return
  }

  setReportLoading(true)
  setReportMessage('')

  try {
    const response = await axios.get(
      `${API}/investigation/report/${encodeURIComponent(id)}`,
      { responseType: 'blob' }
    )

    const fileURL = window.URL.createObjectURL(
      new Blob([response.data], { type: 'application/pdf' })
    )

    const link = document.createElement('a')
    link.href = fileURL
    link.download = `Investigation_Report_${id}.pdf`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(fileURL)

    setReportMessage('PDF report downloaded successfully!')
  } catch (err) {
    setReportMessage('Unable to download report. Check the complaint ID and backend.')
  } finally {
    setReportLoading(false)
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
      setAiError(
        err.response?.data?.detail || 'Investigation failed.'
      )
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
      const response = await axios.post(
        `${API}/upload-csv`,
        formData
      )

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

const totalAccounts = accounts.length;

const highRiskCount = accounts.filter(
  account => account.risk_level === 'High'
).length;

const mediumRiskCount = accounts.filter(
  account => account.risk_level === 'Medium'
).length;

const lowRiskCount = accounts.filter(
  account => account.risk_level === 'Low'
).length;

const totalAmount = accounts.reduce(
  (sum, account) => sum + Number(account.total_amount || 0),
  0
);


  return (
    <div style={{ minHeight: '100vh', color: '#e6edff' }}>
      {(activePage === 'complaint') && (
        <section id="register-complaint">
  <h2>Register Complaint / FIR</h2>
  <p>Enter complainant and fraud details to register a case.</p>

  <form onSubmit={registerComplaint}>
    <label>Complaint ID *</label>
    <input style={inputStyle} name="complaint_id"
      value={complaint.complaint_id}
      onChange={handleComplaintChange}
      placeholder="Example: INV002" required />

    <label>Complainant Name *</label>
    <input style={inputStyle} name="complainant_name"
      value={complaint.complainant_name}
      onChange={handleComplaintChange}
      placeholder="Enter complainant name" required />

    <label>Mobile Number *</label>
    <input style={inputStyle} name="mobile"
      value={complaint.mobile}
      onChange={handleComplaintChange}
      placeholder="Enter mobile number" required />

    <label>NCRP Acknowledgement Number</label>
    <input style={inputStyle} name="ncrp_acknowledgement"
      value={complaint.ncrp_acknowledgement}
      onChange={handleComplaintChange}
      placeholder="Enter NCRP number" />

    <label>FIR Number</label>
    <input style={inputStyle} name="fir_number"
      value={complaint.fir_number}
      onChange={handleComplaintChange}
      placeholder="Enter FIR number" />

    <label>FIR Date</label>
    <input style={inputStyle} type="date" name="fir_date"
      value={complaint.fir_date}
      onChange={handleComplaintChange} />

    <label>Police Station</label>
    <input style={inputStyle} name="police_station"
      value={complaint.police_station}
      onChange={handleComplaintChange}
      placeholder="Enter police station" />

    <label>Fraud Type</label>
    <select style={inputStyle} name="fraud_type"
      value={complaint.fraud_type}
      onChange={handleComplaintChange}>
      <option value="UPI Fraud">UPI Fraud</option>
      <option value="Phishing">Phishing</option>
      <option value="Investment Fraud">Investment Fraud</option>
      <option value="Credit Card Fraud">Credit Card Fraud</option>
      <option value="Internet Banking Fraud">Internet Banking Fraud</option>
      <option value="Other">Other</option>
    </select>

    <label>Fraud Amount (₹) *</label>
    <input style={inputStyle} type="number" min="1"
      name="fraud_amount"
      value={complaint.fraud_amount}
      onChange={handleComplaintChange}
      placeholder="Enter cheated amount" required />

    <button type="submit" disabled={complaintLoading}>
      {complaintLoading ? 'Registering...' : 'Register Complaint'}
    </button>
  </form>

  {complaintMessage && (
    <p style={{
      color: complaintMessage.includes('successfully')
        ? '#34d399'
        : '#ff7777'
    }}>
      {complaintMessage}
    </p>
  )}
</section>
      )}
      {(activePage === 'transaction') && (
        <section>
  <h2>Add Transaction Details</h2>
  <p>Record the transaction linked to a registered complaint.</p>

  <form onSubmit={addTransaction}>
    <label>Complaint ID *</label>
    <input style={inputStyle} name="complaint_id" value={transaction.complaint_id} onChange={handleTransactionChange} placeholder="Example: INV002" required />

    <label>Transaction ID *</label>
    <input style={inputStyle} name="transaction_id" value={transaction.transaction_id} onChange={handleTransactionChange} placeholder="Example: TXN-INV002" required />

    <label>UTR Number *</label>
    <input style={inputStyle} name="utr_number" value={transaction.utr_number} onChange={handleTransactionChange} placeholder="Enter UTR number" required />

    <label>Transaction Date *</label>
    <input style={inputStyle} type="datetime-local" name="transaction_date" value={transaction.transaction_date} onChange={handleTransactionChange} required />

    <label>Sender Account *</label>
    <input style={inputStyle} name="sender_account" value={transaction.sender_account} onChange={handleTransactionChange} placeholder="Enter sender account" required />

    <label>Beneficiary Account *</label>
    <input style={inputStyle} name="beneficiary_account" value={transaction.beneficiary_account} onChange={handleTransactionChange} placeholder="Enter beneficiary account" required />

    <label>Bank Name *</label>
    <input style={inputStyle} name="bank_name" value={transaction.bank_name} onChange={handleTransactionChange} placeholder="Enter bank name" required />

    <label>Amount (₹) *</label>
    <input style={inputStyle} type="number" min="1" name="amount" value={transaction.amount} onChange={handleTransactionChange} placeholder="Enter transaction amount" required />

    <button type="submit" disabled={transactionLoading}>
      {transactionLoading ? 'Saving...' : 'Save Transaction'}
    </button>
  </form>

  {transactionMessage && (
    <p style={{
      color: transactionMessage.includes('successfully') ? '#34d399' : '#ff7777'
    }}>
      {transactionMessage}
    </p>
  )}
</section>
      )}
      {(activePage === 'beneficiary') && (
        <section>
  <h2>Add Beneficiary Details</h2>
  <p>Record the bank account that received the fraud amount.</p>

  <form onSubmit={addBeneficiary}>
   <label>Complaint ID *</label>
    <input style={inputStyle} name="complaint_id" value={beneficiary.complaint_id} onChange={handleBeneficiaryChange} placeholder="Example: INV002" required />

    <label>Transaction ID *</label>
    <input style={inputStyle} name="transaction_id" value={beneficiary.transaction_id} onChange={handleBeneficiaryChange} placeholder="Example: TXN-INV002" required />

    <label>Account Holder Name *</label>
    <input style={inputStyle} name="account_holder" value={beneficiary.account_holder} onChange={handleBeneficiaryChange} placeholder="Enter account holder name" required />

    <label>Beneficiary Account Number *</label>
    <input style={inputStyle} name="account_number" value={beneficiary.account_number} onChange={handleBeneficiaryChange} placeholder="Enter account number" required />

    <label>Bank Name *</label>
    <input style={inputStyle} name="bank_name" value={beneficiary.bank_name} onChange={handleBeneficiaryChange} placeholder="Enter bank name" required />

    <label>Amount Received (₹) *</label>
    <input style={inputStyle} type="number" min="1" name="amount" value={beneficiary.amount} onChange={handleBeneficiaryChange} placeholder="Enter amount received" required />

    <label>UTR Number *</label>
    <input style={inputStyle} name="utr_number" value={beneficiary.utr_number} onChange={handleBeneficiaryChange} placeholder="Enter UTR number" required />

    <label>Credit Date *</label>
    <input style={inputStyle} type="date" name="credit_date" value={beneficiary.credit_date} onChange={handleBeneficiaryChange} required />

    <button type="submit" disabled={beneficiaryLoading}>
      {beneficiaryLoading ? 'Saving...' : 'Save Beneficiary'}
    </button>
  </form>

  {beneficiaryMessage && (
    <p style={{
      color: beneficiaryMessage.includes('successfully') ? '#34d399' : '#ff7777'
    }}>
      {beneficiaryMessage}
    </p>
  )}
</section>
      )}
      {(activePage === 'money-trail') && (
        <section>
  <h2>Money Trail Investigation (Layer 2)</h2>
  <p>Record the transfer of fraud money between accounts.</p>

  <form onSubmit={addMoneyTrail}>
    <label>Complaint ID *</label>
    <input style={inputStyle} name="complaint_id" value={moneyTrail.complaint_id} onChange={handleMoneyTrailChange} required />

    <label>Transaction ID *</label>
    <input style={inputStyle} name="transaction_id" value={moneyTrail.transaction_id} onChange={handleMoneyTrailChange} required />

    <label>Source Account *</label>
    <input style={inputStyle} name="source_account" value={moneyTrail.source_account} onChange={handleMoneyTrailChange} required />

    <label>Destination Account *</label>
    <input style={inputStyle} name="destination_account" value={moneyTrail.destination_account} onChange={handleMoneyTrailChange} required />

    <label>Destination Account Holder *</label>
    <input style={inputStyle} name="destination_holder" value={moneyTrail.destination_holder} onChange={handleMoneyTrailChange} required />

    <label>Destination Bank *</label>
    <input style={inputStyle} name="destination_bank" value={moneyTrail.destination_bank} onChange={handleMoneyTrailChange} required />

    <label>UTR Number *</label>
    <input style={inputStyle} name="utr_number" value={moneyTrail.utr_number} onChange={handleMoneyTrailChange} required />

    <label>Transfer Amount (₹) *</label>
    <input style={inputStyle} type="number" min="1" name="amount" value={moneyTrail.amount} onChange={handleMoneyTrailChange} required />

    <label>Transfer Date *</label>
    <input style={inputStyle} type="datetime-local" name="transfer_date" value={moneyTrail.transfer_date} onChange={handleMoneyTrailChange} required />

    <button type="submit" disabled={moneyTrailLoading}>
      {moneyTrailLoading ? 'Saving...' : 'Save Money Trail'}
    </button>
  </form>

  {moneyTrailMessage && (
    <p style={{
      color: moneyTrailMessage.includes('successfully') ? '#34d399' : '#ff7777'
    }}>
      {moneyTrailMessage}
    </p>
  )}
</section>
      )}
      {(activePage === 'bank-communication') && (
        <section>
  <h2>Bank Communication</h2>
  <p>Record official communication between the investigating officer and the bank.</p>

  <form onSubmit={addBankCommunication}>
    <label>Complaint ID *</label>
    <input style={inputStyle} name="complaint_id" value={bankCommunication.complaint_id} onChange={handleBankChange} placeholder="Example: INV002" required />

    <label>Communication ID *</label>
    <input style={inputStyle} name="communication_id" value={bankCommunication.communication_id} onChange={handleBankChange} placeholder="Example: COMM-INV002" required />

    <label>Bank Name *</label>
    <input style={inputStyle} name="bank_name" value={bankCommunication.bank_name} onChange={handleBankChange} placeholder="Enter bank name" required />

    <label>Nodal Officer *</label>
    <input style={inputStyle} name="nodal_officer" value={bankCommunication.nodal_officer} onChange={handleBankChange} placeholder="Enter nodal officer name" required />

    <label>Email *</label>
    <input style={inputStyle} type="email" name="email" value={bankCommunication.email} onChange={handleBankChange} placeholder="Enter official email" required />

    <label>Notice Number *</label>
    <input style={inputStyle} name="notice_number" value={bankCommunication.notice_number} onChange={handleBankChange} placeholder="Enter notice number" required />

    <label>Notice Date *</label>
    <input style={inputStyle} type="date" name="notice_date" value={bankCommunication.notice_date} onChange={handleBankChange} required />

    <label>Response Date *</label>
    <input style={inputStyle} type="date" name="response_date" value={bankCommunication.response_date} onChange={handleBankChange} required />

    <label>Bank Response *</label>
    <textarea style={inputStyle} name="bank_response" value={bankCommunication.bank_response} onChange={handleBankChange} placeholder="Enter bank response or remarks" required />

    <label>Communication Status *</label>
    <select style={inputStyle} name="communication_status" value={bankCommunication.communication_status} onChange={handleBankChange} required>
      <option value="">Select status</option>
      <option value="Pending">Pending</option>
      <option value="Sent">Sent</option>
      <option value="Responded">Responded</option>
      <option value="Completed">Completed</option>
    </select>

    <button type="submit" disabled={bankLoading}>
      {bankLoading ? 'Saving...' : 'Save Bank Communication'}
    </button>
  </form>

  {bankMessage && (
    <p style={{
      color: bankMessage.includes('successfully') ? '#34d399' : '#ff7777'
    }}>
      {bankMessage}
    </p>
  )}
</section>
      )}
      {(activePage === 'evidence') && (
        <section>
  <h2>Evidence Management</h2>
  <p>Record evidence details linked to a cybercrime complaint.</p>

  <form onSubmit={addEvidence}>
    <label>Complaint ID *</label>
    <input
      style={inputStyle}
      name="complaint_id"
      value={evidence.complaint_id}
      onChange={handleEvidenceChange}
      placeholder="Example: INV002"
      required
    />

    <label>Evidence ID *</label>
    <input
      style={inputStyle}
      name="evidence_id"
      value={evidence.evidence_id}
      onChange={handleEvidenceChange}
      placeholder="Example: EVD-INV002"
      required
    />

    <label>Evidence Type *</label>
    <select
      style={inputStyle}
      name="evidence_type"
      value={evidence.evidence_type}
      onChange={handleEvidenceChange}
      required
    >
      <option value="">Select evidence type</option>
      <option value="Screenshot">Screenshot</option>
      <option value="Bank Statement">Bank Statement</option>
      <option value="Transaction Record">Transaction Record</option>
      <option value="Email">Email</option>
      <option value="Chat or Message">Chat or Message</option>
      <option value="Other">Other</option>
    </select>

    <label>Description *</label>
    <textarea
      style={inputStyle}
      name="description"
      value={evidence.description}
      onChange={handleEvidenceChange}
      placeholder="Describe the evidence"
      required
    />

    <label>File Reference *</label>
    <input
      style={inputStyle}
      name="file_reference"
      value={evidence.file_reference}
      onChange={handleEvidenceChange}
      placeholder="Example: evidence_INV002.png"
      required
    />

    <label>Collection Date *</label>
    <input
      style={inputStyle}
      type="date"
      name="collected_date"
      value={evidence.collected_date}
      onChange={handleEvidenceChange}
      required
    />

    <label>Collected By *</label>
    <input
      style={inputStyle}
      name="collected_by"
      value={evidence.collected_by}
      onChange={handleEvidenceChange}
      placeholder="Example: Demo Investigator"
      required
    />

    <button type="submit" disabled={evidenceLoading}>
      {evidenceLoading ? 'Saving...' : 'Save Evidence Details'}
    </button>
  </form>

  {evidenceMessage && (
    <p style={{
      color: evidenceMessage.includes('successfully')
        ? '#34d399'
        : '#ff7777'
    }}>
      {evidenceMessage}
    </p>
  )}
</section>
      )}
      {(activePage === 'freeze-lien') && (
        <section>
  <h2>Freeze / Lien Management</h2>
  <p>Record account freeze and lien actions for an investigation.</p>

  <form onSubmit={addFreezeRecord}>
    <label>Complaint ID *</label>
    <input style={inputStyle} name="complaint_id" value={freezeRecord.complaint_id} onChange={handleFreezeChange} placeholder="Example: INV002" required />

    <label>Freeze ID *</label>
    <input style={inputStyle} name="freeze_id" value={freezeRecord.freeze_id} onChange={handleFreezeChange} placeholder="Example: FRZ-INV002" required />

    <label>Account Number *</label>
    <input style={inputStyle} name="account_number" value={freezeRecord.account_number} onChange={handleFreezeChange} placeholder="Use a fictional or masked account number" required />

    <label>Bank Name *</label>
    <input style={inputStyle} name="bank_name" value={freezeRecord.bank_name} onChange={handleFreezeChange} placeholder="Enter bank name" required />

    <label>Frozen Amount *</label>
    <input style={inputStyle} type="number" min="0" name="frozen_amount" value={freezeRecord.frozen_amount} onChange={handleFreezeChange} placeholder="Enter amount" required />

    <label>Lien Amount *</label>
    <input style={inputStyle} type="number" min="0" name="lien_amount" value={freezeRecord.lien_amount} onChange={handleFreezeChange} placeholder="Enter amount" required />

    <label>Pending Amount *</label>
    <input style={inputStyle} type="number" min="0" name="pending_amount" value={freezeRecord.pending_amount} onChange={handleFreezeChange} placeholder="Enter amount" required />

    <label>Freeze Date *</label>
    <input style={inputStyle} type="date" name="freeze_date" value={freezeRecord.freeze_date} onChange={handleFreezeChange} required />

    <label>Order Number *</label>
    <input style={inputStyle} name="order_number" value={freezeRecord.order_number} onChange={handleFreezeChange} placeholder="Example: ORDER-INV002" required />

    <label>Action Status *</label>
    <select style={inputStyle} name="action_status" value={freezeRecord.action_status} onChange={handleFreezeChange} required>
      <option value="">Select status</option>
      <option value="Requested">Requested</option>
       <option value="Pending">Pending</option>
      <option value="Partially Frozen">Partially Frozen</option>
      <option value="Frozen">Frozen</option>
      <option value="Rejected">Rejected</option>
      <option value="Released">Released</option>
    </select>

    <label>Remarks</label>
    <textarea style={inputStyle} name="remarks" value={freezeRecord.remarks} onChange={handleFreezeChange} placeholder="Enter remarks" />

    <button type="submit" disabled={freezeLoading}>
      {freezeLoading ? 'Saving...' : 'Save Freeze / Lien Record'}
    </button>
  </form>

  {freezeMessage && (
    <p style={{
      color: freezeMessage.includes('successfully')
        ? '#34d399'
        : '#ff7777'
    }}>
      {freezeMessage}
    </p>
  )}
</section>
      )}
      {(activePage === 'investigation-status') && (
        <section>
  <h2>Investigation Status Management</h2>
  <p>Track the progress and next actions for each complaint.</p>

  <form onSubmit={updateInvestigationStatus}>
    <label>Complaint ID *</label>
    <input
      style={inputStyle}
      name="complaint_id"
      value={investigationStatus.complaint_id}
      onChange={handleStatusChange}
      placeholder="Example: INV002"
      required
    />

    <label>Investigation Status *</label>
    <select
      style={inputStyle}
      name="investigation_status"
      value={investigationStatus.investigation_status}
      onChange={handleStatusChange}
      required
    >
      <option value="">Select status</option>
      <option value="Complaint Registered">Complaint Registered</option>
      <option value="Under Investigation">Under Investigation</option>
      <option value="Bank Contacted">Bank Contacted</option>
      <option value="Evidence Collected">Evidence Collected</option>
      <option value="Account Freeze Requested">Account Freeze Requested</option>
      <option value="Investigation Completed">Investigation Completed</option>
      <option value="Closed">Closed</option>
    </select>

    <label>Last Action Taken *</label>
    <textarea
      style={inputStyle}
      name="last_action_taken"
      value={investigationStatus.last_action_taken}
      onChange={handleStatusChange}
      placeholder="Describe the last action"
      required
    />

    <label>Next Action *</label>
    <textarea
      style={inputStyle}
      name="next_action"
      value={investigationStatus.next_action}
      onChange={handleStatusChange}
      placeholder="Describe the next action"
      required
    />

    <label>Investigating Officer *</label>
    <input
      style={inputStyle}
      name="investigating_officer"
      value={investigationStatus.investigating_officer}
      onChange={handleStatusChange}
      placeholder="Example: Demo Officer"
      required
    />

    <label>Follow-up Date *</label>
    <input
      style={inputStyle}
      type="date"
      name="follow_up_date"
      value={investigationStatus.follow_up_date}
      onChange={handleStatusChange}
      required
    />

    <label>Investigation Remarks</label>
    <textarea
      style={inputStyle}
      name="investigation_remarks"
      value={investigationStatus.investigation_remarks}
      onChange={handleStatusChange}
      placeholder="Enter additional remarks"
    />

    <button type="submit" disabled={statusLoading}>
      {statusLoading ? 'Updating...' : 'Update Investigation Status'}
    </button>
  </form>

  {statusMessage && (
    <p style={{
      color: statusMessage.includes('successfully')
        ? '#34d399'
        : '#ff7777'
    }}>
      {statusMessage}
    </p>
  )}
</section>
      )}
      {(activePage === 'report') && (
        <section>
  <h2>Download Investigation Report</h2>

  <p>
    Enter the complaint ID to download its complete PDF investigation report.
  </p>

  <label>Complaint ID *</label>

  <input
    style={inputStyle}
    type="text"
    value={reportComplaintId}
    onChange={(e) => setReportComplaintId(e.target.value)}
    placeholder="Example: INV001"
  />

  <button
    type="button"
    onClick={downloadInvestigationReport}
    disabled={reportLoading}
  >
    {reportLoading ? 'Generating PDF...' : 'Download PDF Report'}
  </button>

  {reportMessage && (
    <p style={{
      color: reportMessage.includes('successfully')
        ? '#34d399'
        : '#ff7777'
    }}>
      {reportMessage}
    </p>
  )}
</section>
      )}
      {activePage === 'dashboard' && (
  <>
    <section className="dashboard-welcome">
      <p className="dashboard-eyebrow">
        SECURITY OPERATIONS CENTER
      </p>
      <h1>FraudGraph AI Dashboard</h1>
      <p>
        AI-Powered Financial Fraud Network Detection &amp; Investigation Platform
      </p>
    </section>

    {/* Keep all your statistics cards here */}
    {/* Keep your amount card here */}
  </>
)}
      {(activePage === 'risk-analysis' || activePage === 'dashboard') && (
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
                      <td>
                        <strong>{account.risk_score}/100</strong>
                      </td>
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
      )}
      {(activePage === 'ai-assistant') && (
        <section>
        <h2>AI Investigation Assistant</h2>
        <p>
          Enter a complaint ID to find connected complaints and investigation clues.
        </p>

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
            color: '#e6edff',
            borderRadius: '8px',
            whiteSpace: 'pre-wrap',
            lineHeight: '1.6'
          }}>
            <h3>Investigation Result</h3>
            {investigation}
          </div>
        )}
      </section>
      )}
      {(activePage === 'similar-cases') && (
        <section>
        <h2>Similar Case Finder</h2>
        <p>Find complaints connected through shared identifiers.</p>

        <p>
          Complaint ID: <strong>{complaintId}</strong>
        </p>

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
                color: '#e6edff',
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
      )}
      {(activePage === 'csv-upload') && (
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
      )}
      
      

  <>
    

    <div className="stats-grid">
      <div className="stat-card">
        <span>Total Accounts</span>
        <h2>{totalAccounts}</h2>
        <small>Accounts analyzed</small>
      </div>

      <div className="stat-card danger-card">
        <span>High Risk</span>
        <h2>{highRiskCount}</h2>
        <small>Require attention</small>
      </div>

      <div className="stat-card warning-card">
        <span>Medium Risk</span>
        <h2>{mediumRiskCount}</h2>
        <small>Need review</small>
      </div>

      <div className="stat-card safe-card">
        <span>Low Risk</span>
        <h2>{lowRiskCount}</h2>
        <small>Lower risk indicators</small>
      </div>
    </div>

    <section className="amount-card">
      <p>Total Transaction Amount Analyzed</p>
      <h2>₹{totalAmount.toLocaleString('en-IN')}</h2>
      <small>Based on account risk-analysis data</small>
    </section>
  </>


      {activePage === 'fraud-network' && (
        <section><h2>Fraud Network Graph</h2><p>Visualize connections between suspicious accounts and transactions.</p><FraudGraph key={graphKey} /></section>
      )}
    </div>
  )
}

export default InvestigationPage
