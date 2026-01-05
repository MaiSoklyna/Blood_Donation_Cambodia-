/**
 * Admin Donations Page - View and manage all donations
 * FIXED: Match backend response structure
 * Status flow: pending → approved/rejected, approved → completed
 */
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Droplets, CheckCircle, XCircle, Clock, X, AlertCircle } from 'lucide-react';
import { donationsApi } from '../../api/client';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminDonations = () => {
  const queryClient = useQueryClient();
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [statusData, setStatusData] = useState({ status: '', quantity_ml: '', notes: '' });

  const { data: donations = [], isLoading } = useQuery({
    queryKey: ['admin-donations'],
    queryFn: () => donationsApi.getAll(),
    select: (res) => {
      const data = res.data || res || [];
      console.log('📥 Donations loaded:', data);
      return data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => donationsApi.updateStatus(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-donations']);
      toast.success('Donation status updated!');
      setSelectedDonation(null);
    },
    onError: (error) => {
      console.error('Update error:', error.response?.data);
      toast.error(error.response?.data?.message || 'Update failed');
    },
  });

  const openStatusModal = (donation) => {
    setSelectedDonation(donation);
    
    // Determine next allowed status based on current status
    let nextStatus = 'approved';
    if (donation.status === 'approved') {
      nextStatus = 'completed';
    } else if (donation.status === 'pending') {
      nextStatus = 'approved';
    }
    
    setStatusData({
      status: nextStatus,
      quantity_ml: donation.quantity_ml || 450,
      notes: donation.notes || '',
    });
  };

  const handleUpdateStatus = (e) => {
    e.preventDefault();
    
    // Validate quantity for completed status
    if (statusData.status === 'completed' && (!statusData.quantity_ml || statusData.quantity_ml <= 0)) {
      toast.error('Please enter quantity (ml) for completed donations');
      return;
    }
    
    const data = {
      status: statusData.status,
      notes: statusData.notes || null,
    };
    
    // Only include quantity_ml for completed status
    if (statusData.status === 'completed') {
      data.quantity_ml = parseInt(statusData.quantity_ml);
    }
    
    console.log('📤 Updating donation:', selectedDonation.id, data);
    updateMutation.mutate({ id: selectedDonation.id, data });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700';
      case 'approved': return 'bg-blue-100 text-blue-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'approved': return <AlertCircle className="w-4 h-4 text-blue-600" />;
      case 'rejected': return <XCircle className="w-4 h-4 text-red-600" />;
      default: return <Clock className="w-4 h-4 text-yellow-600" />;
    }
  };

  // Get allowed next statuses based on current status
  const getAllowedStatuses = (currentStatus) => {
    switch (currentStatus) {
      case 'pending':
        return ['approved', 'rejected'];
      case 'approved':
        return ['completed'];
      default:
        return [];
    }
  };

  // Calculate stats
  const stats = {
    pending: donations.filter(d => d.status === 'pending').length,
    approved: donations.filter(d => d.status === 'approved').length,
    completed: donations.filter(d => d.status === 'completed').length,
    rejected: donations.filter(d => d.status === 'rejected').length,
  };

  if (isLoading) return <LoadingSpinner className="min-h-[400px]" />;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manage Donations</h1>
        <p className="text-gray-500">View and update donation statuses</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
          <div className="text-sm text-gray-500">Pending</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{stats.approved}</div>
          <div className="text-sm text-gray-500">Approved</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
          <div className="text-sm text-gray-500">Completed</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
          <div className="text-sm text-gray-500">Rejected</div>
        </div>
      </div>

      {/* Status Flow Info */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-700">
          <strong>Status Flow:</strong> Pending → Approved/Rejected → Completed (with quantity)
        </p>
      </div>

      {donations.length === 0 ? (
        <div className="text-center py-12 card">
          <Droplets className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500">No donations yet</p>
          <p className="text-sm text-gray-400 mt-2">
            Donations are created when users register for events
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Donor</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Event/Hospital</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Date</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Quantity</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {donations.map((donation) => (
                  <tr key={donation.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-900">
                          {donation.user_name || donation.user?.full_name || 'Unknown'}
                        </p>
                        <p className="text-sm text-gray-500">
                          {donation.user_email || donation.user?.email || '-'}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      <div>
                        <p>{donation.event_title || donation.event?.title || '-'}</p>
                        <p className="text-xs text-gray-400">
                          🏥 {donation.hospital_name || donation.hospital?.name || '-'}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {donation.created_at 
                        ? new Date(donation.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })
                        : '-'
                      }
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {donation.quantity_ml ? `${donation.quantity_ml} ml` : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(donation.status)}`}>
                        {getStatusIcon(donation.status)} {donation.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {getAllowedStatuses(donation.status).length > 0 ? (
                        <button
                          onClick={() => openStatusModal(donation)}
                          className="text-blue-600 hover:underline text-sm font-medium"
                        >
                          Update
                        </button>
                      ) : (
                        <span className="text-gray-400 text-sm">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Status Update Modal */}
      {selectedDonation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Update Donation Status</h2>
              <button onClick={() => setSelectedDonation(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Donation Info */}
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <p className="font-medium text-gray-900">
                {selectedDonation.user_name || 'Unknown Donor'}
              </p>
              <p className="text-sm text-gray-500">
                {selectedDonation.event_title || 'No event'}
              </p>
              <p className="text-sm text-gray-500">
                Current status: <span className="font-medium">{selectedDonation.status}</span>
              </p>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              {/* Status Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New Status <span className="text-red-500">*</span>
                </label>
                <select
                  value={statusData.status}
                  onChange={(e) => setStatusData({ ...statusData, status: e.target.value })}
                  required
                  className="input-field"
                >
                  {getAllowedStatuses(selectedDonation.status).map((status) => (
                    <option key={status} value={status} className="capitalize">
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
                
                {/* Status Help Text */}
                <p className="text-xs text-gray-500 mt-1">
                  {statusData.status === 'approved' && '✓ Approve this donation registration'}
                  {statusData.status === 'rejected' && '✗ Reject this donation registration'}
                  {statusData.status === 'completed' && '✓ Mark as completed (requires quantity)'}
                </p>
              </div>

              {/* Quantity (only for completed) */}
              {statusData.status === 'completed' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity (ml) <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={statusData.quantity_ml}
                    onChange={(e) => setStatusData({ ...statusData, quantity_ml: parseInt(e.target.value) })}
                    required
                    className="input-field"
                  >
                    <option value={350}>350 ml</option>
                    <option value={450}>450 ml</option>
                    <option value={500}>500 ml</option>
                  </select>
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes <span className="text-gray-400">(optional)</span>
                </label>
                <textarea
                  value={statusData.notes}
                  onChange={(e) => setStatusData({ ...statusData, notes: e.target.value })}
                  rows={2}
                  placeholder="Optional notes..."
                  className="input-field"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setSelectedDonation(null)} 
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={updateMutation.isPending} 
                  className={`flex-1 ${
                    statusData.status === 'rejected' 
                      ? 'bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold py-2' 
                      : 'btn-primary'
                  }`}
                >
                  {updateMutation.isPending ? 'Updating...' : `Mark as ${statusData.status}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDonations;