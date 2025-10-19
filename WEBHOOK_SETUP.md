# Razorpay Webhook Setup Guide

## 🔗 Webhook URL Format

Your webhook URL should be:
```
https://yourdomain.com/api/razorpay/webhook
```

## 📋 Razorpay Dashboard Configuration

### 1. Go to Razorpay Dashboard
- Login to [Razorpay Dashboard](https://dashboard.razorpay.com/)
- Go to Settings → Webhooks

### 2. Add Webhook
- Click "Add New Webhook"
- Enter webhook URL: `https://yourdomain.com/api/razorpay/webhook`
- Select events to listen for:

#### Required Events:
- ✅ `payment.captured` - When payment is successful
- ✅ `payment.failed` - When payment fails
- ✅ `order.paid` - Alternative payment success event
- ✅ `refund.created` - When refund is processed

### 3. Get Webhook Secret
- After creating webhook, copy the webhook secret
- Add it to your `.env` file as `RAZORPAY_WEBHOOK_SECRET`

## 🔧 Environment Variables

Add these to your `.env` file:

```env
# Razorpay Configuration
REACT_APP_RAZORPAY_KEY_ID=your_razorpay_key_id
REACT_APP_RAZORPAY_KEY_SECRET=your_razorpay_key_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret_from_dashboard
```

## 🚀 Webhook Handler Implementation

The webhook handler will:

1. **Verify Signature** - Ensure webhook is from Razorpay
2. **Process Events** - Handle different payment events
3. **Update Database** - Update order and VPS status
4. **Send Notifications** - Email confirmations
5. **Create VPS** - Provision new VPS instances

## 📝 Webhook Events Handled

### Payment Captured
- Update order status to 'paid'
- Create VPS instances
- Send confirmation email
- Update user billing info

### Payment Failed
- Update order status to 'failed'
- Send failure notification
- Log failure reason

### Refund Created
- Update order with refund info
- Suspend/delete VPS instances
- Send refund notification

## 🔒 Security

- Webhook signature verification
- HTTPS required
- Secret key validation
- Rate limiting recommended

## 🧪 Testing

### Test Webhook Locally
1. Use ngrok to expose local server
2. Update webhook URL in Razorpay dashboard
3. Test with Razorpay test payments

### Test Webhook in Production
1. Use Razorpay test mode
2. Make test payments
3. Verify webhook events are received
4. Check database updates

## 📊 Monitoring

- Log all webhook events
- Monitor webhook failures
- Set up alerts for critical events
- Track webhook response times

## 🔧 Troubleshooting

### Common Issues:
1. **Signature verification failed** - Check webhook secret
2. **Webhook not received** - Verify URL and SSL
3. **Database update failed** - Check database connection
4. **Email not sent** - Verify email configuration

### Debug Steps:
1. Check webhook logs
2. Verify event payload
3. Test database queries
4. Validate email service

## 📋 Webhook Payload Examples

### Payment Captured Event:
```json
{
  "event": "payment.captured",
  "account_id": "acc_1234567890",
  "created_at": 1640995200,
  "payload": {
    "payment": {
      "entity": {
        "id": "pay_1234567890",
        "amount": 599,
        "currency": "INR",
        "status": "captured",
        "order_id": "order_1234567890",
        "method": "card"
      }
    }
  }
}
```

### Payment Failed Event:
```json
{
  "event": "payment.failed",
  "account_id": "acc_1234567890",
  "created_at": 1640995200,
  "payload": {
    "payment": {
      "entity": {
        "id": "pay_1234567890",
        "amount": 599,
        "currency": "INR",
        "status": "failed",
        "order_id": "order_1234567890",
        "error_code": "BAD_REQUEST_ERROR",
        "error_description": "Payment failed"
      }
    }
  }
}
```

## 🎯 Next Steps

1. **Configure Razorpay Dashboard** with your webhook URL
2. **Deploy webhook handler** to your server
3. **Test webhook** with test payments
4. **Monitor webhook** events and responses
5. **Set up alerts** for webhook failures

Your webhook is now ready to handle Razorpay payment events! 🎉
