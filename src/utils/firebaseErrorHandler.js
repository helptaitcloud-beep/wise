// Firebase Error Handler Utility
export const handleFirebaseError = (error) => {
  console.error('Firebase Error:', error);
  
  // Common Firebase error codes and their user-friendly messages
  const errorMessages = {
    'auth/email-already-in-use': 'This email address is already registered. Please try logging in instead.',
    'auth/weak-password': 'Password should be at least 6 characters long.',
    'auth/user-not-found': 'No account found with this email address.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
    'auth/network-request-failed': 'Network error. Please check your internet connection.',
    'auth/user-disabled': 'This account has been disabled. Please contact support.',
    'auth/requires-recent-login': 'Please log in again to complete this action.',
    'permission-denied': 'You do not have permission to perform this action.',
    'unavailable': 'Service temporarily unavailable. Please try again later.',
    'deadline-exceeded': 'Request timed out. Please try again.',
    'resource-exhausted': 'Service quota exceeded. Please try again later.',
    'unauthenticated': 'Please log in to continue.',
    'failed-precondition': 'Request failed due to invalid conditions.',
    'aborted': 'Request was cancelled. Please try again.',
    'out-of-range': 'Request parameters are out of range.',
    'unimplemented': 'This feature is not yet implemented.',
    'internal': 'Internal server error. Please try again later.',
    'data-loss': 'Data corruption detected. Please contact support.',
    'unknown': 'An unknown error occurred. Please try again.'
  };

  // Get error code
  const errorCode = error?.code || error?.message || 'unknown';
  
  // Return user-friendly message
  return errorMessages[errorCode] || errorMessages['unknown'];
};

// Firebase connection retry utility
export const retryFirebaseOperation = async (operation, maxRetries = 3, delay = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      console.warn(`Firebase operation attempt ${i + 1} failed:`, error);
      
      if (i === maxRetries - 1) {
        throw error;
      }
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
    }
  }
};

// Check if error is network-related
export const isNetworkError = (error) => {
  const networkErrorCodes = [
    'auth/network-request-failed',
    'unavailable',
    'deadline-exceeded',
    'internal'
  ];
  
  return networkErrorCodes.includes(error?.code);
};

// Check if error is permission-related
export const isPermissionError = (error) => {
  const permissionErrorCodes = [
    'permission-denied',
    'unauthenticated',
    'auth/requires-recent-login'
  ];
  
  return permissionErrorCodes.includes(error?.code);
};

// Firebase connection status checker
export const checkFirebaseConnection = async () => {
  try {
    const { getDocs, collection } = await import('firebase/firestore');
    const { db } = await import('../config/firebase');
    
    // Try to read from a test collection
    await getDocs(collection(db, 'test'));
    return { connected: true, error: null };
  } catch (error) {
    return { connected: false, error };
  }
};
