/**
 * Appointments Page - View user's donation registrations
 * FIXED: Match backend response structure
 */
import { useQuery } from '@tanstack/react-query';
import { Calendar, Droplets, Building2, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import { donationsApi } from '../../api/client';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Link } from 'react-router-dom';

const AppointmentsPage = () => {
  const { data: donations = [], isLoading } = useQuery({
    queryKey: ['my-donations'],
    queryFn: () => donationsApi.getMine(),
    select: (res) => {
      const data = res.data || res || [];
      console.log('📥 My donations:', data);
      return data;
    },
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'approved': return <AlertCircle className="w-5 h-5 text-blue-600" />;
      case 'rejected': return <XCircle className="w-5 h-5 text-red-600" />;
      default: return <Clock className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700';
      case 'approved': return 'bg-blue-100 text-blue-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case 'pending': return 'Waiting for approval';
      case 'approved': return 'Approved! Please attend the event';
      case 'completed': return 'Thank you for donating!';
      case 'rejected': return 'Registration was not approved';
      default: return status;
    }
  };

  if (isLoading) return <LoadingSpinner className="min-h-[400px]" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Donations</h1>
        <p className="text-gray-500">Track your blood donation registrations and history</p>
      </div>

      {/* Status Legend */}
      <div className="card p-4">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Status Guide:</h3>
        <div className="flex flex-wrap gap-4 text-sm">
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4 text-yellow-600" /> Pending - Waiting for approval
          </span>
          <span className="flex items-center gap-1">
            <AlertCircle className="w-4 h-4 text-blue-600" /> Approved - Ready to donate
          </span>
          <span className="flex items-center gap-1">
            <CheckCircle className="w-4 h-4 text-green-600" /> Completed - Donation done
          </span>
          <span className="flex items-center gap-1">
            <XCircle className="w-4 h-4 text-red-600" /> Rejected - Not approved
          </span>
        </div>
      </div>

      {donations.length === 0 ? (
        <div className="text-center py-12 card">
          <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Donations Yet</h3>
          <p className="text-gray-500 mb-4">Register for blood donation events to get started</p>
          <Link to="/events" className="btn-primary inline-block">
            Find Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {donations.map((donation) => (
            <div key={donation.id} className="card p-4">
              <div className="flex items-start justify-between">
                <div className="flex gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    donation.status === 'completed' ? 'bg-green-100' :
                    donation.status === 'approved' ? 'bg-blue-100' :
                    donation.status === 'rejected' ? 'bg-red-100' : 'bg-yellow-100'
                  }`}>
                    {getStatusIcon(donation.status)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {donation.events?.title || donation.event?.title || 'Blood Donation'}
                    </h3>
                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {donation.events?.event_date 
                          ? new Date(donation.events.event_date).toLocaleDateString('en-US', {
                              weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
                            })
                          : new Date(donation.created_at).toLocaleDateString()
                        }
                      </span>
                      {(donation.hospitals?.name || donation.hospital?.name) && (
                        <span className="flex items-center gap-1">
                          <Building2 className="w-4 h-4" />
                          {donation.hospitals?.name || donation.hospital?.name}
                        </span>
                      )}
                      {donation.blood_type && (
                        <span className="flex items-center gap-1">
                          <Droplets className="w-4 h-4" />
                          {donation.blood_type}
                        </span>
                      )}
                      {donation.quantity_ml && (
                        <span className="font-medium text-green-600">
                          {donation.quantity_ml} ml donated
                        </span>
                      )}
                    </div>
                    
                    {/* Status Message */}
                    <p className="mt-2 text-sm text-gray-600">
                      {getStatusMessage(donation.status)}
                    </p>
                    
                    {donation.notes && (
                      <p className="text-sm text-gray-500 mt-1 italic">
                        Note: {donation.notes}
                      </p>
                    )}
                  </div>
                </div>
                
                <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(donation.status)}`}>
                  {donation.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AppointmentsPage;