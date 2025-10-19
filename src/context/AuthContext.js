import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider,
  signOut,
  sendEmailVerification,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { USER_ROLES, PERMISSIONS, SECURITY_CONFIG } from '../config/constants';
import { handleFirebaseError, retryFirebaseOperation, isNetworkError } from '../utils/firebaseErrorHandler';
import CryptoJS from 'crypto-js';

const AuthContext = createContext(null);

// Enhanced storage with encryption
const storage = {
  get: () => {
    try {
      const rawLocal = localStorage.getItem('authUser');
      if (rawLocal) {
        const decrypted = CryptoJS.AES.decrypt(rawLocal, process.env.REACT_APP_ENCRYPTION_KEY || 'default-key').toString(CryptoJS.enc.Utf8);
        return JSON.parse(decrypted);
      }
      const rawSession = sessionStorage.getItem('authUser');
      if (rawSession) {
        const decrypted = CryptoJS.AES.decrypt(rawSession, process.env.REACT_APP_ENCRYPTION_KEY || 'default-key').toString(CryptoJS.enc.Utf8);
        return JSON.parse(decrypted);
      }
      return null;
    } catch {
      return null;
    }
  },
  set: (user) => {
    try {
      const encrypted = CryptoJS.AES.encrypt(JSON.stringify(user), process.env.REACT_APP_ENCRYPTION_KEY || 'default-key').toString();
      if (user?.remember) {
        localStorage.setItem('authUser', encrypted);
        sessionStorage.removeItem('authUser');
      } else {
        sessionStorage.setItem('authUser', encrypted);
        localStorage.removeItem('authUser');
      }
    } catch (error) {
      console.error('Storage error:', error);
    }
  },
  clear: () => {
    try {
      localStorage.removeItem('authUser');
      sessionStorage.removeItem('authUser');
    } catch {}
  },
};

