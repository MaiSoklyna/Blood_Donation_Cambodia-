/**
 * Blood Market Page - View and create blood requests/offers
 * FIXED: Added quantity_ml field (required by backend)
 */
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Droplets, Plus, X, AlertTriangle, Phone, MapPin } from 'lucide-react';
import { bloodMarketApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const URGENCY_LEVELS = ['critical', 'urgent', 'normal'];

const BloodMarketPage = () => {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState({ type: '', blood_type: '', urgency: '' });
  const [formData, setFormData] = useState({
    type: 'request',
    blood_type: '',
    urgency: 'normal',
    location: '',
    contact_phone: '',
    description: '',
    quantity_ml: 450,  // Default value
  });

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['blood-market', filter],
    queryFn: async () => {
      const params = {};
      if (filter.type) params.type = filter.type;
      if (filter.blood_type) params.blood_type = filter.blood_type;
      if (filter.urgency) params.urgency = filter.urgency;
      const res = await bloodMarketApi.getAll(params);
      return res.data || res || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => bloodMarketApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['blood-market']);
      toast.success('Post created successfully!');
      setShowModal(false);
      resetForm();
    },
    onError: (error) => {
      console.error('Create error:', error.response?.data);
      toast.error(error.response?.data?.message || 'Failed to create post');
    },
  });

  const resetForm = () => {
    setFormData({
      type: 'request',
      blood_type: '',
      urgency: 'normal',
      location: '',
      contact_phone: '',
      description: '',
      quantity_ml: 450,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.type) {
      toast.error('Please select request or offer');
      return;
    }
    if (!formData.blood_type) {
      toast.error('Please select blood type');
      return;
    }
    if (!formData.quantity_ml || formData.quantity_ml < 1) {
      toast.error('Please enter quantity needed');
      return;
    }
    if (!formData.location?.trim()) {
      toast.error('Please enter location');
      return;
    }
    if (!formData.contact_phone?.trim()) {
      toast.error('Please enter contact phone');
      return;
    }

    const submitData = {
      type: formData.type,
      blood_type: formData.blood_type,
      quantity_ml: parseInt(formData.quantity_ml),
      urgency: formData.urgency,
      location: formData.location.trim(),
      contact_phone: formData.contact_phone.trim(),
      description: formData.description?.trim() || null,
    };
    
    console.log('📤 Submitting blood post:', submitData);
    createMutation.mutate(submitData);
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'critical': return 'bg-red-100 text-red-700 border-red-300';
      case 'urgent': return 'bg-orange-100 text-orange-700 border-orange-300';
      default: return 'bg-green-100 text-green-700 border-green-300';
    }
  };

  const getTypeColor = (type) => {
    return type === 'request' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700';
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-gray-50">
        {/* Hero */}
        <div className="bg-red-600 text-white py-12">
          <div className="max-w-7xl mx-auto px-4">
            <h1 className="text-3xl font-bold mb-2">Blood Market</h1>
            <p className="text-red-100">Find blood donors or request blood in your area</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Filters & Actions */}
          <div className="flex flex-wrap gap-4 mb-6 items-center justify-between">
            <div className="flex flex-wrap gap-3">
              <select
                value={filter.type}
                onChange={(e) => setFilter({ ...filter, type: e.target.value })}
                className="input-field w-auto"
              >
                <option value="">All Types</option>
                <option value="request">Requests</option>
                <option value="offer">Offers</option>
              </select>
              <select
                value={filter.blood_type}
                onChange={(e) => setFilter({ ...filter, blood_type: e.target.value })}
                className="input-field w-auto"
              >
                <option value="">All Blood Types</option>
                {BLOOD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <select
                value={filter.urgency}
                onChange={(e) => setFilter({ ...filter, urgency: e.target.value })}
                className="input-field w-auto"
              >
                <option value="">All Urgency</option>
                {URGENCY_LEVELS.map((u) => <option key={u} value={u} className="capitalize">{u}</option>)}
              </select>
            </div>
            
            {isAuthenticated() && (
              <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
                <Plus className="w-5 h-5" /> Create Post
              </button>
            )}
          </div>

          {/* Posts Grid */}
          {isLoading ? (
            <LoadingSpinner className="min-h-[300px]" />
          ) : posts.length === 0 ? (
            <div className="text-center py-12 card">
              <Droplets className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500 text-lg">No blood requests or offers found</p>
              {isAuthenticated() && (
                <button onClick={() => setShowModal(true)} className="mt-4 btn-outline">
                  Create First Post
                </button>
              )}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {posts.filter(p => p.status === 'open').map((post) => (
                <div key={post.id} className={`card p-4 border-l-4 ${
                  post.urgency === 'critical' ? 'border-l-red-500' :
                  post.urgency === 'urgent' ? 'border-l-orange-500' : 'border-l-green-500'
                }`}>
                  <div className="flex justify-between items-start mb-3">
                    <span className={`px-2 py-1 text-xs rounded-full font-medium ${getTypeColor(post.type)}`}>
                      {post.type === 'request' ? '🔍 Request' : '🎁 Offer'}
                    </span>
                    <span className={`px-2 py-1 text-xs rounded-full font-medium border ${getUrgencyColor(post.urgency)}`}>
                      {post.urgency === 'critical' && <AlertTriangle className="w-3 h-3 inline mr-1" />}
                      {post.urgency}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                      <span className="text-red-600 font-bold text-lg">{post.blood_type}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Blood Type {post.blood_type}</p>
                      <p className="text-sm text-gray-500">{post.quantity_ml} ml needed</p>
                    </div>
                  </div>

                  {post.description && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{post.description}</p>
                  )}

                  <div className="space-y-1 text-sm text-gray-500">
                    <p className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" /> {post.location}
                    </p>
                    {post.contact_phone && (
                      <a href={`tel:${post.contact_phone}`} className="flex items-center gap-1 text-red-600 hover:underline">
                        <Phone className="w-4 h-4" /> {post.contact_phone}
                      </a>
                    )}
                  </div>

                  <div className="mt-3 pt-3 border-t text-xs text-gray-400">
                    Posted {new Date(post.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Create Blood Post</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Type Selection */}
              <div className="flex gap-4">
                <label className={`flex-1 p-4 border-2 rounded-lg cursor-pointer text-center transition-colors ${
                  formData.type === 'request' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                }`}>
                  <input type="radio" name="type" value="request" checked={formData.type === 'request'}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="sr-only" />
                  <span className="font-medium">🔍 I Need Blood</span>
                </label>
                <label className={`flex-1 p-4 border-2 rounded-lg cursor-pointer text-center transition-colors ${
                  formData.type === 'offer' ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-gray-300'
                }`}>
                  <input type="radio" name="type" value="offer" checked={formData.type === 'offer'}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="sr-only" />
                  <span className="font-medium">🎁 I Can Donate</span>
                </label>
              </div>

              {/* Blood Type & Urgency */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Blood Type <span className="text-red-500">*</span>
                  </label>
                  <select 
                    value={formData.blood_type} 
                    onChange={(e) => setFormData({ ...formData, blood_type: e.target.value })}
                    required 
                    className="input-field"
                  >
                    <option value="">Select</option>
                    {BLOOD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Urgency <span className="text-red-500">*</span>
                  </label>
                  <select 
                    value={formData.urgency} 
                    onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
                    required 
                    className="input-field"
                  >
                    {URGENCY_LEVELS.map((u) => (
                      <option key={u} value={u} className="capitalize">{u}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quantity - NEW REQUIRED FIELD */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity (ml) <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.quantity_ml}
                  onChange={(e) => setFormData({ ...formData, quantity_ml: parseInt(e.target.value) })}
                  required
                  className="input-field"
                >
                  <option value={350}>350 ml (1 unit)</option>
                  <option value={450}>450 ml (1 unit)</option>
                  <option value={700}>700 ml (2 units)</option>
                  <option value={900}>900 ml (2 units)</option>
                  <option value={1050}>1050 ml (3 units)</option>
                  <option value={1400}>1400 ml (4 units)</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  1 unit of blood = 350-450 ml
                </p>
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location <span className="text-red-500">*</span>
                </label>
                <input 
                  type="text" 
                  value={formData.location} 
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required 
                  placeholder="City, Hospital, or Address" 
                  className="input-field" 
                />
              </div>

              {/* Contact Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Phone <span className="text-red-500">*</span>
                </label>
                <input 
                  type="tel" 
                  value={formData.contact_phone} 
                  onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                  required 
                  placeholder="012 345 678" 
                  className="input-field" 
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description <span className="text-gray-400">(optional)</span>
                </label>
                <textarea 
                  value={formData.description} 
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3} 
                  placeholder="Additional details about your request or offer..." 
                  className="input-field" 
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)} 
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={createMutation.isPending} 
                  className="flex-1 btn-primary"
                >
                  {createMutation.isPending ? 'Creating...' : 'Create Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BloodMarketPage;