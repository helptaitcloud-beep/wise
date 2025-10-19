# Firebase Security Rules

## 🔒 Firestore Database Security Rules

Copy and paste these rules into **Firestore Database → Rules**:

```javascript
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
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'superadmin';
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
```

## 🗄️ Storage Security Rules

Copy and paste these rules into **Storage → Rules**:

```javascript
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
    
    // Admin uploads - only superadmins can access
    match /admin/{allPaths=**} {
      allow read, write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'superadmin';
    }
    
    // Public assets - readable by all authenticated users
    match /public/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'superadmin';
    }
  }
}
```

## 📋 Step-by-Step Setup Instructions

### 1. Firestore Security Rules
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `hpanel-db`
3. Go to **Firestore Database** → **Rules**
4. Delete the existing rules
5. Copy and paste the **Firestore Database Security Rules** above
6. Click **Publish**

### 2. Storage Security Rules
1. In the same Firebase Console
2. Go to **Storage** → **Rules**
3. Delete the existing rules
4. Copy and paste the **Storage Security Rules** above
5. Click **Publish**

## 🔐 What These Rules Do

### Firestore Rules:
- **Users**: Can only access their own user data
- **VPS Instances**: Users can only see their own VPS instances
- **Orders**: Users can only see their own orders
- **Tickets**: Users can only see their own support tickets
- **VPS Plans**: All users can read, only superadmin can modify
- **System Settings**: All users can read, only superadmin can modify
- **Analytics**: Only agents and superadmins can access

### Storage Rules:
- **User Files**: Users can only access their own files
- **Ticket Attachments**: Users can only access their own ticket files
- **VPS Backups**: Users can only access their own backups
- **Admin Files**: Only superadmins can access admin files
- **Public Assets**: All authenticated users can read

## ⚠️ Important Notes

1. **Test Rules**: After publishing, test the rules with your app
2. **Monitor Usage**: Check Firebase Console for rule violations
3. **Update Rules**: Modify rules as your app evolves
4. **Backup Rules**: Save your rules before making changes

## 🧪 Testing Security Rules

### Test Firestore Rules:
1. Try to read/write data as different users
2. Verify users can only access their own data
3. Test admin permissions

### Test Storage Rules:
1. Try to upload files to different paths
2. Verify access restrictions
3. Test file download permissions

## 🔧 Troubleshooting

### Common Issues:
- **Permission Denied**: Check if user has correct role
- **Rules Not Applied**: Wait a few minutes after publishing
- **Test Mode**: Make sure you're not in test mode

### Debug Steps:
1. Check Firebase Console logs
2. Verify user authentication
3. Check user roles in database
4. Test with different user accounts

Your Firebase security rules are now properly configured! 🔒