// Rate limiting helper
const rateLimiter = {
  attempts: new Map(),
  isBlocked: (key, limit, window) => {
    const now = Date.now();
    const userAttempts = rateLimiter.attempts.get(key) || [];
    const recentAttempts = userAttempts.filter(time => now - time < window);
    
    if (recentAttempts.length >= limit) {
      return true;
    }
    
    recentAttempts.push(now);
    rateLimiter.attempts.set(key, recentAttempts);
    return false;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => storage.get());
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);

  // Listen to Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Get user profile from Firestore
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const profileData = userDoc.data();
            const userData = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
              photoURL: firebaseUser.photoURL,
              emailVerified: firebaseUser.emailVerified,
              role: profileData.role || USER_ROLES.USER,
              permissions: profileData.permissions || PERMISSIONS[profileData.role] || PERMISSIONS.USER,
              verified: firebaseUser.emailVerified,
              provider: profileData.provider || 'password',
              createdAt: profileData.createdAt,
              lastLogin: profileData.lastLogin,
              twoFactorEnabled: profileData.twoFactorEnabled || false,
              ipWhitelist: profileData.ipWhitelist || [],
              remember: false
            };
            setUser(userData);
            setUserProfile(profileData);
          } else {
            // Create new user profile
            const newUserData = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
              photoURL: firebaseUser.photoURL,
              emailVerified: firebaseUser.emailVerified,
              role: USER_ROLES.USER,
              permissions: PERMISSIONS.USER,
              verified: firebaseUser.emailVerified,
              provider: 'password',
              createdAt: serverTimestamp(),
              lastLogin: serverTimestamp(),
              twoFactorEnabled: false,
              ipWhitelist: [],
              remember: false
            };
            await setDoc(doc(db, 'users', firebaseUser.uid), {
              ...newUserData,
              createdAt: serverTimestamp(),
              lastLogin: serverTimestamp()
            });
            setUser(newUserData);
            setUserProfile(newUserData);
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
          setUser(null);
          setUserProfile(null);
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) storage.set(user);
    else storage.clear();
  }, [user]);

  const login = async (email, password, remember = false) => {
    try {
      // Check rate limiting
      if (rateLimiter.isBlocked(`login:${email}`, SECURITY_CONFIG.MAX_LOGIN_ATTEMPTS, SECURITY_CONFIG.LOCKOUT_DURATION)) {
        return { ok: false, error: 'Too many login attempts. Please try again later.' };
      }

      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      // Update last login
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        lastLogin: serverTimestamp()
      });

      return { ok: true };
    } catch (error) {
      console.error('Login error:', error);
      return { ok: false, error: error.message };
    }
  };

  const googleLogin = async (remember = false) => {
    try {
      const provider = new GoogleAuthProvider();
      provider.addScope('email');
      provider.addScope('profile');
      
      const result = await signInWithPopup(auth, provider);
      const firebaseUser = result.user;
      
      // Check if user exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (!userDoc.exists()) {
        // Create new user profile for Google user
        await setDoc(doc(db, 'users', firebaseUser.uid), {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL,
          emailVerified: firebaseUser.emailVerified,
          role: USER_ROLES.USER,
          permissions: PERMISSIONS.USER,
          provider: 'google',
          createdAt: serverTimestamp(),
          lastLogin: serverTimestamp(),
          twoFactorEnabled: false,
          ipWhitelist: []
        });
      } else {
        // Update last login
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          lastLogin: serverTimestamp()
        });
      }

      return { ok: true };
    } catch (error) {
      console.error('Google login error:', error);
      return { ok: false, error: error.message };
    }
  };

  const register = async (email, password, displayName, remember = false) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      // Update display name
      await updateProfile(firebaseUser, { displayName });
      
      // Create user profile in Firestore
      await setDoc(doc(db, 'users', firebaseUser.uid), {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName,
        photoURL: firebaseUser.photoURL,
        emailVerified: firebaseUser.emailVerified,
        role: USER_ROLES.USER,
        permissions: PERMISSIONS.USER,
        provider: 'password',
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp(),
        twoFactorEnabled: false,
        ipWhitelist: []
      });

      // Send verification email
      await sendEmailVerification(firebaseUser);

      return { ok: true };
    } catch (error) {
      console.error('Registration error:', error);
      return { ok: false, error: error.message };
    }
  };

  const sendVerificationEmail = async () => {
    try {
      if (auth.currentUser) {
        await sendEmailVerification(auth.currentUser);
        return { ok: true };
      }
      return { ok: false, error: 'No user logged in' };
    } catch (error) {
      console.error('Verification email error:', error);
      return { ok: false, error: error.message };
    }
  };

  const sendPasswordReset = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
      return { ok: true };
    } catch (error) {
      console.error('Password reset error:', error);
      return { ok: false, error: error.message };
    }
  };

  const verifyEmail = () => {
    if (user) {
      setUser(prev => prev ? { ...prev, verified: true } : prev);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setUserProfile(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const hasPermission = (permission) => {
    if (!user) return false;
    if (user.role === USER_ROLES.SUPERADMIN) return true;
    return user.permissions?.includes(permission) || user.permissions?.includes('all_permissions');
  };

  const hasRole = (role) => {
    return user?.role === role;
  };

  const isAdmin = () => {
    return user?.role === USER_ROLES.SUPERADMIN || user?.role === USER_ROLES.AGENT;
  };

  const value = useMemo(
    () => ({
      user,
      userProfile,
      loading,
      isAuthenticated: !!user,
      isAdmin: isAdmin(),
      isSuperAdmin: user?.role === USER_ROLES.SUPERADMIN,
      isAgent: user?.role === USER_ROLES.AGENT,
      hasRole,
      hasPermission,
      isVerified: !!user?.verified,
      login,
      logout,
      register,
      googleLogin,
      sendVerificationEmail,
      sendPasswordReset,
      verifyEmail,
    }),
    [user, userProfile, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};