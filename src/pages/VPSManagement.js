import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, orderBy, onSnapshot, addDoc, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import proxmoxAPI from '../services/proxmox';
import { format } from 'date-fns';
import { 
  FaServer, 
  FaPlay, 
  FaPause, 
  FaStop, 
  FaRedo, 
  FaTrash, 
  FaCog, 
  FaEye,
  FaDownload,
  FaUpload,
  FaCopy,
  FaCamera,
  FaHistory,
  FaChartLine,
  FaTerminal,
  FaShieldAlt,
  FaPlus,
  FaSearch,
  FaFilter
} from 'react-icons/fa';
import { VPS_STATUS, DEFAULT_VPS_PLANS } from '../config/constants';
import './VPSManagement.css';

const VPSManagement = () => {
  const { user, isAdmin } = useAuth();
  const [vpsInstances, setVpsInstances] = useState([]);
  const [proxmoxVMs, setProxmoxVMs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVPS, setSelectedVPS] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [newVPS, setNewVPS] = useState({
    name: '',
    plan: DEFAULT_VPS_PLANS[0].id,
    template: 'ubuntu-20.04-standard_20.04-1_amd64.tar.gz'
  });
  const [actionLoading, setActionLoading] = useState({});

  useEffect(() => {
    if (!user) return;

    // Listen to VPS instances from Firestore
    let vpsQuery;
    if (isAdmin) {
      vpsQuery = query(collection(db, 'vps_instances'), orderBy('createdAt', 'desc'));
    } else {
      vpsQuery = query(
        collection(db, 'vps_instances'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
    }

    const unsubscribeVPS = onSnapshot(vpsQuery, (snapshot) => {
      const vpsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setVpsInstances(vpsData);
    });

    // Fetch Proxmox VMs
    fetchProxmoxVMs();

    setLoading(false);

    return () => {
      unsubscribeVPS();
    };
  }, [user, isAdmin]);

  const fetchProxmoxVMs = async () => {
    try {
      const vms = await proxmoxAPI.getVMs();
      setProxmoxVMs(vms);
    } catch (error) {
      console.error('Error fetching Proxmox VMs:', error);
    }
  };

  const handleCreateVPS = async () => {
    if (!newVPS.name) return;

    try {
      const selectedPlan = DEFAULT_VPS_PLANS.find(plan => plan.id === newVPS.plan);
      
      // Create VM in Proxmox
      const vmResult = await proxmoxAPI.createVM({
        name: newVPS.name,
        cpuCores: selectedPlan.cpu_cores,
        ram: selectedPlan.ram,
        diskSize: selectedPlan.storage,
        template: newVPS.template
      });

      // Create VPS record in Firestore
      const vpsData = {
        userId: user.uid,
        userEmail: user.email,
        userName: user.displayName || user.email,
        name: newVPS.name,
        vmId: vmResult.vmid,
        plan: selectedPlan,
        status: VPS_STATUS.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
        ipAddress: 'Pending',
        os: 'Ubuntu 20.04',
        template: newVPS.template
      };

      await addDoc(collection(db, 'vps_instances'), vpsData);

      setNewVPS({
        name: '',
        plan: DEFAULT_VPS_PLANS[0].id,
        template: 'ubuntu-20.04-standard_20.04-1_amd64.tar.gz'
      });
      setShowCreateModal(false);
    } catch (error) {
      console.error('Error creating VPS:', error);
    }
  };

  const handleVPSAction = async (vpsId, action) => {
    setActionLoading(prev => ({ ...prev, [vpsId]: true }));

    try {
      const vps = vpsInstances.find(v => v.id === vpsId);
      if (!vps) return;

      let result;
      let newStatus;

      switch (action) {
        case 'start':
          result = await proxmoxAPI.startVM(vps.vmId);
          newStatus = VPS_STATUS.ACTIVE;
          break;
        case 'stop':
          result = await proxmoxAPI.stopVM(vps.vmId);
          newStatus = VPS_STATUS.SUSPENDED;
          break;
        case 'restart':
          result = await proxmoxAPI.restartVM(vps.vmId);
          newStatus = VPS_STATUS.ACTIVE;
          break;
        case 'shutdown':
          result = await proxmoxAPI.shutdownVM(vps.vmId);
          newStatus = VPS_STATUS.SUSPENDED;
          break;
        case 'delete':
          if (window.confirm('Are you sure you want to delete this VPS? This action cannot be undone.')) {
            await proxmoxAPI.deleteVM(vps.vmId);
            await deleteDoc(doc(db, 'vps_instances', vpsId));
            setVpsInstances(prev => prev.filter(v => v.id !== vpsId));
            return;
          }
          break;
        default:
          return;
      }

      if (action !== 'delete') {
        await updateDoc(doc(db, 'vps_instances', vpsId), {
          status: newStatus,
          updatedAt: new Date()
        });
      }

      // Refresh Proxmox VMs
      await fetchProxmoxVMs();
    } catch (error) {
      console.error(`Error performing ${action} on VPS:`, error);
    } finally {
      setActionLoading(prev => ({ ...prev, [vpsId]: false }));
    }
  };

  const handleConsoleAccess = async (vpsId) => {
    try {
      const vps = vpsInstances.find(v => v.id === vpsId);
      if (!vps) return;

      const consoleData = await proxmoxAPI.getVMConsole(vps.vmId);
      // Open console in new window
      const consoleURL = `${proxmoxAPI.baseURL}/?console=kvm&vmid=${vps.vmId}&vmname=${vps.name}&node=${proxmoxAPI.node}`;
      window.open(consoleURL, '_blank');
    } catch (error) {
      console.error('Error accessing console:', error);
    }
  };

  const handleBackup = async (vpsId) => {
    try {
      const vps = vpsInstances.find(v => v.id === vpsId);
      if (!vps) return;

      const backupName = `backup-${vps.name}-${Date.now()}`;
      await proxmoxAPI.backupVM(vps.vmId, backupName);
      
      // Update VPS record with backup info
      await updateDoc(doc(db, 'vps_instances', vpsId), {
        lastBackup: new Date(),
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error creating backup:', error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case VPS_STATUS.ACTIVE: return <FaPlay className="text-green-500" />;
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

  const filteredVPS = vpsInstances.filter(vps => {
    const matchesSearch = vps.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vps.userEmail?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || vps.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="vps-management">
        <div className="loading-spinner"></div>
        <p>Loading VPS instances...</p>
      </div>
    );
  }

  return (
    <div className="vps-management">
      <div className="vps-header">
        <h1><FaServer className="icon" /> VPS Management</h1>
        <p>Manage your virtual private servers</p>
      </div>

      {/* Controls */}
      <div className="vps-controls">
        <div className="search-filter">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search VPS instances..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="filter-select"
        >
          <option value="all">All Status</option>
          <option value={VPS_STATUS.ACTIVE}>Active</option>
          <option value={VPS_STATUS.SUSPENDED}>Suspended</option>
          <option value={VPS_STATUS.TERMINATED}>Terminated</option>
          <option value={VPS_STATUS.PENDING}>Pending</option>
        </select>

        <button 
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          <FaPlus /> Create VPS
        </button>
      </div>

      {/* VPS Grid */}
      <div className="vps-grid">
        {filteredVPS.length === 0 ? (
          <div className="empty-state">
            <FaServer className="empty-icon" />
            <p>No VPS instances found</p>
          </div>
        ) : (
          filteredVPS.map((vps) => (
            <div key={vps.id} className="vps-card">
              <div className="vps-header">
                <div className="vps-info">
                  <h3>{vps.name}</h3>
                  <p className="vps-user">{vps.userEmail}</p>
                </div>
                <div className={`vps-status ${getStatusColor(vps.status)}`}>
                  {getStatusIcon(vps.status)}
                  <span>{vps.status}</span>
                </div>
              </div>

              <div className="vps-specs">
                <div className="spec-row">
                  <span className="spec-label">CPU:</span>
                  <span className="spec-value">{vps.plan?.cpu_cores || 0} cores</span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">RAM:</span>
                  <span className="spec-value">{vps.plan?.ram || 0} MB</span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">Storage:</span>
                  <span className="spec-value">{vps.plan?.storage || 0} GB</span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">IP:</span>
                  <span className="spec-value">{vps.ipAddress || 'Pending'}</span>
                </div>
              </div>

              <div className="vps-actions">
                <div className="action-group">
                  <button 
                    className="btn btn-sm btn-success"
                    onClick={() => handleVPSAction(vps.id, 'start')}
                    disabled={vps.status === VPS_STATUS.ACTIVE || actionLoading[vps.id]}
                  >
                    <FaPlay /> Start
                  </button>
                  <button 
                    className="btn btn-sm btn-warning"
                    onClick={() => handleVPSAction(vps.id, 'stop')}
                    disabled={vps.status !== VPS_STATUS.ACTIVE || actionLoading[vps.id]}
                  >
                    <FaPause /> Stop
                  </button>
                  <button 
                    className="btn btn-sm btn-info"
                    onClick={() => handleVPSAction(vps.id, 'restart')}
                    disabled={vps.status !== VPS_STATUS.ACTIVE || actionLoading[vps.id]}
                  >
                    <FaRedo /> Restart
                  </button>
                </div>
                
                <div className="action-group">
                  <button 
                    className="btn btn-sm btn-secondary"
                    onClick={() => handleConsoleAccess(vps.id)}
                    disabled={vps.status !== VPS_STATUS.ACTIVE}
                  >
                    <FaTerminal /> Console
                  </button>
                  <button 
                    className="btn btn-sm btn-primary"
                    onClick={() => {
                      setSelectedVPS(vps);
                      setShowDetailsModal(true);
                    }}
                  >
                    <FaEye /> Details
                  </button>
                  <button 
                    className="btn btn-sm btn-info"
                    onClick={() => handleBackup(vps.id)}
                    disabled={vps.status !== VPS_STATUS.ACTIVE}
                  >
                    <FaCamera /> Backup
                  </button>
                </div>

                <div className="action-group">
                  <button 
                    className="btn btn-sm btn-danger"
                    onClick={() => handleVPSAction(vps.id, 'delete')}
                    disabled={actionLoading[vps.id]}
                  >
                    <FaTrash /> Delete
                  </button>
                </div>
              </div>

              <div className="vps-footer">
                <div className="vps-meta">
                  <span>Created: {format(vps.createdAt?.toDate() || new Date(), 'MMM dd, yyyy')}</span>
                  {vps.lastBackup && (
                    <span>Last Backup: {format(vps.lastBackup.toDate(), 'MMM dd, yyyy')}</span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create VPS Modal */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Create New VPS</h3>
            <div className="form-group">
              <label>VPS Name</label>
              <input
                type="text"
                value={newVPS.name}
                onChange={(e) => setNewVPS(prev => ({ ...prev, name: e.target.value }))}
                placeholder="my-vps-server"
              />
            </div>
            <div className="form-group">
              <label>VPS Plan</label>
              <select
                value={newVPS.plan}
                onChange={(e) => setNewVPS(prev => ({ ...prev, plan: e.target.value }))}
              >
                {DEFAULT_VPS_PLANS.map(plan => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name} - ${plan.price}/month ({plan.cpu_cores} CPU, {plan.ram}MB RAM, {plan.storage}GB Storage)
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Template</label>
              <select
                value={newVPS.template}
                onChange={(e) => setNewVPS(prev => ({ ...prev, template: e.target.value }))}
              >
                <option value="ubuntu-20.04-standard_20.04-1_amd64.tar.gz">Ubuntu 20.04 LTS</option>
                <option value="ubuntu-22.04-standard_22.04-1_amd64.tar.gz">Ubuntu 22.04 LTS</option>
                <option value="debian-11-standard_11.7-1_amd64.tar.gz">Debian 11</option>
                <option value="centos-8-standard_8.5-1_amd64.tar.gz">CentOS 8</option>
              </select>
            </div>
            <div className="modal-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowCreateModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleCreateVPS}
                disabled={!newVPS.name}
              >
                Create VPS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VPS Details Modal */}
      {showDetailsModal && selectedVPS && (
        <div className="modal-overlay">
          <div className="modal-content vps-details-modal">
            <div className="modal-header">
              <h3>{selectedVPS.name} Details</h3>
              <button 
                className="btn btn-sm btn-secondary"
                onClick={() => setShowDetailsModal(false)}
              >
                Close
              </button>
            </div>
            
            <div className="vps-details">
              <div className="detail-section">
                <h4>Basic Information</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="detail-label">Status:</span>
                    <span className={`detail-value ${getStatusColor(selectedVPS.status)}`}>
                      {getStatusIcon(selectedVPS.status)} {selectedVPS.status}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">VM ID:</span>
                    <span className="detail-value">{selectedVPS.vmId}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">IP Address:</span>
                    <span className="detail-value">{selectedVPS.ipAddress || 'Pending'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Operating System:</span>
                    <span className="detail-value">{selectedVPS.os || 'Ubuntu 20.04'}</span>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h4>Specifications</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="detail-label">CPU Cores:</span>
                    <span className="detail-value">{selectedVPS.plan?.cpu_cores || 0}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">RAM:</span>
                    <span className="detail-value">{selectedVPS.plan?.ram || 0} MB</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Storage:</span>
                    <span className="detail-value">{selectedVPS.plan?.storage || 0} GB</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Bandwidth:</span>
                    <span className="detail-value">{selectedVPS.plan?.bandwidth || 0} GB</span>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h4>Timeline</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="detail-label">Created:</span>
                    <span className="detail-value">
                      {format(selectedVPS.createdAt?.toDate() || new Date(), 'MMM dd, yyyy HH:mm')}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Last Updated:</span>
                    <span className="detail-value">
                      {format(selectedVPS.updatedAt?.toDate() || new Date(), 'MMM dd, yyyy HH:mm')}
                    </span>
                  </div>
                  {selectedVPS.lastBackup && (
                    <div className="detail-item">
                      <span className="detail-label">Last Backup:</span>
                      <span className="detail-value">
                        {format(selectedVPS.lastBackup.toDate(), 'MMM dd, yyyy HH:mm')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VPSManagement;
