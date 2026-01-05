/**
 * Auth Context - Manages authentication state
 * FIXED: Properly refreshes user data after profile update
 */
import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, signInWithGoogle, firebaseSignOut } from '../auth/firebase';
import { authApi, profileApi } from '../api/client';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileCompleted, setProfileCompleted] = useState(false);
  const navigate = useNavigate();

  // Fetch fresh profile data from server
  const fetchProfile = async () => {
    try {
      const response = await profileApi.get();
      console.log('📥 Profile fetched:', response);
      
      if (response.success && response.data) {
        const userData = response.data;
        setUser(prev => ({ ...prev, ...userData }));
        
        // Check if profile is completed (has required fields)
        const isComplete = !!(
          userData.full_name &&
          userData.phone_number &&
          userData.blood_type &&
          userData.date_of_birth &&
          userData.gender
        );
        setProfileCompleted(isComplete);
        
        // Update localStorage
        localStorage.setItem('user', JSON.stringify({ ...userData, profile_completed: isComplete }));
        
        return userData;
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    }
    return null;
  };

  // Check for existing session on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('app_token');
      const savedUser = localStorage.getItem('user');
      
      if (token && savedUser) {
        try {
          const userData = JSON.parse(savedUser);
          setUser(userData);
          setProfileCompleted(userData.profile_completed || false);
          
          // Fetch fresh profile data from server
          await fetchProfile();
        } catch (error) {
          console.error('Session validation error:', error);
          localStorage.removeItem('app_token');
          localStorage.removeItem('user');
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  // Login with Google
  const loginWithGoogle = async () => {
    try {
      setLoading(true);
      const { token: firebaseToken } = await signInWithGoogle();
      
      // Send Firebase token to backend
      const response = await authApi.login(firebaseToken);
      console.log('📥 Login response:', response);
      
      if (response.success) {
        const { token, user: userData, profile_completed } = response;
        
        // Save to localStorage
        localStorage.setItem('app_token', token);
        localStorage.setItem('user', JSON.stringify({ ...userData, profile_completed }));
        
        setUser({ ...userData, profile_completed });
        setProfileCompleted(profile_completed);
        
        toast.success('Login successful!');
        
        return { 
          profileCompleted: profile_completed, 
          role: userData.role 
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error(error.response?.data?.message || 'Login failed');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Login with Phone
  const loginWithPhone = async (firebaseToken) => {
    try {
      setLoading(true);
      
      const response = await authApi.login(firebaseToken);
      console.log('📥 Phone login response:', response);
      
      if (response.success) {
        const { token, user: userData, profile_completed } = response;
        
        localStorage.setItem('app_token', token);
        localStorage.setItem('user', JSON.stringify({ ...userData, profile_completed }));
        
        setUser({ ...userData, profile_completed });
        setProfileCompleted(profile_completed);
        
        toast.success('Login successful!');
        
        return { 
          profileCompleted: profile_completed, 
          role: userData.role 
        };
      }
    } catch (error) {
      console.error('Phone login error:', error);
      toast.error(error.response?.data?.message || 'Login failed');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    try {
      await firebaseSignOut();
    } catch (error) {
      console.error('Firebase signout error:', error);
    }
    
    localStorage.removeItem('app_token');
    localStorage.removeItem('user');
    setUser(null);
    setProfileCompleted(false);
    toast.success('Logged out successfully');
    navigate('/');
  };

  // Update profile - FIXED to properly refresh data
  const updateProfile = async (profileData) => {
    try {
      console.log('📤 Updating profile:', profileData);
      const response = await profileApi.update(profileData);
      console.log('📥 Profile update response:', response);
      
      if (response.success) {
        // Fetch fresh profile data to ensure we have the latest
        const freshData = await fetchProfile();
        
        if (freshData) {
          toast.success('Profile updated successfully!');
          return freshData;
        } else {
          // Fallback: use response data
          const updatedUser = { ...user, ...response.data, profile_completed: true };
          setUser(updatedUser);
          setProfileCompleted(true);
          localStorage.setItem('user', JSON.stringify(updatedUser));
          toast.success('Profile updated successfully!');
          return response.data;
        }
      }
    } catch (error) {
      console.error('Profile update error:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
      throw error;
    }
  };

  // Check if user is authenticated
  const isAuthenticated = () => {
    return !!user && !!localStorage.getItem('app_token');
  };

  // Check if user is admin
  const isAdmin = () => {
    return user?.role === 'admin';
  };

  // Refresh profile data manually
  const refreshProfile = async () => {
    return await fetchProfile();
  };

  const value = {
    user,
    loading,
    profileCompleted,
    loginWithGoogle,
    loginWithPhone,
    logout,
    updateProfile,
    refreshProfile,  // Added this
    isAuthenticated,
    isAdmin,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;