# Firebase Setup Guide for HPanel VPS Control Panel

## 🔥 Firebase Project Setup

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Enter project name: `hpanel-vps-control`
4. Enable Google Analytics (optional)
5. Choose your region

### 2. Enable Authentication
1. In Firebase Console, go to "Authentication" → "Sign-in method"
2. Enable the following providers:
   - **Email/Password**: Enable
   - **Google**: Enable and configure OAuth consent screen

### 3. Set up Firestore Database
1. Go to "Firestore Database" → "Create database"
2. Choose "Start in test mode" (we'll add security rules later)
3. Select your preferred location

### 4. Set up Firebase Storage
1. Go to "Storage" → "Get started"
2. Choose "Start in test mode"
3. Select your preferred location

### 5. Get Firebase Configuration
1. Go to Project Settings (gear icon)
2. Scroll down to "Your apps"
3. Click "Add app" → Web app (</>)
4. Register your app with a nickname
5. Copy the configuration object

## 📋 Environment Variables Setup

Create a `.env` file in your project root with the following variables:

```env
# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=your_firebase_api_key_here
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id_here
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id_here
REACT_APP_FIREBASE_APP_ID=your_app_id_here
REACT_APP_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX

# Razorpay Configuration
REACT_APP_RAZORPAY_KEY_ID=your_razorpay_key_id_here
REACT_APP_RAZORPAY_KEY_SECRET=your_razorpay_key_secret_here
REACT_APP_RAZORPAY_WEBHOOK_SECRET=your_webhook_secret_here

# Proxmox Configuration
REACT_APP_PROXMOX_API_URL=https://your-proxmox-server:8006
REACT_APP_PROXMOX_USERNAME=root@pam
REACT_APP_PROXMOX_PASSWORD=your_proxmox_password
REACT_APP_PROXMOX_NODE=your_node_name
REACT_APP_PROXMOX_STORAGE=local-lvm
REACT_APP_PROXMOX_NETWORK=walk0

# Email Configuration
REACT_APP_EMAIL_HOST=smtp.gmail.com
REACT_APP_EMAIL_PORT=587
REACT_APP_EMAIL_SECURE=false
REACT_APP_EMAIL_USER=your_email@gmail.com
REACT_APP_EMAIL_PASS=your_app_password
REACT_APP_EMAIL_FROM=noreply@yourdomain.com

# Security
REACT_APP_ENCRYPTION_KEY=your_32_character_encryption_key_here

# Development
REACT_APP_USE_FIREBASE_EMULATOR=false
```

## 🗄️ Database Initialization

### Option 1: Using the Setup Script
1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login to Firebase: `firebase login`
3. Run the setup script: `node firebase-setup.js`

### Option 2: Manual Setup
1. Go to Firestore Database in Firebase Console
2. Create the following collections manually:

#### Collections to Create:
- `users` - User profiles and authentication data
- `vps_instances` - VPS instance data
- `orders` - Order and payment information
- `tickets` - Support ticket system
- `vps_plans` - Available VPS plans
- `system_settings` - System configuration
- `notification_templates` - Email templates
- `analytics` - Usage analytics data

## 🔒 Security Rules Setup

### Firestore Security Rules
1. Go to Firestore Database → Rules
2. Replace the default rules with the rules from `firebase-setup.js`
3. Publish the rules

### Storage Security Rules
1. Go to Storage → Rules
2. Replace the default rules with the storage rules from `firebase-setup.js`
3. Publish the rules

## 🚀 Admin User Creation

### Create Admin User
1. Go to Authentication → Users
2. Click "Add user"
3. Create an admin account with email: `admin@yourdomain.com`
4. Go to Firestore Database
5. Create a document in `users` collection with the admin user's UID
6. Set the document with these fields:
   ```json
   {
     "uid": "admin-user-uid",
     "email": "admin@yourdomain.com",
     "displayName": "System Administrator",
     "role": "superadmin",
     "permissions": ["all_permissions"],
     "emailVerified": true,
     "profileCompleted": true,
     "twoFactorEnabled": false,
     "ipWhitelist": [],
     "createdAt": "timestamp",
     "lastLogin": "timestamp"
   }
   ```

## 📧 Email Configuration

### Gmail Setup (Recommended)
1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
   - Use this password in `REACT_APP_EMAIL_PASS`

### Custom SMTP Setup
1. Configure your SMTP server settings
2. Update the email configuration variables
3. Test email functionality

## 💳 Razorpay Configuration

### 1. Create Razorpay Account
1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Create a new account
3. Complete KYC verification

### 2. Get API Keys
1. Go to Settings → API Keys
2. Generate test/live API keys
3. Add the keys to your `.env` file

### 3. Configure Webhooks
1. Go to Settings → Webhooks
2. Add webhook URL: `https://yourdomain.com/api/razorpay/webhook`
3. Select events: `payment.captured`, `payment.failed`

## 🖥️ Proxmox Configuration

### 1. Install Proxmox
1. Download Proxmox VE ISO
2. Install on your server
3. Configure network and storage

### 2. API Access Setup
1. Enable API access in Proxmox
2. Create API user or use root account
3. Configure firewall rules
4. Test API connectivity

### 3. Template Setup
1. Download Ubuntu/other OS templates
2. Upload to Proxmox storage
3. Configure cloud-init templates

## 🔐 Security Best Practices

### 1. Environment Variables
- Never commit `.env` files to version control
- Use different keys for development/production
- Rotate keys regularly

### 2. Firebase Security
- Enable App Check for production
- Configure authorized domains
- Set up monitoring and alerts

### 3. Database Security
- Use least privilege principle
- Regularly audit security rules
- Monitor for suspicious activity

## 🧪 Testing Setup

### 1. Test Authentication
1. Try user registration
2. Test email verification
3. Test login/logout functionality

### 2. Test Database
1. Create test VPS instances
2. Test CRUD operations
3. Verify security rules

### 3. Test Payment
1. Use Razorpay test mode
2. Test payment flow
3. Verify webhook handling

## 📊 Monitoring Setup

### 1. Firebase Analytics
1. Enable Analytics in Firebase
2. Set up custom events
3. Configure conversion tracking

### 2. Error Monitoring
1. Enable Crashlytics
2. Set up error alerts
3. Monitor performance

## 🚀 Production Deployment

### 1. Environment Setup
1. Create production Firebase project
2. Configure production environment variables
3. Set up production domain

### 2. Security Hardening
1. Enable App Check
2. Configure CORS policies
3. Set up rate limiting

### 3. Backup Strategy
1. Enable Firestore backups
2. Set up automated backups
3. Test restore procedures

## 📞 Support and Troubleshooting

### Common Issues:
1. **Authentication errors**: Check API keys and domain configuration
2. **Database permission errors**: Verify security rules
3. **Payment failures**: Check Razorpay configuration
4. **Email not sending**: Verify SMTP settings

### Getting Help:
1. Check Firebase documentation
2. Review error logs
3. Test with Firebase emulators
4. Contact support if needed

---

## 🎯 Quick Start Checklist

- [ ] Create Firebase project
- [ ] Enable Authentication (Email/Password, Google)
- [ ] Set up Firestore Database
- [ ] Set up Firebase Storage
- [ ] Configure environment variables
- [ ] Initialize database collections
- [ ] Set up security rules
- [ ] Create admin user
- [ ] Configure Razorpay
- [ ] Set up Proxmox
- [ ] Test all functionality
- [ ] Deploy to production

Your HPanel VPS Control Panel should now be fully configured and ready to use! 🎉
