import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { DEFAULT_VPS_PLANS } from '../config/constants';
import { 
  FaServer, 
  FaMicrochip, 
  FaMemory, 
  FaHdd, 
  FaNetworkWired,
  FaShieldAlt,
  FaClock,
  FaCheck,
  FaShoppingCart,
  FaPlus,
  FaMinus,
  FaCalculator,
  FaInfoCircle
} from 'react-icons/fa';
import './VPSPlans.css';

const VPSPlans = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState(DEFAULT_VPS_PLANS);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCart, setShowCart] = useState(false);
  const [billingRequired, setBillingRequired] = useState(false);

  useEffect(() => {
    checkBillingInfo();
  }, [user]);

  const checkBillingInfo = async () => {
    if (!user) return;
    
    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        setBillingRequired(!userData.billingInfo);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error checking billing info:', error);
      setLoading(false);
    }
  };

  const addToCart = (plan) => {
    const existingItem = cart.find(item => item.id === plan.id);
    if (existingItem) {
      setCart(prev => prev.map(item => 
        item.id === plan.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart(prev => [...prev, { ...plan, quantity: 1 }]);
    }
  };

  const removeFromCart = (planId) => {
    setCart(prev => prev.filter(item => item.id !== planId));
  };

  const updateQuantity = (planId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(planId);
      return;
    }
    
    setCart(prev => prev.map(item => 
      item.id === planId 
        ? { ...item, quantity }
        : item
    ));
  };

  const calculateGST = (amount) => {
    const gstRate = 0.18; // 18% GST
    return amount * gstRate;
  };

  const getCartTotal = () => {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const gst = calculateGST(subtotal);
    const total = subtotal + gst;
    
    return { subtotal, gst, total };
  };

  const handleCheckout = () => {
    if (billingRequired) {
      navigate('/billing/setup');
    } else {
      navigate('/checkout', { state: { cart, totals: getCartTotal() } });
    }
  };

  const renderPlanCard = (plan) => (
    <div key={plan.id} className="plan-card">
      <div className="plan-header">
        <div className="plan-icon">
          <FaServer />
        </div>
        <h3>{plan.name}</h3>
        <div className="plan-price">
          <span className="currency">$</span>
          <span className="amount">{plan.price}</span>
          <span className="period">/month</span>
        </div>
      </div>

      <div className="plan-specs">
        <div className="spec-item">
          <FaMicrochip className="spec-icon" />
          <span className="spec-label">CPU Cores</span>
          <span className="spec-value">{plan.cpu_cores}</span>
        </div>
        <div className="spec-item">
          <FaMemory className="spec-icon" />
          <span className="spec-label">RAM</span>
          <span className="spec-value">{plan.ram} MB</span>
        </div>
        <div className="spec-item">
          <FaHdd className="spec-icon" />
          <span className="spec-label">Storage</span>
          <span className="spec-value">{plan.storage} GB</span>
        </div>
        <div className="spec-item">
          <FaNetworkWired className="spec-icon" />
          <span className="spec-label">Bandwidth</span>
          <span className="spec-value">{plan.bandwidth} GB</span>
        </div>
      </div>

      <div className="plan-features">
        <h4>Features</h4>
        <ul>
          {plan.features.map((feature, index) => (
            <li key={index}>
              <FaCheck className="feature-icon" />
              {feature}
            </li>
          ))}
        </ul>
      </div>

      <div className="plan-actions">
        <button 
          className="btn btn-primary"
          onClick={() => addToCart(plan)}
        >
          <FaShoppingCart /> Add to Cart
        </button>
      </div>
    </div>
  );

  const renderCart = () => {
    if (cart.length === 0) return null;

    const { subtotal, gst, total } = getCartTotal();

    return (
      <div className={`cart-sidebar ${showCart ? 'open' : ''}`}>
        <div className="cart-header">
          <h3>Shopping Cart</h3>
          <button 
            className="cart-close"
            onClick={() => setShowCart(false)}
          >
            ×
          </button>
        </div>

        <div className="cart-items">
          {cart.map(item => (
            <div key={item.id} className="cart-item">
              <div className="item-info">
                <h4>{item.name}</h4>
                <p>${item.price}/month</p>
              </div>
              <div className="item-controls">
                <button 
                  className="quantity-btn"
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                >
                  <FaMinus />
                </button>
                <span className="quantity">{item.quantity}</span>
                <button 
                  className="quantity-btn"
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                >
                  <FaPlus />
                </button>
              </div>
              <div className="item-total">
                ${(item.price * item.quantity).toFixed(2)}
              </div>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <div className="summary-row">
            <span>Subtotal:</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>GST (18%):</span>
            <span>${gst.toFixed(2)}</span>
          </div>
          <div className="summary-row total">
            <span>Total:</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>

        <div className="cart-actions">
          <button 
            className="btn btn-primary w-full"
            onClick={handleCheckout}
          >
            Proceed to Checkout
          </button>
        </div>

        {billingRequired && (
          <div className="billing-notice">
            <FaInfoCircle className="notice-icon" />
            <p>Please complete your billing information before checkout.</p>
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="vps-plans">
        <div className="loading-spinner"></div>
        <p>Loading VPS plans...</p>
      </div>
    );
  }

  return (
    <div className="vps-plans">
      <div className="plans-header">
        <h1><FaServer className="icon" /> VPS Hosting Plans</h1>
        <p>Choose the perfect VPS plan for your needs</p>
        
        <div className="plans-actions">
          <button 
            className="btn btn-secondary"
            onClick={() => setShowCart(true)}
            disabled={cart.length === 0}
          >
            <FaShoppingCart /> Cart ({cart.length})
          </button>
        </div>
      </div>

      <div className="plans-grid">
        {plans.map(renderPlanCard)}
      </div>

      <div className="gst-info">
        <div className="info-card">
          <FaCalculator className="info-icon" />
          <div className="info-content">
            <h3>GST Information</h3>
            <p>All prices are exclusive of GST. 18% GST will be added to your total during checkout.</p>
            <div className="gst-breakdown">
              <div className="breakdown-item">
                <span>Base Price:</span>
                <span>Excluding GST</span>
              </div>
              <div className="breakdown-item">
                <span>GST Rate:</span>
                <span>18%</span>
              </div>
              <div className="breakdown-item">
                <span>Final Price:</span>
                <span>Base Price + GST</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {renderCart()}
      
      {showCart && <div className="cart-overlay" onClick={() => setShowCart(false)}></div>}
    </div>
  );
};

export default VPSPlans;