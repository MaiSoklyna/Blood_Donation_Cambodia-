/**
 * Admin Events Page - CRUD + View Registrations
 * FIXED: Clean syntax, no IIFE issues
 */
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Calendar, X, Users, MapPin, Eye } from 'lucide-react';
import { eventsApi, hospitalsApi, donationsApi } from '../../api/client';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STATUSES = ['upcoming', 'ongoing', 'completed', 'cancelled'];

const AdminEvents = () => {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [showRegistrations, setShowRegistrations] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    event_date: '',
    location: '',
    hospital_id: '',
    max_participants: '',
    status: 'upcoming',
    image_url: '',
  });

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['admin-events'],
    queryFn: () => eventsApi.getAll(),
    select: (res) => res.data || res || [],
  });

  const { data: hospitals = [] } = useQuery({
    queryKey: ['hospitals'],
    queryFn: () => hospitalsApi.getAll(),
    select: (res) => res.data || res || [],
  });

  const { data: allDonations = [] } = useQuery({
    queryKey: ['admin-donations'],
    queryFn: () => donationsApi.getAll(),
    select: (res) => res.data || res || [],
  });

  // Get registrations for a specific event
  const getEventRegistrations = (eventId) => {
    return allDonations.filter(d => d.event_id === eventId);
  };

  // Count registrations by status
  const getRegistrationStats = (eventId) => {
    const registrations = getEventRegistrations(eventId);
    return {
      total: registrations.length,
      pending: registrations.filter(r => r.status === 'pending').length,
      approved: registrations.filter(r => r.status === 'approved').length,
      completed: registrations.filter(r => r.status === 'completed').length,
      rejected: registrations.filter(r => r.status === 'rejected').length,
    };
  };

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const payload = {
        title: data.title,
        description: data.description || null,
        event_date: data.event_date,
        location: data.location,
        status: data.status,
        image_url: data.image_url?.trim() || null,
      };
      
      if (data.hospital_id) {
        payload.hospital_id = data.hospital_id;
      }
      
      if (data.max_participants) {
        payload.max_participants = parseInt(data.max_participants);
      }
      
      if (editingEvent) {
        return eventsApi.update(editingEvent.id, payload);
      }
      return eventsApi.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-events']);
      toast.success(editingEvent ? 'Event updated!' : 'Event created!');
      closeModal();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Operation failed');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => eventsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-events']);
      toast.success('Event cancelled!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Delete failed');
    },
  });

  const updateDonationMutation = useMutation({
    mutationFn: ({ id, status }) => donationsApi.updateStatus(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-donations']);
      toast.success('Registration updated!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Update failed');
    },
  });

  const openAddModal = () => {
    setEditingEvent(null);
    setFormData({
      title: '',
      description: '',
      event_date: '',
      location: '',
      hospital_id: '',
      max_participants: '',
      status: 'upcoming',
      image_url: '',
    });
    setShowModal(true);
  };

  const openEditModal = (event) => {
    setEditingEvent(event);
    setFormData({
      title: event.title || '',
      description: event.description || '',
      event_date: event.event_date ? new Date(event.event_date).toISOString().slice(0, 16) : '',
      location: event.location || '',
      hospital_id: event.hospital_id || '',
      max_participants: event.max_participants || '',
      status: event.status || 'upcoming',
      image_url: event.image_url || '',
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingEvent(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title?.trim() || !formData.event_date || !formData.location?.trim()) {
      toast.error('Please fill in required fields');
      return;
    }
    saveMutation.mutate(formData);
  };

  const handleDelete = (id) => {
    if (confirm('Cancel this event?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleApprove = (donationId) => {
    updateDonationMutation.mutate({ id: donationId, status: 'approved' });
  };

  const handleReject = (donationId) => {
    if (confirm('Reject this registration?')) {
      updateDonationMutation.mutate({ id: donationId, status: 'rejected' });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-700';
      case 'ongoing': return 'bg-green-100 text-green-700';
      case 'completed': return 'bg-gray-100 text-gray-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (isLoading) return <LoadingSpinner className="min-h-[400px]" />;

  // Get current event registrations for modal
  const currentEventRegistrations = showRegistrations 
    ? getEventRegistrations(showRegistrations.id) 
    : [];
  const currentEventStats = showRegistrations 
    ? getRegistrationStats(showRegistrations.id) 
    : { total: 0, pending: 0, approved: 0, completed: 0, rejected: 0 };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Events</h1>
          <p className="text-gray-500">{events.length} events</p>
        </div>
        <button onClick={openAddModal} className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" /> Add Event
        </button>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-12 card">
          <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500">No events yet</p>
          <button onClick={openAddModal} className="mt-4 btn-outline">
            Create First Event
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((event) => {
            const stats = getRegistrationStats(event.id);
            
            return (
              <div key={event.id} className="card overflow-hidden">
                {event.image_url ? (
                  <img src={event.image_url} alt={event.title} className="w-full h-32 object-cover" />
                ) : (
                  <div className="w-full h-32 bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center">
                    <Calendar className="w-10 h-10 text-white/50" />
                  </div>
                )}

                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className={`px-2 py-1 text-xs rounded-full font-medium ${getStatusColor(event.status)}`}>
                      {event.status}
                    </span>
                  </div>

                  <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">{event.title}</h3>

                  <div className="space-y-1 text-sm text-gray-500 mb-3">
                    <p className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(event.event_date).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                    <p className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {event.location}
                    </p>
                  </div>

                  {/* Registration Stats */}
                  <div className="mb-3 p-2 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700 flex items-center gap-1">
                        <Users className="w-4 h-4" /> Registrations
                      </span>
                      <span className="text-sm font-bold text-gray-900">
                        {stats.total}
                        {event.max_participants && `/${event.max_participants}`}
                      </span>
                    </div>
                    <div className="flex gap-2 text-xs flex-wrap">
                      {stats.pending > 0 && (
                        <span className="px-1.5 py-0.5 bg-yellow-100 text-yellow-700 rounded">
                          {stats.pending} pending
                        </span>
                      )}
                      {stats.approved > 0 && (
                        <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded">
                          {stats.approved} approved
                        </span>
                      )}
                      {stats.completed > 0 && (
                        <span className="px-1.5 py-0.5 bg-green-100 text-green-700 rounded">
                          {stats.completed} done
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowRegistrations(event)}
                      className="flex-1 btn-secondary text-sm py-1.5 flex items-center justify-center gap-1"
                    >
                      <Eye className="w-4 h-4" /> View ({stats.total})
                    </button>
                    <button
                      onClick={() => openEditModal(event)}
                      className="px-3 py-1.5 text-gray-600 border border-gray-200 rounded-lg text-sm hover:bg-gray-50"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(event.id)}
                      disabled={event.status === 'cancelled'}
                      className="px-3 py-1.5 text-red-600 border border-red-200 rounded-lg text-sm hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Event Form Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{editingEvent ? 'Edit' : 'Add'} Event</h2>
              <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Event Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="Blood Donation Drive 2024"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                <input
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                  className="input-field"
                />
              </div>

              {formData.image_url && (
                <img 
                  src={formData.image_url} 
                  alt="Preview" 
                  className="w-full h-32 object-cover rounded-lg"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date & Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.event_date}
                    onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                    required
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="input-field"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                  placeholder="Phnom Penh, Cambodia"
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hospital</label>
                  <select
                    value={formData.hospital_id}
                    onChange={(e) => setFormData({ ...formData, hospital_id: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Select hospital</option>
                    {hospitals.map((h) => (
                      <option key={h.id} value={h.id}>{h.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Participants</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.max_participants}
                    onChange={(e) => setFormData({ ...formData, max_participants: e.target.value })}
                    placeholder="Unlimited"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button type="button" onClick={closeModal} className="flex-1 btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saveMutation.isPending} className="flex-1 btn-primary">
                  {saveMutation.isPending ? 'Saving...' : editingEvent ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Registrations Modal */}
      {showRegistrations && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-xl font-bold">Event Registrations</h2>
                <p className="text-gray-500">{showRegistrations.title}</p>
              </div>
              <button onClick={() => setShowRegistrations(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-4 gap-3 mb-4">
              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <div className="text-xl font-bold text-yellow-600">{currentEventStats.pending}</div>
                <div className="text-xs text-gray-500">Pending</div>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-xl font-bold text-blue-600">{currentEventStats.approved}</div>
                <div className="text-xs text-gray-500">Approved</div>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-xl font-bold text-green-600">{currentEventStats.completed}</div>
                <div className="text-xs text-gray-500">Completed</div>
              </div>
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-xl font-bold text-red-600">{currentEventStats.rejected}</div>
                <div className="text-xs text-gray-500">Rejected</div>
              </div>
            </div>

            {currentEventRegistrations.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                No registrations yet
              </div>
            ) : (
              <div className="space-y-3">
                {currentEventRegistrations.map((reg) => (
                  <div key={reg.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                        <span className="font-bold text-red-600">
                          {(reg.user_name || 'U')[0].toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {reg.user_name || 'Unknown'}
                        </p>
                        <p className="text-sm text-gray-500">{reg.user_email || '-'}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                        reg.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        reg.status === 'approved' ? 'bg-blue-100 text-blue-700' :
                        reg.status === 'completed' ? 'bg-green-100 text-green-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {reg.status}
                      </span>
                      
                      {reg.status === 'pending' && (
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleApprove(reg.id)}
                            disabled={updateDonationMutation.isPending}
                            className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(reg.id)}
                            disabled={updateDonationMutation.isPending}
                            className="px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 pt-4 border-t">
              <button
                onClick={() => setShowRegistrations(null)}
                className="w-full btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEvents;