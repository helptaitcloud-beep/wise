// Firebase Firestore Database Setup Script
// Run this script to initialize your Firestore database with the required collections and security rules

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, doc, setDoc, writeBatch } = require('firebase/firestore');

// Your Firebase config (replace with your actual config)
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Initialize database collections and sample data
async function initializeDatabase() {
  try {
    console.log('🚀 Starting Firebase database initialization...');

    // Create sample VPS plans
    const plansRef = collection(db, 'vps_plans');
    const samplePlans = [
      {
        id: 'basic',
        name: 'Basic VPS',
        price: 5.99,
        currency: 'USD',
        billing_cycle: 'monthly',
        cpu_cores: 1,
        ram: 1024,
        storage: 20,
        bandwidth: 1000,
        features: ['SSD Storage', '24/7 Support', '99.9% Uptime'],
        active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'standard',
        name: 'Standard VPS',
        price: 12.99,
        currency: 'USD',
        billing_cycle: 'monthly',
        cpu_cores: 2,
        ram: 2048,
        storage: 40,
        bandwidth: 2000,
        features: ['SSD Storage', '24/7 Support', '99.9% Uptime', 'Backup'],
        active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'premium',
        name: 'Premium VPS',
        price: 24.99,
        currency: 'USD',
        billing_cycle: 'monthly',
        cpu_cores: 4,
        ram: 4096,
        storage: 80,
        bandwidth: 4000,
        features: ['SSD Storage', '24/7 Support', '99.9% Uptime', 'Backup', 'Priority Support'],
        active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    // Add VPS plans
    for (const plan of samplePlans) {
      await setDoc(doc(plansRef, plan.id), plan);
      console.log(`✅ Added VPS plan: ${plan.name}`);
    }

    // Create system settings
    const settingsRef = doc(db, 'system_settings', 'main');
    const systemSettings = {
      gst_rate: 0.18, // 18% GST
      currency: 'USD',
      auto_suspend_days: 30,
      auto_delete_days: 45,
      maintenance_mode: false,
      email_verification_required: true,
      google_login_enabled: true,
      razorpay_enabled: false, // Set to true when you configure Razorpay
      proxmox_enabled: false, // Set to true when you configure Proxmox
      updatedAt: new Date()
    };
    await setDoc(settingsRef, systemSettings);
    console.log('✅ Added system settings');

    // Create admin user template (you'll need to create this user manually)
    const adminUserRef = doc(db, 'users', 'admin-user-id');
    const adminUser = {
      uid: 'admin-user-id',
      email: 'admin@yourdomain.com',
      displayName: 'System Administrator',
      role: 'superadmin',
      permissions: ['all_permissions'],
      emailVerified: true,
      profileCompleted: true,
      twoFactorEnabled: false,
      ipWhitelist: [],
      createdAt: new Date(),
      lastLogin: new Date()
    };
    await setDoc(adminUserRef, adminUser);
    console.log('✅ Added admin user template');

    // Create notification templates
    const notificationsRef = collection(db, 'notification_templates');
    const templates = [
      {
        id: 'welcome',
        name: 'Welcome Email',
        subject: 'Welcome to HPanel VPS Hosting!',
        body: 'Thank you for registering with HPanel. Please verify your email to get started.',
        type: 'email',
        active: true
      },
      {
        id: 'vps_created',
        name: 'VPS Created',
        subject: 'Your VPS is Ready!',
        body: 'Your VPS has been successfully created and is now ready to use.',
        type: 'email',
        active: true
      },
      {
        id: 'payment_success',
        name: 'Payment Success',
        subject: 'Payment Successful',
        body: 'Your payment has been processed successfully. Thank you for your business!',
        type: 'email',
        active: true
      },
      {
        id: 'vps_suspended',
        name: 'VPS Suspended',
        subject: 'VPS Service Suspended',
        body: 'Your VPS service has been suspended due to non-payment. Please update your payment method.',
        type: 'email',
        active: true
      }
    ];

    for (const template of templates) {
      await setDoc(doc(notificationsRef, template.id), template);
      console.log(`✅ Added notification template: ${template.name}`);
    }

    console.log('🎉 Database initialization completed successfully!');
    console.log('\n📋 Next steps:');
    console.log('1. Create an admin user account manually');
    console.log('2. Configure Razorpay settings');
    console.log('3. Set up Proxmox integration');
    console.log('4. Configure email server settings');

  } catch (error) {
    console.error('❌ Error initializing database:', error);
  }
}

// Firestore Security Rules
const firestoreRules = `
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      // Admins can read all user documents
      allow read: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['agent', 'superadmin'];
    }
    
    // VPS instances - users can only access their own
    match /vps_instances/{instanceId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
      allow read, write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['agent', 'superadmin'];
    }
    
    // Orders - users can only access their own
    match /orders/{orderId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
      allow read, write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['agent', 'superadmin'];
    }
    
    // Support tickets
    match /tickets/{ticketId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
      allow read, write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['agent', 'superadmin'];
    }
    
    // VPS plans - readable by all authenticated users
    match /vps_plans/{planId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)). reviews.role == 'superadmin';
    }
    
    // System settings - only superadmin can modify
    match /system_settings/{settingId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'superadmin';
    }
    
    // Notification templates - only superadmin can modify
    match /notification_templates/{templateId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'superadmin';
    }
    
    // Analytics - only agents and superadmins can access
    match /analytics/{analyticsId} {
      allow read, write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['agent', 'superadmin'];
    }
  }
}
`;

// Storage Security Rules
const storageRules = `
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Users can upload files to their own folder
    match /users/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Support ticket attachments
    match /tickets/{ticketId}/{allPaths=**} {
      allow read, write: if request.auth != null && 
        get(/databases/$(database)/documents/tickets/$(ticketId)).data.userId == request.auth.uid;
      allow read, write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['agent', 'superadmin'];
    }
    
    // VPS backups - only accessible by the VPS owner
    match /vps_backups/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
`;

console.log('📝 Firestore Security Rules:');
console.log(firestoreRules);
console.log('\n📝 Storage Security Rules:');
console.log(storageRules);

// Uncomment the line below to run the initialization
// initializeDatabase();

module.exports = {
  initializeDatabase,
  firestoreRules,
  storageRules
};
