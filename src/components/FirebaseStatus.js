import React, { useState, useEffect } from 'react';
import { checkFirebaseConnection } from '../utils/firebaseErrorHandler';
import { FaWifi, FaSpinner } from 'react-icons/fa';
import { MdWifiOff } from 'react-icons/md';

const FirebaseStatus = () => {
  const [connectionStatus, setConnectionStatus] = useState('checking');
  const [lastChecked, setLastChecked] = useState(null);

  const checkConnection = async () => {
    setConnectionStatus('checking');
    const result = await checkFirebaseConnection();
    setConnectionStatus(result.connected ? 'connected' : 'disconnected');
    setLastChecked(new Date());
  };

  useEffect(() => {
    checkConnection();
    
    // Check connection every 30 seconds
    const interval = setInterval(checkConnection, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected':
        return <FaWifi className="text-green-500" />;
      case 'disconnected':
        return <MdWifiOff className="text-red-500" />;
      case 'checking':
        return <FaSpinner className="text-yellow-500 animate-spin" />;
      default:
        return <MdWifiOff className="text-gray-500" />;
    }
  };

  return (
    <div className="firebase-status">
      <span className="status-icon">{getStatusIcon()}</span>
      <span className="status-text">
        {connectionStatus === 'connected' && 'Firebase Connected'}
        {connectionStatus === 'disconnected' && 'Firebase Disconnected'}
        {connectionStatus === 'checking' && 'Checking Firebase...'}
      </span>
      {lastChecked && (
        <span className="status-time">
          Last checked: {lastChecked.toLocaleTimeString()}
        </span>
      )}
    </div>
  );
};

export default FirebaseStatus;
