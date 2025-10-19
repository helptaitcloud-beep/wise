// User Roles
export const USER_ROLES = {
  USER: 'user',
  AGENT: 'agent',
  SUPERADMIN: 'superadmin'
};

// Permission levels
export const PERMISSIONS = {
  // User permissions
  USER: [
    'view_own_profile',
    'edit_own_profile',
    'view_own_subscriptions',
    'manage_own_billing',
    'create_support_ticket',
    'view_own_tickets',
    'manage_own_vps'
  ],
  
  // Agent permissions
  AGENT: [
    'view_own_profile',
    'edit_own_profile',
    'view_all_users',
    'view_all_tickets',
    'manage_tickets',
    'view_revenue_data',
    'manage_vps_instances'
  ],
  
  // Superadmin permissions
  SUPERADMIN: [
    'all_permissions',
    'manage_users',
    'manage_agents',
    'manage_products',
    'view_analytics',
    'manage_system_settings',
    'manage_billing',
    'manage_vps_instances',
    'view_security_logs',
    'manage_ip_whitelist'
  ]
};

// Ticket statuses
export const TICKET_STATUS = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed'
};

// Ticket priorities
export const TICKET_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
};

// VPS statuses
export const VPS_STATUS = {
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  TERMINATED: 'terminated',
  PENDING: 'pending'
};

// Payment statuses
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded'
};

// Security settings
export const SECURITY_CONFIG = {
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes
  SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours
  PASSWORD_MIN_LENGTH: 8,
  REQUIRE_2FA_FOR_ADMIN: true,
  REQUIRE_IP_WHITELIST_FOR_ADMIN: true
};

// API endpoints
export const API_ENDPOINTS = {
  AUTH: '/api/auth',
  USERS: '/api/users',
  TICKETS: '/api/tickets',
  BILLING: '/api/billing',
  VPS: '/api/vps',
  ADMIN: '/api/admin',
  ANALYTICS: '/api/analytics'
};

// File upload limits
export const FILE_UPLOAD_LIMITS = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'text/plain'],
  MAX_FILES_PER_TICKET: 5
};

// Rate limiting
export const RATE_LIMITS = {
  LOGIN: { requests: 5, window: 15 * 60 * 1000 }, // 5 requests per 15 minutes
  API: { requests: 100, window: 15 * 60 * 1000 }, // 100 requests per 15 minutes
  TICKET_CREATION: { requests: 3, window: 60 * 60 * 1000 }, // 3 tickets per hour
  PASSWORD_RESET: { requests: 3, window: 60 * 60 * 1000 } // 3 password resets per hour
};

// Email templates
export const EMAIL_TEMPLATES = {
  WELCOME: 'welcome',
  VERIFICATION: 'verification',
  PASSWORD_RESET: 'password_reset',
  TICKET_CREATED: 'ticket_created',
  TICKET_UPDATED: 'ticket_updated',
  PAYMENT_SUCCESS: 'payment_success',
  PAYMENT_FAILED: 'payment_failed',
  VPS_SUSPENDED: 'vps_suspended',
  VPS_ACTIVATED: 'vps_activated'
};

// Proxmox configuration
export const PROXMOX_CONFIG = {
  API_URL: process.env.REACT_APP_PROXMOX_API_URL || 'https://your-proxmox-server:8006',
  USERNAME: process.env.REACT_APP_PROXMOX_USERNAME || 'root@pam',
  PASSWORD: process.env.REACT_APP_PROXMOX_PASSWORD || 'your-password',
  NODE: process.env.REACT_APP_PROXMOX_NODE || 'your-node',
  STORAGE: process.env.REACT_APP_PROXMOX_STORAGE || 'local-lvm',
  NETWORK: process.env.REACT_APP_PROXMOX_NETWORK || 'vmbr0'
};

// Razorpay configuration
export const RAZORPAY_CONFIG = {
  KEY_ID: process.env.REACT_APP_RAZORPAY_KEY_ID || 'your-key-id',
  KEY_SECRET: process.env.REACT_APP_RAZORPAY_KEY_SECRET || 'your-key-secret',
  WEBHOOK_SECRET: process.env.REACT_APP_RAZORPAY_WEBHOOK_SECRET || 'your-webhook-secret'
};

// Email server configuration
export const EMAIL_CONFIG = {
  HOST: process.env.REACT_APP_EMAIL_HOST || 'smtp.gmail.com',
  PORT: process.env.REACT_APP_EMAIL_PORT || 587,
  SECURE: process.env.REACT_APP_EMAIL_SECURE === 'true',
  USER: process.env.REACT_APP_EMAIL_USER || 'your-email@gmail.com',
  PASS: process.env.REACT_APP_EMAIL_PASS || 'your-app-password',
  FROM: process.env.REACT_APP_EMAIL_FROM || 'noreply@yourdomain.com'
};

// Default VPS plans
export const DEFAULT_VPS_PLANS = [
  {
    id: 'basic',
    name: 'Basic VPS',
    price: 5.99,
    currency: 'USD',
    billing_cycle: 'monthly',
    cpu_cores: 1,
    ram: 1024, // MB
    storage: 20, // GB
    bandwidth: 1000, // GB
    features: ['SSD Storage', '24/7 Support', '99.9% Uptime']
  },
  {
    id: 'standard',
    name: 'Standard VPS',
    price: 12.99,
    currency: 'USD',
    billing_cycle: 'monthly',
    cpu_cores: 2,
    ram: 2048, // MB
    storage: 40, // GB
    bandwidth: 2000, // GB
    features: ['SSD Storage', '24/7 Support', '99.9% Uptime', 'Backup']
  },
  {
    id: 'premium',
    name: 'Premium VPS',
    price: 24.99,
    currency: 'USD',
    billing_cycle: 'monthly',
    cpu_cores: 4,
    ram: 4096, // MB
    storage: 80, // GB
    bandwidth: 4000, // GB
    features: ['SSD Storage', '24/7 Support', '99.9% Uptime', 'Backup', 'Priority Support']
  }
];
