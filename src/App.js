import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE = 'http://localhost:8080/api';

function App() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [transfers, setTransfers] = useState([]);
  
  // Form states
  const [newAccount, setNewAccount] = useState({
    accountNumber: '',
    initialBalance: ''
  });

  // Individual transaction amounts for each account
  const [transactionAmounts, setTransactionAmounts] = useState({});

  const [transferForm, setTransferForm] = useState({
    fromAccount: '',
    toAccount: '',
    amount: ''
  });

  // Test connection to backend
  const testConnection = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE}/test`);
      setMessage(`Backend connected: ${response.data}`);
    } catch (error) {
      setMessage('Backend connection failed. Make sure Spring Boot is running on port 8080');
    } finally {
      setLoading(false);
    }
  };

  // Fetch all accounts
  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE}/accounts`);
      setAccounts(response.data);
      setMessage(`Loaded ${response.data.length} accounts`);
    } catch (error) {
      setMessage('Failed to fetch accounts');
    } finally {
      setLoading(false);
    }
  };

  // Create new account
  const createAccount = async () => {
    if (!newAccount.accountNumber.trim()) {
      setMessage('Account number is required');
      return;
    }

    try {
      setLoading(true);
      const accountData = {
        accountNumber: newAccount.accountNumber.trim(),
        initialBalance: parseFloat(newAccount.initialBalance) || 0
      };

      const response = await axios.post(`${API_BASE}/accounts`, accountData);
      setMessage(`Account created: ${response.data.accountNumber} with balance $${response.data.balance}`);
      
      // Clear form and reload accounts
      setNewAccount({ accountNumber: '', initialBalance: '' });
      fetchAccounts();
    } catch (error) {
      if (error.response && error.response.data && error.response.data.error) {
        setMessage(`${error.response.data.error}`);
      } else {
        setMessage('Failed to create account');
      }
    } finally {
      setLoading(false);
    }
  };

  // Update transaction amount for specific account
  const updateTransactionAmount = (accountNumber, amount) => {
    setTransactionAmounts(prev => ({
      ...prev,
      [accountNumber]: amount
    }));
  };

  // Deposit money
  const deposit = async (accountNumber) => {
    const amount = transactionAmounts[accountNumber];
    if (!amount || parseFloat(amount) <= 0) {
      setMessage('Please enter a valid amount');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API_BASE}/accounts/${accountNumber}/deposit`, {
        amount: parseFloat(amount)
      });
      setMessage(`Deposited $${amount} to ${accountNumber}. New balance: $${response.data.balance}`);
      updateTransactionAmount(accountNumber, '');
      fetchAccounts();
    } catch (error) {
      if (error.response && error.response.data && error.response.data.error) {
        setMessage(`${error.response.data.error}`);
      } else {
        setMessage('Failed to deposit money');
      }
    } finally {
      setLoading(false);
    }
  };

  // Withdraw money
  const withdraw = async (accountNumber) => {
    const amount = transactionAmounts[accountNumber];
    if (!amount || parseFloat(amount) <= 0) {
      setMessage('Please enter a valid amount');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API_BASE}/accounts/${accountNumber}/withdraw`, {
        amount: parseFloat(amount)
      });
      setMessage(`Withdrew $${amount} from ${accountNumber}. New balance: $${response.data.balance}`);
      updateTransactionAmount(accountNumber, '');
      fetchAccounts();
    } catch (error) {
      if (error.response && error.response.data && error.response.data.error) {
        setMessage(`${error.response.data.error}`);
      } else {
        setMessage('Failed to withdraw money');
      }
    } finally {
      setLoading(false);
    }
  };

  // Transfer money
  const transfer = async () => {
    if (!transferForm.fromAccount || !transferForm.toAccount || !transferForm.amount) {
      setMessage('Please fill in all transfer fields');
      return;
    }

    if (parseFloat(transferForm.amount) <= 0) {
      setMessage('Please enter a valid amount');
      return;
    }

    if (transferForm.fromAccount === transferForm.toAccount) {
      setMessage('Cannot transfer to the same account');
      return;
    }

    try {
      setLoading(true);
      await axios.post(`${API_BASE}/transfer`, {
        fromAccount: transferForm.fromAccount,
        toAccount: transferForm.toAccount,
        amount: parseFloat(transferForm.amount)
      });
      setMessage(`Transferred $${transferForm.amount} from ${transferForm.fromAccount} to ${transferForm.toAccount}`);
      setTransferForm({ fromAccount: '', toAccount: '', amount: '' });
      fetchAccounts();
    } catch (error) {
      if (error.response && error.response.data && error.response.data.error) {
        setMessage(`${error.response.data.error}`);
      } else {
        setMessage('Failed to transfer money');
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch transfers for an account
  const fetchTransfers = async (accountNumber) => {
    try {
      const response = await axios.get(`${API_BASE}/accounts/${accountNumber}/transfers`);
      setTransfers(response.data);
      setSelectedAccount(accountNumber);
    } catch (error) {
      setMessage('Failed to fetch transfers');
    }
  };

  // Load accounts when component mounts
  useEffect(() => {
    testConnection();
  }, []);

  const cardStyle = {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    padding: '25px',
    borderRadius: '15px',
    marginBottom: '25px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
    border: 'none',
    maxWidth: '500px'
  };

  const accountCardStyle = {
    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    color: 'white',
    padding: '20px',
    borderRadius: '15px',
    marginBottom: '20px',
    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)',
    border: 'none'
  };

  const buttonStyle = (color) => ({
    background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`,
    color: 'white',
    padding: '12px 20px',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
    margin: '5px'
  });

  const inputStyle = {
    width: 'calc(100% - 30px)', // Account for padding
    padding: '12px 15px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    color: '#333',
    boxShadow: 'inset 0 2px 5px rgba(0, 0, 0, 0.1)',
    outline: 'none',
    marginBottom: '15px',
    boxSizing: 'border-box'
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px',
      fontFamily: "'Segoe UI', 'Roboto', sans-serif"
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        textAlign: 'center'
      }}>
        <h1 style={{
          fontSize: '3.5rem',
          fontWeight: 'bold',
          color: 'white',
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
          marginBottom: '40px',
          letterSpacing: '2px'
        }}>
          🏦 Fast & Reckless Bank
        </h1>
        
        {/* Status message */}
        <div style={{
          margin: '20px auto',
          padding: '15px 25px',
          background: message.includes('Failed') || message.includes('connection failed') || message.includes('Cannot') || message.includes('required') || message.includes('Insufficient') ? 
            'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)' : 
            'linear-gradient(135deg, #51cf66 0%, #40c057 100%)',
          borderRadius: '10px',
          maxWidth: '600px',
          color: 'white',
          fontWeight: '500',
          fontSize: '16px',
          boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
        }}>
          {loading ? '⏳ Loading...' : message || 'Welcome to Fast & Reckless Bank'}
        </div>

        {/* Control buttons */}
        <div style={{ marginBottom: '30px' }}>
          <button 
            onClick={testConnection} 
            disabled={loading} 
            style={buttonStyle('#6c5ce7')}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            🔗 Test Connection
          </button>
          <button 
            onClick={fetchAccounts} 
            disabled={loading} 
            style={buttonStyle('#00b894')}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            🔄 Refresh Accounts
          </button>
        </div>

        <div style={{
          display: 'flex',
          flexDirection: window.innerWidth > 768 ? 'row' : 'column',
          gap: '30px',
          alignItems: 'flex-start',
          justifyContent: 'center',
          flexWrap: 'wrap'
        }}>

          {/* Left Column - Forms */}
          <div style={{ flex: '1', minWidth: '300px', maxWidth: '500px' }}>
            {/* Create Account Form */}
            <div style={cardStyle}>
              <h3 style={{ fontSize: '1.8rem', marginBottom: '20px', fontWeight: '600' }}>
                🆕 Create New Account
              </h3>
              <input
                type="text"
                value={newAccount.accountNumber}
                onChange={(e) => setNewAccount({...newAccount, accountNumber: e.target.value})}
                placeholder="Account Number (e.g., ACC001)"
                style={inputStyle}
              />
              <input
                type="number"
                step="0.01"
                min="0"
                value={newAccount.initialBalance}
                onChange={(e) => setNewAccount({...newAccount, initialBalance: e.target.value})}
                placeholder="Initial Balance (optional)"
                style={inputStyle}
              />
              <button 
                onClick={createAccount} 
                disabled={loading}
                style={{
                  ...buttonStyle('#00b894'),
                  width: '100%',
                  fontSize: '16px',
                  padding: '15px'
                }}
                onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
              >
                {loading ? '⏳ Creating...' : '✨ Create Account'}
              </button>
            </div>

            {/* Transfer Money Form */}
            <div style={cardStyle}>
              <h3 style={{ fontSize: '1.8rem', marginBottom: '20px', fontWeight: '600' }}>
                💸 Transfer Money
              </h3>
              <select
                value={transferForm.fromAccount}
                onChange={(e) => setTransferForm({...transferForm, fromAccount: e.target.value})}
                style={{
                  ...inputStyle,
                  cursor: 'pointer'
                }}
              >
                <option value="">Select source account</option>
                {accounts.map(account => (
                  <option key={account.id} value={account.accountNumber}>
                    {account.accountNumber} (${account.balance})
                  </option>
                ))}
              </select>
              <select
                value={transferForm.toAccount}
                onChange={(e) => setTransferForm({...transferForm, toAccount: e.target.value})}
                style={{
                  ...inputStyle,
                  cursor: 'pointer'
                }}
              >
                <option value="">Select destination account</option>
                {accounts.map(account => (
                  <option key={account.id} value={account.accountNumber}>
                    {account.accountNumber} (${account.balance})
                  </option>
                ))}
              </select>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={transferForm.amount}
                onChange={(e) => setTransferForm({...transferForm, amount: e.target.value})}
                placeholder="Transfer Amount"
                style={inputStyle}
              />
              <button 
                onClick={transfer} 
                disabled={loading}
                style={{
                  ...buttonStyle('#e17055'),
                  width: '100%',
                  fontSize: '16px',
                  padding: '15px'
                }}
                onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
              >
                {loading ? '⏳ Transferring...' : '💸 Transfer Money'}
              </button>
            </div>
          </div>

          {/* Right Column - Accounts */}
          <div style={{ flex: '2', minWidth: '400px' }}>
            <h3 style={{
              fontSize: '2rem',
              color: 'white',
              marginBottom: '20px',
              textShadow: '1px 1px 3px rgba(0,0,0,0.3)'
            }}>
              💳 Your Accounts ({accounts.length})
            </h3>
            
            {accounts.length === 0 ? (
              <div style={{
                ...accountCardStyle,
                background: 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)',
                textAlign: 'center',
                padding: '40px'
              }}>
                <h4 style={{ fontSize: '1.5rem', marginBottom: '10px' }}>No accounts found</h4>
                <p>Create your first account to get started!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {accounts.map(account => (
                  <div key={account.id} style={accountCardStyle}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      marginBottom: '15px',
                      flexWrap: 'wrap'
                    }}>
                      <div>
                        <h4 style={{ 
                          fontSize: '1.5rem', 
                          fontWeight: '700',
                          marginBottom: '5px',
                          textShadow: '1px 1px 2px rgba(0,0,0,0.2)'
                        }}>
                          {account.accountNumber}
                        </h4>
                        <div style={{ 
                          fontSize: '2rem', 
                          fontWeight: 'bold',
                          textShadow: '1px 1px 2px rgba(0,0,0,0.2)',
                          marginBottom: '5px'
                        }}>
                          ${parseFloat(account.balance).toFixed(2)}
                        </div>
                        <small style={{ opacity: '0.9' }}>
                          Created: {new Date(account.createdAt).toLocaleDateString()}
                        </small>
                      </div>
                      <button 
                        onClick={() => fetchTransfers(account.accountNumber)}
                        style={buttonStyle('#6c5ce7')}
                        onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                        onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                      >
                        📊 History
                      </button>
                    </div>

                    {/* Transaction controls */}
                    <div style={{ 
                      background: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '10px',
                      padding: '15px',
                      marginTop: '15px'
                    }}>
                      <div style={{ 
                        display: 'flex', 
                        gap: '10px', 
                        alignItems: 'center', 
                        flexWrap: 'wrap'
                      }}>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={transactionAmounts[account.accountNumber] || ''}
                          onChange={(e) => updateTransactionAmount(account.accountNumber, e.target.value)}
                          placeholder="Amount"
                          style={{ 
                            padding: '10px 12px', 
                            border: 'none', 
                            borderRadius: '6px',
                            fontSize: '14px',
                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                            color: '#333',
                            width: '120px',
                            outline: 'none'
                          }}
                        />
                        <button 
                          onClick={() => deposit(account.accountNumber)} 
                          disabled={loading}
                          style={buttonStyle('#00b894')}
                          onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                          onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                        >
                          💰 Deposit
                        </button>
                        <button 
                          onClick={() => withdraw(account.accountNumber)} 
                          disabled={loading}
                          style={buttonStyle('#e84393')}
                          onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                          onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                        >
                          💸 Withdraw
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Transfer History Modal */}
        {selectedAccount && (
          <div style={{
            position: 'fixed',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            background: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: '1000'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              padding: '30px',
              borderRadius: '20px',
              maxWidth: '600px',
              width: '90%',
              maxHeight: '80%',
              overflowY: 'auto',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
            }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                marginBottom: '20px' 
              }}>
                <h3 style={{ fontSize: '1.8rem', fontWeight: '600' }}>
                  📊 Transfer History: {selectedAccount}
                </h3>
                <button 
                  onClick={() => setSelectedAccount(null)}
                  style={{
                    ...buttonStyle('#e84393'),
                    padding: '8px 12px',
                    borderRadius: '50%',
                    width: '40px',
                    height: '40px'
                  }}
                >
                  ✕
                </button>
              </div>
              
              {transfers.length === 0 ? (
                <p style={{ textAlign: 'center', fontSize: '16px', opacity: '0.8' }}>
                  No outgoing transfers found for this account.
                </p>
              ) : (
                <div>
                  <p style={{ marginBottom: '20px', opacity: '0.9' }}>
                    <strong>Last {transfers.length} outgoing transfers:</strong>
                  </p>
                  <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                    {transfers.map(transfer => (
                      <div key={transfer.id} style={{ 
                        margin: '15px 0', 
                        padding: '15px', 
                        background: 'rgba(255, 255, 255, 0.15)', 
                        borderRadius: '10px',
                        border: '1px solid rgba(255, 255, 255, 0.2)'
                      }}>
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center',
                          flexWrap: 'wrap'
                        }}>
                          <div>
                            <div style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '5px' }}>
                              ${parseFloat(transfer.amount).toFixed(2)} → {transfer.toAccount}
                            </div>
                            <small style={{ opacity: '0.8' }}>
                              Transfer ID: {transfer.id}
                            </small>
                          </div>
                          <small style={{ opacity: '0.9', fontSize: '0.9rem' }}>
                            {new Date(transfer.timestamp).toLocaleString()}
                          </small>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div style={{ 
          marginTop: '50px', 
          padding: '30px', 
          background: 'rgba(255, 255, 255, 0.1)', 
          borderRadius: '15px',
          color: 'white'
        }}>
          <h4 style={{ fontSize: '1.5rem', marginBottom: '15px' }}>
            🚀 Complete Banking System
          </h4>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '10px',
            textAlign: 'left',
            fontSize: '14px'
          }}>
            <div>✨ Create accounts with initial balance</div>
            <div>💰 Deposit money to any account</div>
            <div>💸 Withdraw money with validation</div>
            <div>🔄 Transfer between accounts</div>
            <div>📊 View transfer history</div>
            <div>⚡ Real-time balance updates</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;