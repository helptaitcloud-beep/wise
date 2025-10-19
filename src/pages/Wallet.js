import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, orderBy, onSnapshot, addDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { format } from 'date-fns';
import { 
  FaWallet, 
  FaPlus, 
  FaMinus, 
  FaHistory, 
  FaCreditCard, 
  FaPaypal, 
  FaBitcoin,
  FaExchangeAlt,
  FaShieldAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaClock
} from 'react-icons/fa';
import './Wallet.css';

const Wallet = () => {
  const { user } = useAuth();
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddFunds, setShowAddFunds] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [withdrawAmount, setWithdrawAmount] = useState('');

  useEffect(() => {
    if (!user) return;

    // Listen to wallet data
    const walletRef = doc(db, 'wallets', user.uid);
    const unsubscribeWallet = onSnapshot(walletRef, (doc) => {
      if (doc.exists()) {
        setWallet(doc.data());
      } else {
        // Create wallet if it doesn't exist
        const newWallet = {
          userId: user.uid,
          balance: 0,
          currency: 'USD',
          createdAt: new Date(),
          updatedAt: new Date(),
          isActive: true
        };
        addDoc(collection(db, 'wallets'), newWallet);
        setWallet(newWallet);
      }
    });

    // Listen to transactions
    const transactionsRef = collection(db, 'transactions');
    const q = query(
      transactionsRef,
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    
    const unsubscribeTransactions = onSnapshot(q, (snapshot) => {
      const transactionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTransactions(transactionsData);
      setLoading(false);
    });

    return () => {
      unsubscribeWallet();
      unsubscribeTransactions();
    };
  }, [user]);

  const handleAddFunds = async () => {
    if (!amount || parseFloat(amount) <= 0) return;

    try {
      // Create transaction record
      const transaction = {
        userId: user.uid,
        type: 'deposit',
        amount: parseFloat(amount),
        currency: 'USD',
        paymentMethod,
        status: 'pending',
        createdAt: new Date(),
        description: `Add funds via ${paymentMethod}`
      };

      await addDoc(collection(db, 'transactions'), transaction);
      
      // In a real app, you would integrate with Razorpay here
      // For demo purposes, we'll simulate a successful payment
      setTimeout(() => {
        updateTransactionStatus(transaction.id, 'completed');
        updateWalletBalance(parseFloat(amount));
      }, 2000);

      setShowAddFunds(false);
      setAmount('');
    } catch (error) {
      console.error('Error adding funds:', error);
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) return;
    if (parseFloat(withdrawAmount) > wallet.balance) {
      alert('Insufficient balance');
      return;
    }

    try {
      const transaction = {
        userId: user.uid,
        type: 'withdrawal',
        amount: parseFloat(withdrawAmount),
        currency: 'USD',
        status: 'pending',
        createdAt: new Date(),
        description: 'Withdrawal request'
      };

      await addDoc(collection(db, 'transactions'), transaction);
      
      setShowWithdraw(false);
      setWithdrawAmount('');
    } catch (error) {
      console.error('Error processing withdrawal:', error);
    }
  };

  const updateTransactionStatus = async (transactionId, status) => {
    try {
      await updateDoc(doc(db, 'transactions', transactionId), { status });
    } catch (error) {
      console.error('Error updating transaction status:', error);
    }
  };

  const updateWalletBalance = async (amount) => {
    try {
      const walletRef = doc(db, 'wallets', user.uid);
      await updateDoc(walletRef, {
        balance: wallet.balance + amount,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error updating wallet balance:', error);
    }
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'deposit': return <FaPlus className="text-green-500" />;
      case 'withdrawal': return <FaMinus className="text-red-500" />;
      case 'payment': return <FaCreditCard className="text-blue-500" />;
      case 'refund': return <FaExchangeAlt className="text-purple-500" />;
      default: return <FaWallet className="text-gray-500" />;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <FaCheckCircle className="text-green-500" />;
      case 'pending': return <FaClock className="text-yellow-500" />;
      case 'failed': return <FaTimesCircle className="text-red-500" />;
      default: return <FaClock className="text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="wallet-container">
        <div className="loading-spinner"></div>
        <p>Loading wallet...</p>
      </div>
    );
  }

  return (
    <div className="wallet-container">
      <div className="wallet-header">
        <h1><FaWallet className="icon" /> Wallet</h1>
        <p>Manage your account balance and transactions</p>
      </div>

      {/* Wallet Balance Card */}
      <div className="wallet-balance-card">
        <div className="balance-info">
          <h2>Current Balance</h2>
          <div className="balance-amount">
            ${wallet?.balance?.toFixed(2) || '0.00'}
          </div>
          <p className="balance-currency">USD</p>
        </div>
        <div className="balance-actions">
          <button 
            className="btn btn-primary"
            onClick={() => setShowAddFunds(true)}
          >
            <FaPlus /> Add Funds
          </button>
          <button 
            className="btn btn-secondary"
            onClick={() => setShowWithdraw(true)}
            disabled={!wallet?.balance || wallet.balance <= 0}
          >
            <FaMinus /> Withdraw
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="wallet-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <FaHistory />
          </div>
          <div className="stat-info">
            <h3>Total Transactions</h3>
            <p>{transactions.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <FaShieldAlt />
          </div>
          <div className="stat-info">
            <h3>Security Level</h3>
            <p>High</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <FaExchangeAlt />
          </div>
          <div className="stat-info">
            <h3>This Month</h3>
            <p>${transactions
              .filter(t => t.type === 'deposit' && t.status === 'completed')
              .reduce((sum, t) => sum + t.amount, 0)
              .toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="transactions-section">
        <h2><FaHistory className="icon" /> Transaction History</h2>
        <div className="transactions-list">
          {transactions.length === 0 ? (
            <div className="empty-state">
              <FaWallet className="empty-icon" />
              <p>No transactions yet</p>
            </div>
          ) : (
            transactions.map((transaction) => (
              <div key={transaction.id} className="transaction-item">
                <div className="transaction-icon">
                  {getTransactionIcon(transaction.type)}
                </div>
                <div className="transaction-details">
                  <h4>{transaction.description}</h4>
                  <p className="transaction-date">
                    {format(transaction.createdAt?.toDate() || new Date(), 'MMM dd, yyyy HH:mm')}
                  </p>
                </div>
                <div className="transaction-amount">
                  <span className={`amount ${transaction.type === 'deposit' ? 'positive' : 'negative'}`}>
                    {transaction.type === 'deposit' ? '+' : '-'}${transaction.amount.toFixed(2)}
                  </span>
                  <div className="transaction-status">
                    {getStatusIcon(transaction.status)}
                    <span className="status-text">{transaction.status}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Funds Modal */}
      {showAddFunds && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Add Funds to Wallet</h3>
            <div className="form-group">
              <label>Amount (USD)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                min="1"
                step="0.01"
              />
            </div>
            <div className="form-group">
              <label>Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="card">Credit/Debit Card</option>
                <option value="paypal">PayPal</option>
                <option value="bank">Bank Transfer</option>
                <option value="crypto">Cryptocurrency</option>
              </select>
            </div>
            <div className="modal-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowAddFunds(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleAddFunds}
                disabled={!amount || parseFloat(amount) <= 0}
              >
                Add Funds
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Withdraw Modal */}
      {showWithdraw && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Withdraw Funds</h3>
            <div className="form-group">
              <label>Amount (USD)</label>
              <input
                type="number"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="Enter amount"
                min="1"
                max={wallet?.balance || 0}
                step="0.01"
              />
              <p className="form-help">
                Available balance: ${wallet?.balance?.toFixed(2) || '0.00'}
              </p>
            </div>
            <div className="modal-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowWithdraw(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleWithdraw}
                disabled={!withdrawAmount || parseFloat(withdrawAmount) <= 0 || parseFloat(withdrawAmount) > wallet?.balance}
              >
                Request Withdrawal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Wallet;
