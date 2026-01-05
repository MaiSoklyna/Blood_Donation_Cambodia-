/**
 * Login Page - Google OAuth + Phone OTP
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Droplet, Phone, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { sendPhoneOtp } from '../../auth/firebase';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const navigate = useNavigate();
  const { loginWithGoogle, loginWithPhone } = useAuth();
  const [tab, setTab] = useState('social');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const { profileCompleted, role } = await loginWithGoogle();
      if (role === 'admin') {
        navigate('/admin/dashboard');
      } else if (profileCompleted) {
        navigate('/user/home');
      } else {
        navigate('/user/profile');
      }
    } catch (error) {
      console.error('Google login error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!phone) return toast.error('Enter phone number');
    
    // Test mode for development
    if (phone === '123456789') {
      toast.success('Test mode: Use code 123456');
      setConfirmationResult({ confirm: async (code) => {
        if (code === '123456') {
          return { user: { getIdToken: async () => 'test-token-123' } };
        }
        throw new Error('Invalid code');
      }});
      return;
    }

    setLoading(true);
    try {
      const formatted = phone.startsWith('+') ? phone : `+855${phone.replace(/^0/, '')}`;
      const result = await sendPhoneOtp(formatted);
      setConfirmationResult(result);
      toast.success('OTP sent!');
    } catch (error) {
      console.error('OTP error:', error);
      if (error.code === 'auth/billing-not-enabled') {
        toast.error('Phone auth not configured. Use Google login or test number: 123456789');
      } else {
        toast.error(error.message || 'Failed to send OTP');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp) return toast.error('Enter OTP code');

    setLoading(true);
    try {
      const result = await confirmationResult.confirm(otp);
      const token = await result.user.getIdToken();
      const { profileCompleted, role } = await loginWithPhone(token);
      
      if (role === 'admin') {
        navigate('/admin/dashboard');
      } else if (profileCompleted) {
        navigate('/user/home');
      } else {
        navigate('/user/profile');
      }
    } catch (error) {
      toast.error('Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <Droplet className="w-10 h-10 text-red-600" fill="#dc2626" />
            <span className="text-2xl font-bold text-gray-900">BloodConnect</span>
          </div>
          <h1 className="text-xl font-semibold text-gray-900">Welcome Back</h1>
          <p className="text-gray-500">Sign in to save lives</p>
        </div>

        {/* Login Card */}
        <div className="card p-6">
          {/* Tabs */}
          <div className="flex border-b mb-6">
            <button
              onClick={() => setTab('social')}
              className={`flex-1 pb-3 font-medium ${tab === 'social' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500'}`}
            >
              <Mail className="w-4 h-4 inline mr-2" />
              Social Login
            </button>
            <button
              onClick={() => setTab('phone')}
              className={`flex-1 pb-3 font-medium ${tab === 'phone' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500'}`}
            >
              <Phone className="w-4 h-4 inline mr-2" />
              Phone OTP
            </button>
          </div>

          {tab === 'social' ? (
            <div className="space-y-4">
              <button
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                {loading ? 'Signing in...' : 'Continue with Google'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {!confirmationResult ? (
                <form onSubmit={handleSendOtp}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <div className="flex gap-2">
                    <span className="px-3 py-2 bg-gray-100 border rounded-lg text-gray-600">+855</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="12 345 678"
                      className="input-field flex-1"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Test: Use 123456789 with code 123456</p>
                  <button type="submit" disabled={loading} className="w-full btn-primary mt-4">
                    {loading ? 'Sending...' : 'Send OTP'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Enter OTP</label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    maxLength={6}
                    className="input-field text-center text-2xl tracking-widest"
                  />
                  <button type="submit" disabled={loading} className="w-full btn-primary mt-4">
                    {loading ? 'Verifying...' : 'Verify OTP'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmationResult(null)}
                    className="w-full text-gray-500 text-sm mt-2"
                  >
                    Change phone number
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Back to Home */}
        <p className="text-center mt-6 text-gray-500">
          <a href="/" className="text-red-600 hover:underline">← Back to Home</a>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;