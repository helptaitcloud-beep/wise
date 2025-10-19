import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { doc, addDoc, collection, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { 
  FaCreditCard, 
  FaShieldAlt, 
  FaLock, 
  FaCheck,
  FaArrowLeft,
  FaReceipt,
  FaServer,
  FaCalculator
} from 'react-icons/fa';
import './Checkout.css';

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, totals } = location.state || { cart: [], totals: { subtotal: 0, gst: 0, total: 0 } };
  
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [orderSummary, setOrderSummary] = useState(null);

  useEffect(() => {
    if (cart.length === 0) {
      navigate('/vps-plans');
    }
  }, [cart, navigate]);

  const handlePayment = async () => {
    if (!window.Razorpay) {
      alert('Razorpay is not loaded. Please refresh the page.');
      return;
    }

    setLoading(true);
    try {
      // Create order in Firestore
      const orderData = {
        userId: user.uid,
        userEmail: user.email,
        items: cart,
        totals,
        status: 'pending',
        paymentMethod,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const orderRef = await addDoc(collection(db, 'orders'), orderData);
      
      // Configure Razorpay options
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: Math.round(totals.total * 100), // Convert to paise
        currency: 'USD',
        name: 'VPS Hosting',
        description: `Order #${orderRef.id}`,
        order_id: null, // Will be set by Razorpay
        handler: async function (response) {
          try {
            // Update order with payment details
            await updateDoc(orderRef, {
              paymentId: response.razorpay_payment_id,
              paymentOrderId: response.razorpay_order_id,
              paymentSignature: response.razorpay_signature,
              status: 'paid',
              updatedAt: serverTimestamp()
            });

            // Create VPS instances
            for (const item of cart) {
              for (let i = 0; i < item.quantity; i++) {
                await addDoc(collection(db, 'vps_instances'), {
                  userId: user.uid,
                  userEmail: user.email,
                  userName: user.displayName || user.email,
                  orderId: orderRef.id,
                  plan: item,
                  status: 'pending',
                  name: `${item.name}-${Date.now()}`,
                  createdAt: serverTimestamp(),
                  updatedAt: serverTimestamp()
                });
              }
            }

            setOrderSummary({
              orderId: orderRef.id,
              paymentId: response.razorpay_payment_id,
              total: totals.total,
              items: cart
            });

          } catch (error) {
            console.error('Error processing payment:', error);
            alert('Payment processed but there was an error creating your services. Please contact support.');
          }
        },
        prefill: {
          name: user.displayName || '',
          email: user.email || '',
        },
        theme: {
          color: '#667eea'
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (error) {
      console.error('Error initiating payment:', error);
      alert('Error processing payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderOrderSummary = () => (
    <div className="order-summary">
      <h3><FaReceipt className="icon" /> Order Summary</h3>
      
      <div className="order-items">
        {cart.map((item, index) => (
          <div key={index} className="order-item">
            <div className="item-details">
              <h4>{item.name}</h4>
              <p>{item.cpu_cores} CPU • {item.ram}MB RAM • {item.storage}GB Storage</p>
            </div>
            <div className="item-quantity">×{item.quantity}</div>
            <div className="item-price">${(item.price * item.quantity).toFixed(2)}</div>
          </div>
        ))}
      </div>

      <div className="order-totals">
        <div className="total-row">
          <span>Subtotal:</span>
          <span>${totals.subtotal.toFixed(2)}</span>
        </div>
        <div className="total-row">
          <span>GST (18%):</span>
          <span>${totals.gst.toFixed(2)}</span>
        </div>
        <div className="total-row final">
          <span>Total:</span>
          <span>${totals.total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );

  const renderPaymentMethod = () => (
    <div className="payment-method">
      <h3><FaCreditCard className="icon" /> Payment Method</h3>
      
      <div className="payment-options">
        <label className="payment-option">
          <input
            type="radio"
            name="paymentMethod"
            value="card"
            checked={paymentMethod === 'card'}
            onChange={(e) => setPaymentMethod(e.target.value)}
          />
          <div className="option-content">
            <FaCreditCard className="option-icon" />
            <div>
              <span className="option-title">Credit/Debit Card</span>
              <span className="option-desc">Visa, Mastercard, American Express</span>
            </div>
          </div>
        </label>

        <label className="payment-option">
          <input
            type="radio"
            name="paymentMethod"
            value="upi"
            checked={paymentMethod === 'upi'}
            onChange={(e) => setPaymentMethod(e.target.value)}
          />
          <div className="option-content">
            <div className="option-icon">UPI</div>
            <div>
              <span className="option-title">UPI Payment</span>
              <span className="option-desc">Google Pay, PhonePe, Paytm</span>
            </div>
          </div>
        </label>

        <label className="payment-option">
          <input
            type="radio"
            name="paymentMethod"
            value="wallet"
            checked={paymentMethod === 'wallet'}
            onChange={(e) => setPaymentMethod(e.target.value)}
          />
          <div className="option-content">
            <div className="option-icon">₹</div>
            <div>
              <span className="option-title">Wallet</span>
              <span className="option-desc">Paytm, Mobikwik, Freecharge</span>
            </div>
          </div>
        </label>
      </div>
    </div>
  );

  const renderSuccessPage = () => (
    <div className="success-page">
      <div className="success-icon">
        <FaCheck />
      </div>
      <h1>Payment Successful!</h1>
      <p>Your VPS services are being provisioned. You'll receive a confirmation email shortly.</p>
      
      <div className="success-details">
        <div className="detail-item">
          <span className="label">Order ID:</span>
          <span className="value">{orderSummary.orderId}</span>
        </div>
        <div className="detail-item">
          <span className="label">Payment ID:</span>
          <span className="value">{orderSummary.paymentId}</span>
        </div>
        <div className="detail-item">
          <span className="label">Amount Paid:</span>
          <span className="value">${orderSummary.total.toFixed(2)}</span>
        </div>
      </div>

      <div className="success-actions">
        <button 
          className="btn btn-primary"
          onClick={() => navigate('/dashboard')}
        >
          Go to Dashboard
        </button>
        <button 
          className="btn btn-secondary"
          onClick={() => navigate('/vps-management')}
        >
          Manage VPS
        </button>
      </div>
    </div>
  );

  if (orderSummary) {
    return renderSuccessPage();
  }

  return (
    <div className="checkout">
      <div className="checkout-container">
        <div className="checkout-header">
          <button 
            className="back-btn"
            onClick={() => navigate('/vps-plans')}
          >
            <FaArrowLeft /> Back to Plans
          </button>
          <h1>Checkout</h1>
          <p>Complete your purchase securely</p>
        </div>

        <div className="checkout-content">
          <div className="checkout-main">
            {renderPaymentMethod()}
            
            <div className="security-notice">
              <FaShieldAlt className="security-icon" />
              <div className="security-content">
                <h4>Secure Payment</h4>
                <p>Your payment information is encrypted and secure. We use Razorpay for secure payment processing.</p>
              </div>
            </div>

            <div className="checkout-actions">
              <button 
                className="btn btn-primary btn-large"
                onClick={handlePayment}
                disabled={loading}
              >
                {loading ? 'Processing...' : `Pay $${totals.total.toFixed(2)}`}
              </button>
            </div>
          </div>

          <div className="checkout-sidebar">
            {renderOrderSummary()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
