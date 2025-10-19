// Razorpay Webhook Handler
// This file shows how to handle Razorpay webhooks for your VPS control panel

const crypto = require('crypto');

// Razorpay webhook handler endpoint
app.post('/api/razorpay/webhook', (req, res) => {
  try {
    const razorpaySignature = req.headers['x-razorpay-signature'];
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    
    // Verify webhook signature
    const body = JSON.stringify(req.body);
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(body)
      .digest('hex');
    
    if (razorpaySignature !== expectedSignature) {
      console.log('Webhook signature verification failed');
      return res.status(400).json({ error: 'Invalid signature' });
    }
    
    const event = req.body;
    console.log('Received webhook event:', event.event);
    
    // Handle different webhook events
    switch (event.event) {
      case 'payment.captured':
        handlePaymentCaptured(event.payload);
        break;
        
      case 'payment.failed':
        handlePaymentFailed(event.payload);
        break;
        
      case 'order.paid':
        handleOrderPaid(event.payload);
        break;
        
      case 'refund.created':
        handleRefundCreated(event.payload);
        break;
        
      default:
        console.log('Unhandled webhook event:', event.event);
    }
    
    res.status(200).json({ status: 'success' });
    
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Handle successful payment
async function handlePaymentCaptured(payment) {
  try {
    console.log('Payment captured:', payment.payment.entity.id);
    
    // Find order in database
    const orderId = payment.payment.entity.order_id;
    const order = await getOrderByRazorpayOrderId(orderId);
    
    if (!order) {
      console.log('Order not found for payment:', orderId);
      return;
    }
    
    // Update order status
    await updateOrder(order.id, {
      status: 'paid',
      paymentId: payment.payment.entity.id,
      paymentMethod: payment.payment.entity.method,
      paidAt: new Date(),
      updatedAt: new Date()
    });
    
    // Create VPS instances for each item in the order
    for (const item of order.items) {
      for (let i = 0; i < item.quantity; i++) {
        await createVPSInstance({
          userId: order.userId,
          orderId: order.id,
          plan: item,
          status: 'pending',
          name: `${item.name}-${Date.now()}-${i}`,
          createdAt: new Date()
        });
      }
    }
    
    // Send confirmation email
    await sendPaymentConfirmationEmail(order.userId, order);
    
    // Update user's billing info if needed
    await updateUserBillingInfo(order.userId, {
      lastPaymentDate: new Date(),
      totalPaid: order.totals.total
    });
    
    console.log('Payment processed successfully for order:', order.id);
    
  } catch (error) {
    console.error('Error handling payment captured:', error);
  }
}

// Handle failed payment
async function handlePaymentFailed(payment) {
  try {
    console.log('Payment failed:', payment.payment.entity.id);
    
    // Find order in database
    const orderId = payment.payment.entity.order_id;
    const order = await getOrderByRazorpayOrderId(orderId);
    
    if (!order) {
      console.log('Order not found for failed payment:', orderId);
      return;
    }
    
    // Update order status
    await updateOrder(order.id, {
      status: 'failed',
      failureReason: payment.payment.entity.error_description,
      updatedAt: new Date()
    });
    
    // Send payment failure notification
    await sendPaymentFailureEmail(order.userId, order);
    
    console.log('Payment failure processed for order:', order.id);
    
  } catch (error) {
    console.error('Error handling payment failure:', error);
  }
}

// Handle order paid (alternative to payment.captured)
async function handleOrderPaid(order) {
  try {
    console.log('Order paid:', order.order.entity.id);
    
    // Similar logic to handlePaymentCaptured
    const orderId = order.order.entity.id;
    const dbOrder = await getOrderByRazorpayOrderId(orderId);
    
    if (dbOrder) {
      await updateOrder(dbOrder.id, {
        status: 'paid',
        paidAt: new Date(),
        updatedAt: new Date()
      });
      
      // Process VPS creation and notifications
      await processSuccessfulOrder(dbOrder);
    }
    
  } catch (error) {
    console.error('Error handling order paid:', error);
  }
}

// Handle refund
async function handleRefundCreated(refund) {
  try {
    console.log('Refund created:', refund.refund.entity.id);
    
    const paymentId = refund.refund.entity.payment_id;
    const order = await getOrderByPaymentId(paymentId);
    
    if (order) {
      await updateOrder(order.id, {
        refundId: refund.refund.entity.id,
        refundAmount: refund.refund.entity.amount / 100, // Convert from paise
        refundStatus: 'processed',
        updatedAt: new Date()
      });
      
      // Suspend or delete VPS instances based on refund policy
      await handleRefundVPS(order);
      
      // Send refund notification
      await sendRefundNotification(order.userId, order, refund.refund.entity.amount / 100);
    }
    
  } catch (error) {
    console.error('Error handling refund:', error);
  }
}

// Helper functions (implement these based on your database)

async function getOrderByRazorpayOrderId(razorpayOrderId) {
  // Query your database for order with this Razorpay order ID
  // Example for Firestore:
  const ordersRef = collection(db, 'orders');
  const q = query(ordersRef, where('razorpayOrderId', '==', razorpayOrderId));
  const snapshot = await getDocs(q);
  
  if (!snapshot.empty) {
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  }
  return null;
}

async function getOrderByPaymentId(paymentId) {
  // Query your database for order with this payment ID
  const ordersRef = collection(db, 'orders');
  const q = query(ordersRef, where('paymentId', '==', paymentId));
  const snapshot = await getDocs(q);
  
  if (!snapshot.empty) {
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  }
  return null;
}

async function updateOrder(orderId, updates) {
  // Update order in your database
  const orderRef = doc(db, 'orders', orderId);
  await updateDoc(orderRef, updates);
}

async function createVPSInstance(vpsData) {
  // Create VPS instance in your database
  const vpsRef = collection(db, 'vps_instances');
  const docRef = await addDoc(vpsRef, vpsData);
  return docRef.id;
}

async function sendPaymentConfirmationEmail(userId, order) {
  // Send payment confirmation email
  console.log('Sending payment confirmation email to user:', userId);
  // Implement your email sending logic here
}

async function sendPaymentFailureEmail(userId, order) {
  // Send payment failure notification
  console.log('Sending payment failure email to user:', userId);
  // Implement your email sending logic here
}

async function sendRefundNotification(userId, order, refundAmount) {
  // Send refund notification
  console.log('Sending refund notification to user:', userId, 'Amount:', refundAmount);
  // Implement your email sending logic here
}

async function updateUserBillingInfo(userId, billingInfo) {
  // Update user's billing information
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, billingInfo);
}

async function handleRefundVPS(order) {
  // Handle VPS suspension/deletion based on refund
  // This depends on your business logic
  console.log('Handling VPS for refunded order:', order.id);
  
  // Example: Suspend VPS instances
  const vpsInstances = await getVPSInstancesByOrderId(order.id);
  for (const vps of vpsInstances) {
    await updateVPSInstance(vps.id, {
      status: 'suspended',
      suspensionReason: 'refund_processed',
      suspendedAt: new Date()
    });
  }
}

async function processSuccessfulOrder(order) {
  // Process successful order - create VPS instances, send notifications, etc.
  console.log('Processing successful order:', order.id);
  
  // Create VPS instances
  for (const item of order.items) {
    for (let i = 0; i < item.quantity; i++) {
      await createVPSInstance({
        userId: order.userId,
        orderId: order.id,
        plan: item,
        status: 'pending',
        name: `${item.name}-${Date.now()}-${i}`,
        createdAt: new Date()
      });
    }
  }
  
  // Send confirmation email
  await sendPaymentConfirmationEmail(order.userId, order);
}

// Webhook URL format for Razorpay:
// https://yourdomain.com/api/razorpay/webhook

// Configure in Razorpay Dashboard:
// 1. Go to Settings → Webhooks
// 2. Add webhook URL: https://yourdomain.com/api/razorpay/webhook
// 3. Select events:
//    - payment.captured
//    - payment.failed
//    - order.paid
//    - refund.created
// 4. Copy the webhook secret and add to your environment variables

module.exports = {
  handleWebhook: app.post('/api/razorpay/webhook', ...)
};
