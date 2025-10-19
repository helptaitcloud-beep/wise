-- Firestore Database Operations Script
-- This file contains SQL-like operations for Firestore collections
-- Note: Firestore is NoSQL, but these are the equivalent operations

-- =============================================
-- COLLECTIONS AND DOCUMENTS SETUP
-- =============================================

-- Create VPS Plans Collection
INSERT INTO vps_plans (id, name, price, currency, billing_cycle, cpu_cores, ram, storage, bandwidth, features, active, createdAt, updatedAt) VALUES
('basic', 'Basic VPS', 5.99, 'USD', 'monthly', 1, 1024, 20, 1000, ['SSD Storage', '24/7 Support', '99.9% Uptime'], true, NOW(), NOW()),
('standard', 'Standard VPS', 12.99, 'USD', 'monthly', 2, 2048, 40, 2000, ['SSD Storage', '24/7 Support', '99.9% Uptime', 'Backup'], true, NOW(), NOW()),
('premium', 'Premium VPS', 24.99, 'USD', 'monthly', 4, 4096, 80, 4000, ['SSD Storage', '24/7 Support', '99.9% Uptime', 'Backup', 'Priority Support'], true, NOW(), NOW());

-- Create System Settings Document
INSERT INTO system_settings (id, gst_rate, currency, auto_suspend_days, auto_delete_days, maintenance_mode, email_verification_required, google_login_enabled, razorpay_enabled, proxmox_enabled, updatedAt) VALUES
('main', 0.18, 'USD', 30, 45, false, true, true, false, false, NOW());

-- Create Admin User Template
INSERT INTO users (uid, email, displayName, role, permissions, emailVerified, profileCompleted, twoFactorEnabled, ipWhitelist, createdAt, lastLogin) VALUES
('admin-user-id', 'admin@yourdomain.com', 'System Administrator', 'superadmin', ['all_permissions'], true, true, false, [], NOW(), NOW());

-- Create Notification Templates
INSERT INTO notification_templates (id, name, subject, body, type, active) VALUES
('welcome', 'Welcome Email', 'Welcome to HPanel VPS Hosting!', 'Thank you for registering with HPanel. Please verify your email to get started.', 'email', true),
('vps_created', 'VPS Created', 'Your VPS is Ready!', 'Your VPS has been successfully created and is now ready to use.', 'email', true),
('payment_success', 'Payment Success', 'Payment Successful', 'Your payment has been processed successfully. Thank you for your business!', 'email', true),
('vps_suspended', 'VPS Suspended', 'VPS Service Suspended', 'Your VPS service has been suspended due to non-payment. Please update your payment method.', 'email', true);

-- =============================================
-- SAMPLE DATA QUERIES
-- =============================================

-- Get all active VPS plans
SELECT * FROM vps_plans WHERE active = true ORDER BY price ASC;

-- Get user by email
SELECT * FROM users WHERE email = 'user@example.com';

-- Get VPS instances for a specific user
SELECT * FROM vps_instances WHERE userId = 'user-id' ORDER BY createdAt DESC;

-- Get pending orders
SELECT * FROM orders WHERE status = 'pending' ORDER BY createdAt DESC;

-- Get open support tickets
SELECT * FROM tickets WHERE status IN ('open', 'in_progress') ORDER BY createdAt DESC;

-- Get system settings
SELECT * FROM system_settings WHERE id = 'main';

-- =============================================
-- UPDATE OPERATIONS
-- =============================================

-- Update VPS plan pricing
UPDATE vps_plans SET price = 6.99, updatedAt = NOW() WHERE id = 'basic';

-- Update user profile
UPDATE users SET displayName = 'New Name', updatedAt = NOW() WHERE uid = 'user-id';

-- Update VPS instance status
UPDATE vps_instances SET status = 'active', updatedAt = NOW() WHERE id = 'vps-instance-id';

-- Update order status
UPDATE orders SET status = 'paid', paymentId = 'payment-id', updatedAt = NOW() WHERE id = 'order-id';

-- Update system settings
UPDATE system_settings SET gst_rate = 0.20, updatedAt = NOW() WHERE id = 'main';

-- =============================================
-- DELETE OPERATIONS
-- =============================================

-- Delete inactive VPS plan
DELETE FROM vps_plans WHERE id = 'old-plan' AND active = false;

-- Delete old orders (older than 1 year)
DELETE FROM orders WHERE createdAt < DATE_SUB(NOW(), INTERVAL 1 YEAR);

-- Delete resolved tickets (older than 6 months)
DELETE FROM tickets WHERE status = 'closed' AND createdAt < DATE_SUB(NOW(), INTERVAL 6 MONTH);

-- =============================================
-- ANALYTICS QUERIES
-- =============================================

-- Get total revenue for current month
SELECT SUM(total) as monthly_revenue FROM orders 
WHERE status = 'paid' 
AND MONTH(createdAt) = MONTH(NOW()) 
AND YEAR(createdAt) = YEAR(NOW());

-- Get active VPS instances count
SELECT COUNT(*) as active_vps_count FROM vps_instances WHERE status = 'active';

-- Get user registration count by month
SELECT DATE_FORMAT(createdAt, '%Y-%m') as month, COUNT(*) as registrations 
FROM users 
WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
GROUP BY DATE_FORMAT(createdAt, '%Y-%m')
ORDER BY month DESC;

-- Get most popular VPS plans
SELECT plan.name, COUNT(*) as orders_count 
FROM orders o 
JOIN vps_plans plan ON o.planId = plan.id 
WHERE o.status = 'paid'
GROUP BY plan.id, plan.name
ORDER BY orders_count DESC
LIMIT 5;

-- =============================================
-- INDEXES (Firestore Composite Indexes)
-- =============================================

-- Users collection indexes
CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_users_role ON users (role);
CREATE INDEX idx_users_createdAt ON users (createdAt);

-- VPS instances collection indexes
CREATE INDEX idx_vps_instances_userId ON vps_instances (userId);
CREATE INDEX idx_vps_instances_status ON vps_instances (status);
CREATE INDEX idx_vps_instances_userId_status ON vps_instances (userId, status);
CREATE INDEX idx_vps_instances_createdAt ON vps_instances (createdAt);

-- Orders collection indexes
CREATE INDEX idx_orders_userId ON orders (userId);
CREATE INDEX idx_orders_status ON orders (status);
CREATE INDEX idx_orders_userId_status ON orders (userId, status);
CREATE INDEX idx_orders_createdAt ON orders (createdAt);
CREATE INDEX idx_orders_status_createdAt ON orders (status, createdAt);

-- Tickets collection indexes
CREATE INDEX idx_tickets_userId ON tickets (userId);
CREATE INDEX idx_tickets_status ON tickets (status);
CREATE INDEX idx_tickets_priority ON tickets (priority);
CREATE INDEX idx_tickets_userId_status ON tickets (userId, status);
CREATE INDEX idx_tickets_createdAt ON tickets (createdAt);

-- =============================================
-- MAINTENANCE QUERIES
-- =============================================

-- Find expired VPS instances
SELECT * FROM vps_instances 
WHERE renewalDate < NOW() 
AND status = 'active';

-- Find suspended VPS instances that should be deleted
SELECT * FROM vps_instances 
WHERE status = 'suspended' 
AND suspendedAt < DATE_SUB(NOW(), INTERVAL 15 DAY);

-- Find users with incomplete profiles
SELECT * FROM users 
WHERE profileCompleted = false 
AND createdAt < DATE_SUB(NOW(), INTERVAL 7 DAY);

-- Find failed payments that need retry
SELECT * FROM orders 
WHERE status = 'failed' 
AND paymentMethod = 'razorpay'
AND createdAt > DATE_SUB(NOW(), INTERVAL 24 HOUR);

-- =============================================
-- BACKUP AND RESTORE OPERATIONS
-- =============================================

-- Export all data (for backup)
SELECT * FROM users;
SELECT * FROM vps_instances;
SELECT * FROM orders;
SELECT * FROM tickets;
SELECT * FROM vps_plans;
SELECT * FROM system_settings;
SELECT * FROM notification_templates;

-- =============================================
-- SECURITY AUDIT QUERIES
-- =============================================

-- Find users with admin privileges
SELECT uid, email, displayName, role FROM users WHERE role IN ('agent', 'superadmin');

-- Find failed login attempts
SELECT * FROM user_logs WHERE action = 'login_failed' ORDER BY createdAt DESC LIMIT 100;

-- Find suspicious activity
SELECT * FROM user_logs WHERE action = 'suspicious_activity' ORDER BY createdAt DESC;

-- =============================================
-- PERFORMANCE MONITORING
-- =============================================

-- Find slow queries (if using Firebase Performance Monitoring)
SELECT * FROM performance_logs WHERE duration > 5000 ORDER BY createdAt DESC;

-- Monitor database usage
SELECT COUNT(*) as total_documents FROM users;
SELECT COUNT(*) as total_documents FROM vps_instances;
SELECT COUNT(*) as total_documents FROM orders;
SELECT COUNT(*) as total_documents FROM tickets;

-- =============================================
-- NOTES FOR FIRESTORE IMPLEMENTATION
-- =============================================

/*
IMPORTANT NOTES:

1. Firestore is a NoSQL database, so these SQL queries are conceptual
2. Use Firebase SDK or Firestore REST API for actual operations
3. Composite indexes must be created in Firebase Console
4. Use batch operations for multiple writes
5. Implement proper error handling and retry logic
6. Use Firestore transactions for data consistency
7. Monitor Firestore usage and costs
8. Implement proper pagination for large datasets
9. Use Firestore security rules for data protection
10. Consider using Firestore triggers for automation

For actual implementation, use:
- Firebase Admin SDK for server-side operations
- Firebase Client SDK for client-side operations
- Firestore REST API for external integrations
*/
