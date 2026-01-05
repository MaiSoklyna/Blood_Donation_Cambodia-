/**
 * Profile Page - Complete/edit user profile
 * FIXED: Correct response structure (response.user not response.data)
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { profileApi } from '../../api/client';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, profileCompleted, updateProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [formData, setFormData] = useState({
    full_name: '',
    phone_number: '',
    blood_type: '',
    date_of_birth: '',
    gender: '',
    address: '',
  });

  // Load profile data on mount
  useEffect(() => {
    const loadProfile = async () => {
      setPageLoading(true);
      try {
        const response = await profileApi.get();
        console.log('📥 Profile loaded:', response);
        
        // FIXED: Backend returns { success: true, user: {...} }
        const profile = response.user || response.data || response;
        
        if (profile && profile.full_name) {
          setFormData({
            full_name: profile.full_name || '',
            phone_number: profile.phone_number || '',
            blood_type: profile.blood_type || '',
            date_of_birth: profile.date_of_birth?.split('T')[0] || '',
            gender: profile.gender?.toLowerCase() || '',
            address: profile.address || '',
          });
        }
      } catch (error) {
        console.error('Failed to load profile:', error);
        // Fallback to context user data
        if (user) {
          setFormData({
            full_name: user.full_name || '',
            phone_number: user.phone_number || '',
            blood_type: user.blood_type || '',
            date_of_birth: user.date_of_birth?.split('T')[0] || '',
            gender: user.gender?.toLowerCase() || '',
            address: user.address || '',
          });
        }
      } finally {
        setPageLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate age (18+)
    if (formData.date_of_birth) {
      const birthDate = new Date(formData.date_of_birth);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      if (age < 18) {
        toast.error('You must be at least 18 years old to donate blood');
        return;
      }
    }

    // Validate required fields
    if (!formData.full_name?.trim()) {
      toast.error('Please enter your full name');
      return;
    }
    if (!formData.phone_number?.trim()) {
      toast.error('Please enter your phone number');
      return;
    }
    if (!formData.blood_type) {
      toast.error('Please select your blood type');
      return;
    }
    if (!formData.date_of_birth) {
      toast.error('Please enter your date of birth');
      return;
    }
    if (!formData.gender) {
      toast.error('Please select your gender');
      return;
    }

    setLoading(true);
    try {
      const submitData = {
        full_name: formData.full_name.trim(),
        phone_number: formData.phone_number.trim(),
        blood_type: formData.blood_type,
        date_of_birth: formData.date_of_birth,
        gender: formData.gender.toLowerCase(),
        address: formData.address?.trim() || null,
      };
      
      console.log('📤 Submitting profile:', submitData);
      
      await updateProfile(submitData);
      
      if (!profileCompleted) {
        navigate('/user/home');
      }
    } catch (error) {
      console.error('Profile update error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleRefresh = async () => {
    setPageLoading(true);
    try {
      const response = await profileApi.get();
      // FIXED: Backend returns { success: true, user: {...} }
      const profile = response.user || response.data || response;
      
      if (profile && profile.full_name) {
        setFormData({
          full_name: profile.full_name || '',
          phone_number: profile.phone_number || '',
          blood_type: profile.blood_type || '',
          date_of_birth: profile.date_of_birth?.split('T')[0] || '',
          gender: profile.gender?.toLowerCase() || '',
          address: profile.address || '',
        });
        toast.success('Profile data refreshed');
      }
    } catch (error) {
      toast.error('Failed to refresh');
    } finally {
      setPageLoading(false);
    }
  };

  // Calculate max date (18 years ago)
  const maxDate = new Date();
  maxDate.setFullYear(maxDate.getFullYear() - 18);
  const maxDateString = maxDate.toISOString().split('T')[0];

  if (pageLoading) {
    return <LoadingSpinner className="min-h-[400px]" />;
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {profileCompleted ? 'Edit Profile' : 'Complete Your Profile'}
          </h1>
          <p className="text-gray-500">
            {profileCompleted
              ? 'Update your personal information'
              : 'Please fill in your details to start donating blood'}
          </p>
        </div>
        <button
          onClick={handleRefresh}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
          title="Refresh profile data"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {/* Alert for incomplete profile */}
      {!profileCompleted && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-yellow-800">Profile Incomplete</p>
            <p className="text-sm text-yellow-700">
              Complete your profile to access all features and start donating blood.
            </p>
          </div>
        </div>
      )}

      {/* Profile Form */}
      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Avatar & Info */}
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
              <span className="text-3xl font-bold text-red-600">
                {formData.full_name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
              </span>
            </div>
            <div>
              <p className="font-medium text-gray-900">{user?.email || 'No email'}</p>
              <p className="text-sm text-gray-500">
                {user?.auth_provider === 'google' ? '🔵 Google Account' : '📱 Phone Account'}
              </p>
              {formData.blood_type && (
                <span className="inline-block mt-1 px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                  🩸 {formData.blood_type}
                </span>
              )}
            </div>
          </div>

          <hr />

          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              required
              placeholder="Enter your full name"
              className="input-field"
            />
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleChange}
              required
              placeholder="012 345 678"
              className="input-field"
            />
          </div>

          {/* Blood Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Blood Type <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {BLOOD_TYPES.map((type) => (
                <label
                  key={type}
                  className={`flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                    formData.blood_type === type
                      ? 'border-red-500 bg-red-50 text-red-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="blood_type"
                    value={type}
                    checked={formData.blood_type === type}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <span className="font-bold">{type}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Date of Birth */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date of Birth <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="date_of_birth"
              value={formData.date_of_birth}
              onChange={handleChange}
              required
              max={maxDateString}
              className="input-field"
            />
            <p className="text-xs text-gray-500 mt-1">You must be at least 18 years old</p>
          </div>

          {/* Gender */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Gender <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'male', label: 'Male', icon: '👨' },
                { value: 'female', label: 'Female', icon: '👩' },
                { value: 'other', label: 'Other', icon: '🧑' },
              ].map((option) => (
                <label
                  key={option.value}
                  className={`flex items-center justify-center gap-2 p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                    formData.gender === option.value
                      ? 'border-red-500 bg-red-50 text-red-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="gender"
                    value={option.value}
                    checked={formData.gender === option.value}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <span>{option.icon}</span>
                  <span className="font-medium">{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows={2}
              placeholder="Enter your address (optional)"
              className="input-field"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                {profileCompleted ? 'Save Changes' : 'Complete Profile'}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;