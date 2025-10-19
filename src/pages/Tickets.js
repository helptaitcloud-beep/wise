import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, orderBy, onSnapshot, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db, storage } from '../config/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { format } from 'date-fns';
import { 
  FaTicketAlt, 
  FaPlus, 
  FaSearch, 
  FaFilter, 
  FaPaperclip, 
  FaComment, 
  FaClock, 
  FaCheckCircle, 
  FaTimesCircle,
  FaExclamationTriangle,
  FaEye,
  FaEdit,
  FaTrash,
  FaUser,
  FaTag
} from 'react-icons/fa';
import { TICKET_STATUS, TICKET_PRIORITY, USER_ROLES } from '../config/constants';
import './Tickets.css';

const Tickets = () => {
  const { user, isAdmin, isAgent } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [newTicket, setNewTicket] = useState({
    subject: '',
    description: '',
    priority: TICKET_PRIORITY.MEDIUM,
    category: 'general'
  });
  const [newComment, setNewComment] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user) return;

    let ticketsQuery;
    
    if (isAdmin || isAgent) {
      // Admins and agents can see all tickets
      ticketsQuery = query(
        collection(db, 'tickets'),
        orderBy('createdAt', 'desc')
      );
    } else {
      // Regular users can only see their own tickets
      ticketsQuery = query(
        collection(db, 'tickets'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
    }

    const unsubscribe = onSnapshot(ticketsQuery, (snapshot) => {
      const ticketsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTickets(ticketsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, isAdmin, isAgent]);

  const handleCreateTicket = async () => {
    if (!newTicket.subject || !newTicket.description) return;

    try {
      const ticketData = {
        userId: user.uid,
        userEmail: user.email,
        userName: user.displayName || user.email,
        subject: newTicket.subject,
        description: newTicket.description,
        priority: newTicket.priority,
        category: newTicket.category,
        status: TICKET_STATUS.OPEN,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        comments: [],
        attachments: []
      };

      await addDoc(collection(db, 'tickets'), ticketData);
      
      setNewTicket({
        subject: '',
        description: '',
        priority: TICKET_PRIORITY.MEDIUM,
        category: 'general'
      });
      setShowCreateModal(false);
    } catch (error) {
      console.error('Error creating ticket:', error);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !selectedTicket) return;

    try {
      const comment = {
        id: Date.now().toString(),
        userId: user.uid,
        userName: user.displayName || user.email,
        content: newComment,
        isInternal: isAdmin || isAgent,
        createdAt: serverTimestamp()
      };

      await updateDoc(doc(db, 'tickets', selectedTicket.id), {
        comments: [...(selectedTicket.comments || []), comment],
        updatedAt: serverTimestamp()
      });

      setNewComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleStatusChange = async (ticketId, newStatus) => {
    try {
      await updateDoc(doc(db, 'tickets', ticketId), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating ticket status:', error);
    }
  };

  const handleFileUpload = async (files) => {
    if (!files || files.length === 0) return;

    setUploading(true);
    const uploadedFiles = [];

    try {
      for (const file of files) {
        const fileRef = ref(storage, `tickets/${user.uid}/${Date.now()}_${file.name}`);
        const snapshot = await uploadBytes(fileRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        
        uploadedFiles.push({
          name: file.name,
          size: file.size,
          type: file.type,
          url: downloadURL
        });
      }

      setAttachments(prev => [...prev, ...uploadedFiles]);
    } catch (error) {
      console.error('Error uploading files:', error);
    } finally {
      setUploading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case TICKET_STATUS.OPEN: return <FaClock className="text-blue-500" />;
      case TICKET_STATUS.IN_PROGRESS: return <FaExclamationTriangle className="text-yellow-500" />;
      case TICKET_STATUS.RESOLVED: return <FaCheckCircle className="text-green-500" />;
      case TICKET_STATUS.CLOSED: return <FaTimesCircle className="text-gray-500" />;
      default: return <FaClock className="text-gray-500" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case TICKET_PRIORITY.LOW: return 'priority-low';
      case TICKET_PRIORITY.MEDIUM: return 'priority-medium';
      case TICKET_PRIORITY.HIGH: return 'priority-high';
      case TICKET_PRIORITY.URGENT: return 'priority-urgent';
      default: return 'priority-medium';
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || ticket.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  if (loading) {
    return (
      <div className="tickets-container">
        <div className="loading-spinner"></div>
        <p>Loading tickets...</p>
      </div>
    );
  }

  return (
    <div className="tickets-container">
      <div className="tickets-header">
        <h1><FaTicketAlt className="icon" /> Support Tickets</h1>
        <button 
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          <FaPlus /> Create Ticket
        </button>
      </div>

      {/* Filters */}
      <div className="tickets-filters">
        <div className="filter-group">
          <FaSearch className="filter-icon" />
          <input
            type="text"
            placeholder="Search tickets..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="filter-input"
          />
        </div>
        
        <div className="filter-group">
          <FaFilter className="filter-icon" />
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

        <div className="filter-group">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Priority</option>
            <option value={TICKET_PRIORITY.LOW}>Low</option>
            <option value={TICKET_PRIORITY.MEDIUM}>Medium</option>
            <option value={TICKET_PRIORITY.HIGH}>High</option>
            <option value={TICKET_PRIORITY.URGENT}>Urgent</option>
          </select>
        </div>
      </div>

      {/* Tickets List */}
      <div className="tickets-list">
        {filteredTickets.length === 0 ? (
          <div className="empty-state">
            <FaTicketAlt className="empty-icon" />
            <p>No tickets found</p>
          </div>
        ) : (
          filteredTickets.map((ticket) => (
            <div key={ticket.id} className="ticket-card">
              <div className="ticket-header">
                <div className="ticket-info">
                  <h3>{ticket.subject}</h3>
                  <p className="ticket-meta">
                    #{ticket.id.slice(-8)} • {ticket.userName} • {format(ticket.createdAt?.toDate() || new Date(), 'MMM dd, yyyy')}
                  </p>
                </div>
                <div className="ticket-actions">
                  <span className={`priority-badge ${getPriorityColor(ticket.priority)}`}>
                    {ticket.priority}
                  </span>
                  <div className="status-indicator">
                    {getStatusIcon(ticket.status)}
                    <span>{ticket.status}</span>
                  </div>
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={() => {
                      setSelectedTicket(ticket);
                      setShowTicketModal(true);
                    }}
                  >
                    <FaEye /> View
                  </button>
                </div>
              </div>
              <div className="ticket-description">
                <p>{ticket.description}</p>
              </div>
              <div className="ticket-footer">
                <div className="ticket-stats">
                  <span><FaComment /> {ticket.comments?.length || 0} comments</span>
                  {ticket.attachments?.length > 0 && (
                    <span><FaPaperclip /> {ticket.attachments.length} files</span>
                  )}
                </div>
                {(isAdmin || isAgent) && (
                  <div className="admin-actions">
                    <select
                      value={ticket.status}
                      onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                      className="status-select"
                    >
                      <option value={TICKET_STATUS.OPEN}>Open</option>
                      <option value={TICKET_STATUS.IN_PROGRESS}>In Progress</option>
                      <option value={TICKET_STATUS.RESOLVED}>Resolved</option>
                      <option value={TICKET_STATUS.CLOSED}>Closed</option>
                    </select>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Create New Ticket</h3>
            <div className="form-group">
              <label>Subject</label>
              <input
                type="text"
                value={newTicket.subject}
                onChange={(e) => setNewTicket(prev => ({ ...prev, subject: e.target.value }))}
                placeholder="Brief description of your issue"
              />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select
                value={newTicket.category}
                onChange={(e) => setNewTicket(prev => ({ ...prev, category: e.target.value }))}
              >
                <option value="general">General</option>
                <option value="technical">Technical</option>
                <option value="billing">Billing</option>
                <option value="vps">VPS Support</option>
                <option value="security">Security</option>
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select
                value={newTicket.priority}
                onChange={(e) => setNewTicket(prev => ({ ...prev, priority: e.target.value }))}
              >
                <option value={TICKET_PRIORITY.LOW}>Low</option>
                <option value={TICKET_PRIORITY.MEDIUM}>Medium</option>
                <option value={TICKET_PRIORITY.HIGH}>High</option>
                <option value={TICKET_PRIORITY.URGENT}>Urgent</option>
              </select>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={newTicket.description}
                onChange={(e) => setNewTicket(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Please provide detailed information about your issue..."
                rows="5"
              />
            </div>
            <div className="form-group">
              <label>Attachments</label>
              <input
                type="file"
                multiple
                onChange={(e) => handleFileUpload(e.target.files)}
                className="file-input"
              />
              {uploading && <p>Uploading files...</p>}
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
                onClick={handleCreateTicket}
                disabled={!newTicket.subject || !newTicket.description}
              >
                Create Ticket
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ticket Detail Modal */}
      {showTicketModal && selectedTicket && (
        <div className="modal-overlay">
          <div className="modal-content ticket-modal">
            <div className="ticket-modal-header">
              <h3>{selectedTicket.subject}</h3>
              <button 
                className="btn btn-sm btn-secondary"
                onClick={() => setShowTicketModal(false)}
              >
                Close
              </button>
            </div>
            
            <div className="ticket-details">
              <div className="ticket-meta">
                <span className="ticket-id">#{selectedTicket.id.slice(-8)}</span>
                <span className={`priority-badge ${getPriorityColor(selectedTicket.priority)}`}>
                  {selectedTicket.priority}
                </span>
                <span className="status-badge">{selectedTicket.status}</span>
              </div>
              
              <div className="ticket-description">
                <h4>Description</h4>
                <p>{selectedTicket.description}</p>
              </div>

              {selectedTicket.attachments?.length > 0 && (
                <div className="ticket-attachments">
                  <h4>Attachments</h4>
                  <div className="attachments-list">
                    {selectedTicket.attachments.map((file, index) => (
                      <a key={index} href={file.url} target="_blank" rel="noopener noreferrer" className="attachment-link">
                        <FaPaperclip /> {file.name}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="ticket-comments">
                <h4>Comments</h4>
                <div className="comments-list">
                  {selectedTicket.comments?.map((comment) => (
                    <div key={comment.id} className={`comment ${comment.isInternal ? 'internal' : 'external'}`}>
                      <div className="comment-header">
                        <span className="comment-author">{comment.userName}</span>
                        <span className="comment-time">
                          {format(comment.createdAt?.toDate() || new Date(), 'MMM dd, yyyy HH:mm')}
                        </span>
                        {comment.isInternal && <span className="internal-badge">Internal</span>}
                      </div>
                      <div className="comment-content">{comment.content}</div>
                    </div>
                  ))}
                </div>
                
                <div className="add-comment">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    rows="3"
                  />
                  <button 
                    className="btn btn-primary"
                    onClick={handleAddComment}
                    disabled={!newComment.trim()}
                  >
                    Add Comment
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tickets;
