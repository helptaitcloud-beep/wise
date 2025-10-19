# HPanel - VPS Hosting Control Panel

A comprehensive React-based control panel for VPS hosting services with Firebase authentication, Proxmox integration, and advanced admin features.

## Features

### 🔐 Authentication & Security
- Firebase Authentication with Google OAuth
- JWT token-based authentication
- Role-based access control (User, Agent, Superadmin)
- 2FA support for admin accounts
- IP whitelisting for enhanced security
- Rate limiting and encryption

### 💰 Billing & Wallet System
- Integrated wallet with add/withdraw funds
- Razorpay payment integration
- Auto-suspend on expiry
- Payment history and methods
- Revenue tracking and analytics

### 🎫 Support System
- Advanced ticketing system
- File uploads with virus scanning
- Internal/external comments
- Status management (Open, In Progress, Resolved, Closed)
- Priority levels (Low, Medium, High, Urgent)

### 🖥️ VPS Management
- Proxmox integration for VM management
- Auto VM creation after purchase
- Start/Stop/Restart/Delete VMs
- Console access
- Backup and snapshot management
- Resource monitoring

### 👥 Admin Dashboard
- User management with role assignment
- Revenue tracking (Today, Month, Year)
- VPS instance management
- Support ticket management
- System analytics and monitoring
- Security settings configuration

### 📱 Mobile Responsive
- Fully responsive design
- Mobile-optimized navigation
- Touch-friendly interface
- Progressive Web App features

## Setup Instructions

### 1. Prerequisites
- Node.js 16+ and npm
- Firebase project
- Proxmox server
- Razorpay account
- Email server (SMTP)

### 2. Environment Configuration
Create a `.env` file in the root directory with the following variables:

```env
# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=your-firebase-api-key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
REACT_APP_FIREBASE_APP_ID=your-app-id
REACT_APP_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX

# Encryption Key for Local Storage
REACT_APP_ENCRYPTION_KEY=your-32-character-encryption-key

# Proxmox Configuration
REACT_APP_PROXMOX_API_URL=https://your-proxmox-server:8006
REACT_APP_PROXMOX_USERNAME=root@pam
REACT_APP_PROXMOX_PASSWORD=your-proxmox-password
REACT_APP_PROXMOX_NODE=your-node-name
REACT_APP_PROXMOX_STORAGE=local-lvm
REACT_APP_PROXMOX_NETWORK=vmbr0

# Razorpay Configuration
REACT_APP_RAZORPAY_KEY_ID=your-razorpay-key-id
REACT_APP_RAZORPAY_KEY_SECRET=your-razorpay-key-secret
REACT_APP_RAZORPAY_WEBHOOK_SECRET=your-webhook-secret

# Email Server Configuration
REACT_APP_EMAIL_HOST=smtp.gmail.com
REACT_APP_EMAIL_PORT=587
REACT_APP_EMAIL_SECURE=false
REACT_APP_EMAIL_USER=your-email@gmail.com
REACT_APP_EMAIL_PASS=your-app-password
REACT_APP_EMAIL_FROM=noreply@yourdomain.com

# Development Settings
REACT_APP_USE_FIREBASE_EMULATOR=false
NODE_ENV=development
```

### 3. Installation

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build
```

### 4. Firebase Setup

1. Create a Firebase project
2. Enable Authentication (Email/Password and Google)
3. Enable Firestore Database
4. Enable Storage
5. Configure security rules
6. Add your domain to authorized domains

### 5. Proxmox Setup

1. Ensure Proxmox server is accessible
2. Create API user with appropriate permissions
3. Configure storage and network settings
4. Test API connectivity

### 6. Razorpay Setup

1. Create Razorpay account
2. Get API keys from dashboard
3. Configure webhooks for payment events
4. Set up test mode for development

### 7. Email Server Setup

1. Configure SMTP server settings
2. Set up SPF, DKIM, and DMARC records
3. Test email delivery
4. Configure email templates

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── Sidebar.js      # Navigation sidebar
│   ├── Header.js       # Top header with user menu
│   ├── ProtectedRoute.js # Route protection
│   └── AdminRoute.js   # Admin route protection
├── pages/              # Page components
│   ├── Auth.js         # Login/Register
│   ├── Dashboard.js    # Main dashboard
│   ├── Wallet.js       # Wallet management
│   ├── Tickets.js      # Support tickets
│   ├── VPSManagement.js # VPS management
│   └── AdminDashboard.js # Admin panel
├── services/           # API services
│   └── proxmox.js      # Proxmox integration
├── config/             # Configuration files
│   ├── firebase.js     # Firebase config
│   └── constants.js    # App constants
├── context/            # React contexts
│   └── AuthContext.js  # Authentication context
└── App.js              # Main app component
```

## Security Features

- **Data Encryption**: All sensitive data encrypted using AES
- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: API rate limiting to prevent abuse
- **IP Whitelisting**: Admin access restricted to specific IPs
- **2FA Support**: Two-factor authentication for admin accounts
- **Secure Storage**: Encrypted local storage for user data

## API Integration

### Proxmox API
- VM creation and management
- Resource monitoring
- Console access
- Backup management

### Razorpay API
- Payment processing
- Webhook handling
- Refund management
- Subscription billing

### Firebase Services
- Authentication
- Firestore database
- Cloud storage
- Cloud functions

## Deployment

### Production Build
```bash
npm run build
```

### Environment Variables
Ensure all production environment variables are set:
- Firebase configuration
- Proxmox credentials
- Razorpay keys
- Email server settings

### Security Checklist
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Set up proper Firebase security rules
- [ ] Configure Proxmox API permissions
- [ ] Set up email authentication
- [ ] Enable rate limiting
- [ ] Configure backup strategies

## Support

For support and questions:
- Create a ticket in the admin panel
- Check the FAQ section
- Review the documentation

## License

This project is proprietary software. All rights reserved.

## Contributing

This is a private project. Contact the development team for contribution guidelines.
