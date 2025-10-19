import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, query, orderBy, onSnapshot, updateDoc, doc, addDoc, deleteDoc, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { format } from 'date-fns';
import { 
  FaUsers, 
  FaDollarSign, 
  FaServer, 
  FaTicketAlt, 
  FaChartLine, 
  FaShieldAlt,
  FaEye,
  FaEdit,
  FaTrash,
  FaPlus,
  FaSearch,
  FaFilter,
  FaDownload,
  FaUpload,
  FaPlay,
  FaPause,
  FaStop,
  FaCog,
  FaUserPlus,
  FaBan,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaExclamationTriangle
} from 'react-icons/fa';
import { USER_ROLES, TICKET_STATUS, VPS_STATUS } from '../config/constants';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user, isSuperAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [vpsInstances, setVpsInstances] = useState([]);
  const [revenue, setRevenue] = useState({
    today: 0,
    thisMonth: 0,
    thisYear: 0
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newUser, setNewUser] = useState({
    email: '',
    displayName: '',
    role: USER_ROLES.USER,
    password: ''
  });

  useEffect(() => {
    if (!user) return;

    // Listen to users
    const usersQuery = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubscribeUsers = onSnapshot(usersQuery, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(usersData);
    });

    // Listen to tickets
    const ticketsQuery = query(collection(db, 'tickets'), orderBy('createdAt', 'desc'));
    const unsubscribeTickets = onSnapshot(ticketsQuery, (snapshot) => {
      const ticketsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTickets(ticketsData);
    });

    // Listen to VPS instances
    const vpsQuery = query(collection(db, 'vps_instances'), orderBy('createdAt', 'desc'));
    const unsubscribeVps = onSnapshot(vpsQuery, (snapshot) => {
      const vpsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setVpsInstances(vpsData);
    });

    // Calculate revenue (mock data for now)
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfYear = new Date(today.getFullYear(), 0, 1);

    // Mock revenue calculation - replace with actual payment data
    setRevenue({
      today: Math.floor(Math.random() * 1000) + 500,
      thisMonth: Math.floor(Math.random() * 30000) + 15000,
      thisYear: Math.floor(Math.random() * 300000) + 150000
    });

    setLoading(false);

    return () => {
      unsubscribeUsers();
      unsubscribeTickets();
      unsubscribeVps();
    };
  }, [user]);

  const handleUserRoleChange = async (userId, newRole) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        role: newRole,
        permissions: newRole === USER_ROLES.SUPERADMIN ? ['all_permissions'] : 
                    newRole === USER_ROLES.AGENT ? ['view_all_users', 'manage_tickets'] : 
                    ['view_own_profile', 'edit_own_profile']
      });
    } catch (error) {
      console.error('Error updating user role:', error);
    }
  };

  const handleUserStatusChange = async (userId, newStatus) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        status: newStatus,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error updating user status:', error);
    }
  };

  const handleVpsStatusChange = async (vpsId, newStatus) => {
    try {
      await updateDoc(doc(db, 'vps_instances', vpsId), {
        status: newStatus,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error updating VPS status:', error);
    }
  };

  const handleCreateUser = async () => {
    if (!newUser.email || !newUser.displayName) return;

    try {
      // In a real app, you would create the user with Firebase Auth
      // For now, we'll just create a user document
      await addDoc(collection(db, 'users'), {
        email: newUser.email,
        displayName: newUser.displayName,
        role: newUser.role,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
        permissions: newUser.role === USER_ROLES.SUPERADMIN ? ['all_permissions'] : 
                    newUser.role === USER_ROLES.AGENT ? ['view_all_users', 'manage_tickets'] : 
                    ['view_own_profile', 'edit_own_profile']
      });

      setNewUser({
        email: '',
        displayName: '',
        role: USER_ROLES.USER,
        password: ''
      });
      setShowUserModal(false);
    } catch (error) {
      console.error('Error creating user:', error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <FaCheckCircle className="text-green-500" />;
      case 'suspended': return <FaBan className="text-red-500" />;
      case 'pending': return <FaClock className="text-yellow-500" />;
      default: return <FaClock className="text-gray-500" />;
    }
  };

  const getTicketStatusIcon = (status) => {
    switch (status) {
      case TICKET_STATUS.OPEN: return <FaClock className="text-blue-500" />;
      case TICKET_STATUS.IN_PROGRESS: return <FaExclamationTriangle className="text-yellow-500" />;
      case TICKET_STATUS.RESOLVED: return <FaCheckCircle className="text-green-500" />;
      case TICKET_STATUS.CLOSED: return <FaTimesCircle className="text-gray-500" />;
      default: return <FaClock className="text-gray-500" />;
    }
  };

  const getVpsStatusIcon = (status) => {
    switch (status) {
      case VPS_STATUS.ACTIVE: return <FaPlay className="text-green-500" />;
      case VPS_STATUS.SUSPENDED: return <FaPause className="text-yellow-500" />;
      case VPS_STATUS.TERMINATED: return <FaStop className="text-red-500" />;
      case VPS_STATUS.PENDING: return <FaClock className="text-blue-500" />;
      default: return <FaClock className="text-gray-500" />;
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.displayName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.userEmail?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="loading-spinner"></div>
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1><FaShieldAlt className="icon" /> Admin Dashboard</h1>
        <p>Manage users, revenue, and system operations</p>
      </div>

      {/* Navigation Tabs */}
      <div className="admin-tabs">
        <button 
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <FaChartLine /> Overview
        </button>
        <button 
          className={`tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <FaUsers /> Users
        </button>
        <button 
          className={`tab ${activeTab === 'tickets' ? 'active' : ''}`}
          onClick={() => setActiveTab('tickets')}
        >
          <FaTicketAlt /> Tickets
        </button>
        <button 
          className={`tab ${activeTab === 'vps' ? 'active' : ''}`}
          onClick={() => setActiveTab('vps')}
        >
          <FaServer /> VPS Instances
        </button>
        {isSuperAdmin && (
          <button 
            className={`tab ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <FaCog /> Settings
          </button>
        )}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="overview-section">
          {/* Revenue Cards */}
          <div className="revenue-cards">
            <div className="revenue-card">
              <div className="card-icon">
                <FaDollarSign />
              </div>
              <div className="card-content">
                <h3>Today's Revenue</h3>
                <p className="revenue-amount">${revenue.today.toLocaleString()}</p>
              </div>
            </div>
            <div className="revenue-card">
              <div className="card-icon">
                <FaChartLine />
              </div>
              <div className="card-content">
                <h3>This Month</h3>
                <p className="revenue-amount">${revenue.thisMonth.toLocaleString()}</p>
              </div>
            </div>
            <div className="revenue-card">
              <div className="card-icon">
                <FaDollarSign />
              </div>
              <div className="card-content">
                <h3>This Year</h3>
                <p className="revenue-amount">${revenue.thisYear.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <FaUsers />
              </div>
              <div className="stat-content">
                <h3>Total Users</h3>
                <p className="stat-number">{users.length}</p>
                <p className="stat-label">Active: {users.filter(u => u.status === 'active').length}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <FaTicketAlt />
              </div>
              <div className="stat-content">
                <h3>Open Tickets</h3>
                <p className="stat-number">{tickets.filter(t => t.status === TICKET_STATUS.OPEN).length}</p>
                <p className="stat-label">Total: {tickets.length}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <FaServer />
              </div>
              <div className="stat-content">
                <h3>VPS Instances</h3>
                <p className="stat-number">{vpsInstances.length}</p>
                <p className="stat-label">Active: {vpsInstances.filter(v => v.status === VPS_STATUS.ACTIVE).length}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <FaShieldAlt />
              </div>
              <div className="stat-content">
                <h3>System Status</h3>
                <p className="stat-number">Healthy</p>
                <p className="stat-label">All systems operational</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="users-section">
          <div className="section-header">
            <h2>User Management</h2>
            <div className="section-actions">
              <div className="search-filter">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Search users..."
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
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="pending">Pending</option>
              </select>
              <button 
                className="btn btn-primary"
                onClick={() => setShowUserModal(true)}
              >
                <FaUserPlus /> Add User
              </button>
            </div>
          </div>

          <div className="users-table">
            <div className="table-header">
              <div className="col">User</div>
              <div className="col">Role</div>
              <div className="col">Status</div>
              <div className="col">Created</div>
              <div className="col">Actions</div>
            </div>
            {filteredUsers.map((userData) => (
              <div key={userData.id} className="table-row">
                <div className="col user-info">
                  <div className="user-avatar">
                    {userData.displayName?.charAt(0) || userData.email.charAt(0)}
                  </div>
                  <div className="user-details">
                    <div className="user-name">{userData.displayName || 'No name'}</div>
                    <div className="user-email">{userData.email}</div>
                  </div>
                </div>
                <div className="col">
                  <select
                    value={userData.role}
                    onChange={(e) => handleUserRoleChange(userData.id, e.target.value)}
                    className="role-select"
                  >
                    <option value={USER_ROLES.USER}>User</option>
                    <option value={USER_ROLES.AGENT}>Agent</option>
                    {isSuperAdmin && <option value={USER_ROLES.SUPERADMIN}>Super Admin</option>}
                  </select>
                </div>
                <div className="col">
                  <div className="status-indicator">
                    {getStatusIcon(userData.status)}
                    <span>{userData.status}</span>
                  </div>
                </div>
                <div className="col">
                  {format(userData.createdAt?.toDate() || new Date(), 'MMM dd, yyyy')}
                </div>
                <div className="col">
                  <div className="action-buttons">
                    <button 
                      className="btn btn-sm btn-secondary"
                      onClick={() => setSelectedUser(userData)}
                    >
                      <FaEye />
                    </button>
                    <button 
                      className="btn btn-sm btn-warning"
                      onClick={() => handleUserStatusChange(userData.id, userData.status === 'active' ? 'suspended' : 'active')}
                    >
                      {userData.status === 'active' ? <FaBan /> : <FaCheckCircle />}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tickets Tab */}
      {activeTab === 'tickets' && (
        <div className="tickets-section">
          <div className="section-header">
            <h2>Support Tickets</h2>
            <div className="section-actions">
              <div className="search-filter">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Search tickets..."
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
                <option value={TICKET_STATUS.OPEN}>Open</option>
                <option value={TICKET_STATUS.IN_PROGRESS}>In Progress</option>
                <option value={TICKET_STATUS.RESOLVED}>Resolved</option>
                <option value={TICKET_STATUS.CLOSED}>Closed</option>
              </select>
            </div>
          </div>

          <div className="tickets-list">
            {filteredTickets.map((ticket) => (
              <div key={ticket.id} className="ticket-card">
                <div className="ticket-header">
                  <div className="ticket-info">
                    <h3>{ticket.subject}</h3>
                    <p className="ticket-meta">
                      {ticket.userEmail} • {format(ticket.createdAt?.toDate() || new Date(), 'MMM dd, yyyy')}
                    </p>
                  </div>
                  <div className="ticket-status">
                    {getTicketStatusIcon(ticket.status)}
                    <span>{ticket.status}</span>
                  </div>
                </div>
                <div className="ticket-description">
                  <p>{ticket.description}</p>
                </div>
                <div className="ticket-footer">
                  <div className="ticket-stats">
                    <span>Priority: {ticket.priority}</span>
                    <span>Comments: {ticket.comments?.length || 0}</span>
                  </div>
                  <div className="ticket-actions">
                    <button className="btn btn-sm btn-primary">
                      <FaEye /> View
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VPS Tab */}
      {activeTab === 'vps' && (
        <div className="vps-section">
          <div className="section-header">
            <h2>VPS Instances</h2>
            <div className="section-actions">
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
            </div>
          </div>

          <div className="vps-grid">
            {vpsInstances.map((vps) => (
              <div key={vps.id} className="vps-card">
                <div className="vps-header">
                  <div className="vps-info">
                    <h3>{vps.name || `VPS-${vps.id.slice(-6)}`}</h3>
                    <p className="vps-user">{vps.userEmail}</p>
                  </div>
                  <div className="vps-status">
                    {getVpsStatusIcon(vps.status)}
                    <span>{vps.status}</span>
                  </div>
                </div>
                <div className="vps-specs">
                  <div className="spec-item">
                    <span className="spec-label">CPU:</span>
                    <span className="spec-value">{vps.cpuCores} cores</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">RAM:</span>
                    <span className="spec-value">{vps.ram} MB</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Storage:</span>
                    <span className="spec-value">{vps.storage} GB</span>
                  </div>
                </div>
                <div className="vps-actions">
                  <button 
                    className="btn btn-sm btn-primary"
                    onClick={() => handleVpsStatusChange(vps.id, VPS_STATUS.ACTIVE)}
                  >
                    <FaPlay /> Start
                  </button>
                  <button 
                    className="btn btn-sm btn-warning"
                    onClick={() => handleVpsStatusChange(vps.id, VPS_STATUS.SUSPENDED)}
                  >
                    <FaPause /> Suspend
                  </button>
                  <button 
                    className="btn btn-sm btn-danger"
                    onClick={() => handleVpsStatusChange(vps.id, VPS_STATUS.TERMINATED)}
                  >
                    <FaStop /> Terminate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && isSuperAdmin && (
        <div className="settings-section">
          <h2>System Settings</h2>
          <div className="settings-grid">
            <div className="setting-card">
              <h3>Security Settings</h3>
              <div className="setting-item">
                <label>2FA Required for Admins</label>
                <input type="checkbox" defaultChecked />
              </div>
              <div className="setting-item">
                <label>IP Whitelisting</label>
                <input type="checkbox" />
              </div>
            </div>
            <div className="setting-card">
              <h3>Email Settings</h3>
              <div className="setting-item">
                <label>SMTP Host</label>
                <input type="text" placeholder="smtp.gmail.com" />
              </div>
              <div className="setting-item">
                <label>SMTP Port</label>
                <input type="number" placeholder="587" />
              </div>
            </div>
            <div className="setting-card">
              <h3>Proxmox Settings</h3>
              <div className="setting-item">
                <label>API URL</label>
                <input type="text" placeholder="https://your-proxmox-server:8006" />
              </div>
              <div className="setting-item">
                <label>Username</label>
                <input type="text" placeholder="root@pam" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {showUserModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Create New User</h3>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                placeholder="user@example.com"
              />
            </div>
            <div className="form-group">
              <label>Display Name</label>
              <input
                type="text"
                value={newUser.displayName}
                onChange={(e) => setNewUser(prev => ({ ...prev, displayName: e.target.value }))}
                placeholder="John Doe"
              />
            </div>
            <div className="form-group">
              <label>Role</label>
              <select
                value={newUser.role}
                onChange={(e) => setNewUser(prev => ({ ...prev, role: e.target.value }))}
              >
                <option value={USER_ROLES.USER}>User</option>
                <option value={USER_ROLES.AGENT}>Agent</option>
                {isSuperAdmin && <option value={USER_ROLES.SUPERADMIN}>Super Admin</option>}
              </select>
            </div>
            <div className="modal-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowUserModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleCreateUser}
                disabled={!newUser.email || !newUser.displayName}
              >
                Create User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;