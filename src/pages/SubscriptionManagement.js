import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, orderBy, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { format, addDays, differenceInDays } from 'date-fns';
import { 
  FaServer, 
  FaPlay, 
  FaPause, 
  FaStop, 
  FaRedo, 
  FaEdit, 
  FaKey,
  FaCog,
  FaArrowUp,
  FaCalendarAlt,
  FaExclamationTriangle,
  FaCheckCircle,
  FaClock,
  FaTerminal,
  FaDownload,
  FaUpload
} from 'react-icons/fa';
import { VPS_STATUS } from '../config/constants';
import './SubscriptionManagement.css';

const SubscriptionManagement = () => {
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVPS, setSelectedVPS] = useState(null);
  const [showChangeHostname, setShowChangeHostname] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [actionLoading, setActionLoading] = useState({});

  useEffect(() => {
    if (!user) return;

    const subscriptionsQuery = query(
      collection(db, 'vps_instances'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(subscriptionsQuery, (snapshot) => {
      const subscriptionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setSubscriptions(subscriptionsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleVMControl = async (vpsId, action) => {
    setActionLoading(prev => ({ ...prev, [vpsId]: true }));

    try {
      // Update VM status in Firestore
      let newStatus;
      switch (action) {
        case 'start':
          newStatus = VPS_STATUS.ACTIVE;
          break;
        case 'stop':
          newStatus = VPS_STATUS.SUSPENDED;
          break;
        case 'restart':
          newStatus = VPS_STATUS.ACTIVE;
          break;
        default:
          newStatus = VPS_STATUS.SUSPENDED;
      }

      await updateDoc(doc(db, 'vps_instances', vpsId), {
        status: newStatus,
        updatedAt: new Date()
      });

      // In a real app, you would also call Proxmox API here
      // await proxmoxAPI[action](vps.vmId);
      
    } catch (error) {
      console.error(`Error performing ${action} on VPS:`, error);
    } finally {
      setActionLoading(prev => ({ ...prev, [vpsId]: false }));
    }
  };

  const handleChangeHostname = async (vpsId, newHostname) => {
    try {
      await updateDoc(doc(db, 'vps_instances', vpsId), {
        hostname: newHostname,
        updatedAt: new Date()
      });
      setShowChangeHostname(false);
      setSelectedVPS(null);
    } catch (error) {
      console.error('Error changing hostname:', error);
    }
  };

  const handleChangePassword = async (vpsId, newPassword) => {
    try {
      await updateDoc(doc(db, 'vps_instances', vpsId), {
        rootPassword: newPassword,
        updatedAt: new Date()
      });
      setShowChangePassword(false);
      setSelectedVPS(null);
    } catch (error) {
      console.error('Error changing password:', error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case VPS_STATUS.ACTIVE: return <FaCheckCircle className="text-green-500" />;
      case VPS_STATUS.SUSPENDED: return <FaPause className="text-yellow-500" />;
      case VPS_STATUS.TERMINATED: return <FaStop className="text-red-500" />;
      case VPS_STATUS.PENDING: return <FaClock className="text-blue-500" />;
      default: return <FaClock className="text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case VPS_STATUS.ACTIVE: return 'status-active';
      case VPS_STATUS.SUSPENDED: return 'status-suspended';
      case VPS_STATUS.TERMINATED: return 'status-terminated';
      case VPS_STATUS.PENDING: return 'status-pending';
      default: return 'status-unknown';
    }
  };

  const getRenewalStatus = (subscription) => {
    const renewalDate = subscription.renewalDate?.toDate() || addDays(subscription.createdAt?.toDate() || new Date(), 30);
    const daysUntilRenewal = differenceInDays(renewalDate, new Date());
    
    if (daysUntilRenewal <= 0) {
      return { status: 'expired', days: 0, color: 'text-red-500' };
    } else if (daysUntilRenewal <= 7) {
      return { status: 'warning', days: daysUntilRenewal, color: 'text-yellow-500' };
    } else {
      return { status: 'active', days: daysUntilRenewal, color: 'text-green-500' };
    }
  };

  const renderVPSCard = (subscription) => {
    const renewalStatus = getRenewalStatus(subscription);

    return (
      <div key={subscription.id} className="vps-card">
        <div className="vps-header">
          <div className="vps-info">
            <h3>{subscription.name || `VPS-${subscription.id.slice(-6)}`}</h3>
            <p className="vps-hostname">{subscription.hostname || 'hostname not set'}</p>
          </div>
          <div className={`vps-status ${getStatusColor(subscription.status)}`}>
            {getStatusIcon(subscription.status)}
            <span>{subscription.status}</span>
          </div>
        </div>

        <div className="vps-specs">
          <div className="spec-item">
            <span className="spec-label">CPU:</span>
            <span className="spec-value">{subscription.plan?.cpu_cores || 0} cores</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">RAM:</span>
            <span className="spec-value">{subscription.plan?.ram || 0} MB</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Storage:</span>
            <span className="spec-value">{subscription.plan?.storage || 0} GB</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">IP:</span>
            <span className="spec-value">{subscription.ipAddress || 'Pending'}</span>
          </div>
        </div>

        <div className="renewal-info">
          <div className={`renewal-status ${renewalStatus.status}`}>
            <FaCalendarAlt className="renewal-icon" />
            <span>Renewal: {format(subscription.renewalDate?.toDate() || addDays(subscription.createdAt?.toDate() || new Date(), 30), 'MMM dd, yyyy')}</span>
            <div className={`renewal-indicator ${renewalStatus.color}`}>
              <div className="renewal-circle"></div>
              <span>{renewalStatus.days} days</span>
            </div>
          </div>
        </div>

        <div className="vps-actions">
          <div className="action-group">
            <button 
              className="btn btn-success btn-sm"
              onClick={() => handleVMControl(subscription.id, 'start')}
              disabled={subscription.status === VPS_STATUS.ACTIVE || actionLoading[subscription.id]}
            >
              <FaPlay /> Start
            </button>
            <button 
              className="btn btn-warning btn-sm"
              onClick={() => handleVMControl(subscription.id, 'stop')}
              disabled={subscription.status !== VPS_STATUS.ACTIVE || actionLoading[subscription.id]}
            >
              <FaPause /> Stop
            </button>
            <button 
              className="btn btn-info btn-sm"
              onClick={() => handleVMControl(subscription.id, 'restart')}
              disabled={subscription.status !== VPS_STATUS.ACTIVE || actionLoading[subscription.id]}
            >
              <FaRedo /> Restart
            </button>
          </div>

          <div className="action-group">
            <button 
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSelectedVPS(subscription);
                setShowChangeHostname(true);
              }}
            >
              <FaEdit /> Hostname
            </button>
            <button 
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSelectedVPS(subscription);
                setShowChangePassword(true);
              }}
            >
              <FaKey /> Password
            </button>
            <button 
              className="btn btn-primary btn-sm"
              onClick={() => {
                setSelectedVPS(subscription);
                setShowUpgradeModal(true);
              }}
            >
              <FaArrowUp /> Upgrade
            </button>
          </div>

          <div className="action-group">
            <button 
              className="btn btn-info btn-sm"
              onClick={() => window.open(`/console/${subscription.id}`, '_blank')}
              disabled={subscription.status !== VPS_STATUS.ACTIVE}
            >
              <FaTerminal /> Console
            </button>
            <button 
              className="btn btn-secondary btn-sm"
              onClick={() => handleVMControl(subscription.id, 'backup')}
              disabled={subscription.status !== VPS_STATUS.ACTIVE}
            >
              <FaDownload /> Backup
            </button>
          </div>
        </div>

        <div className="vps-footer">
          <div className="vps-meta">
            <span>Created: {format(subscription.createdAt?.toDate() || new Date(), 'MMM dd, yyyy')}</span>
            {subscription.lastBackup && (
              <span>Last Backup: {format(subscription.lastBackup.toDate(), 'MMM dd, yyyy')}</span>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="subscription-management">
        <div className="loading-spinner"></div>
        <p>Loading your VPS subscriptions...</p>
      </div>
    );
  }

  return (
    <div className="subscription-management">
      <div className="subscription-header">
        <h1><FaServer className="icon" /> My VPS Subscriptions</h1>
        <p>Manage your active VPS services and subscriptions</p>
      </div>

      {subscriptions.length === 0 ? (
        <div className="empty-state">
          <FaServer className="empty-icon" />
          <h3>No VPS Subscriptions</h3>
          <p>You don't have any active VPS subscriptions yet.</p>
          <button 
            className="btn btn-primary"
            onClick={() => window.location.href = '/vps-plans'}
          >
            Browse VPS Plans
          </button>
        </div>
      ) : (
        <div className="subscriptions-grid">
          {subscriptions.map(renderVPSCard)}
        </div>
      )}

      {/* Change Hostname Modal */}
      {showChangeHostname && selectedVPS && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Change Hostname</h3>
            <div className="form-group">
              <label>New Hostname</label>
              <input
                type="text"
                defaultValue={selectedVPS.hostname || ''}
                placeholder="Enter new hostname"
                id="hostname-input"
              />
            </div>
            <div className="modal-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setShowChangeHostname(false);
                  setSelectedVPS(null);
                }}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  const newHostname = document.getElementById('hostname-input').value;
                  if (newHostname) {
                    handleChangeHostname(selectedVPS.id, newHostname);
                  }
                }}
              >
                Change Hostname
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showChangePassword && selectedVPS && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Change Root Password</h3>
            <div className="form-group">
              <label>New Root Password</label>
              <input
                type="password"
                placeholder="Enter new password"
                id="password-input"
              />
            </div>
            <div className="modal-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setShowChangePassword(false);
                  setSelectedVPS(null);
                }}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  const newPassword = document.getElementById('password-input').value;
                  if (newPassword) {
                    handleChangePassword(selectedVPS.id, newPassword);
                  }
                }}
              >
                Change Password
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upgrade Modal */}
      {showUpgradeModal && selectedVPS && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Upgrade VPS Plan</h3>
            <p>Choose a new plan to upgrade your VPS:</p>
            <div className="upgrade-options">
              {/* Upgrade options would be populated from available plans */}
              <div className="upgrade-option">
                <h4>Standard VPS</h4>
                <p>2 CPU • 2GB RAM • 40GB Storage</p>
                <span className="price">$12.99/month</span>
              </div>
              <div className="upgrade-option">
                <h4>Premium VPS</h4>
                <p>4 CPU • 4GB RAM • 80GB Storage</p>
                <span className="price">$24.99/month</span>
              </div>
            </div>
            <div className="modal-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setShowUpgradeModal(false);
                  setSelectedVPS(null);
                }}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  // Handle upgrade logic
                  setShowUpgradeModal(false);
                  setSelectedVPS(null);
                }}
              >
                Upgrade Plan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionManagement;
