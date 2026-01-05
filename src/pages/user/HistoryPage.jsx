/**
 * History Page - Full donation history
 */
import { useQuery } from '@tanstack/react-query';
import { Calendar, Droplets, Building2, TrendingUp } from 'lucide-react';
import { donationsApi, benefitsApi } from '../../api/client';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const HistoryPage = () => {
  const { data: donations = [], isLoading } = useQuery({
    queryKey: ['my-donations'],
    queryFn: () => donationsApi.getMine(),
    select: (res) => res.data || res || [],
  });

  const { data: benefits } = useQuery({
    queryKey: ['my-benefits'],
    queryFn: () => benefitsApi.getMine(),
    select: (res) => res.data || res,
  });

  const completedDonations = donations.filter(d => d.status === 'completed');
  const totalMl = completedDonations.reduce((sum, d) => sum + (d.quantity_ml || 350), 0);
  const livesImpacted = Math.floor(totalMl / 350) * 3;

  if (isLoading) return <LoadingSpinner className="min-h-[400px]" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Donation History</h1>
        <p className="text-gray-500">Your complete blood donation journey</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-4 text-center">
          <div className="text-3xl font-bold text-red-600">{completedDonations.length}</div>
          <div className="text-sm text-gray-500">Total Donations</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-3xl font-bold text-red-600">{totalMl}</div>
          <div className="text-sm text-gray-500">ml Donated</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-3xl font-bold text-red-600">{livesImpacted}</div>
          <div className="text-sm text-gray-500">Lives Impacted</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-3xl font-bold text-red-600 capitalize">{benefits?.level || 'Bronze'}</div>
          <div className="text-sm text-gray-500">Donor Level</div>
        </div>
      </div>

      {/* Timeline */}
      <div className="card p-6">
        <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-red-600" /> Donation Timeline
        </h2>
        
        {donations.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Droplets className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No donation history yet</p>
          </div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />
            
            <div className="space-y-6">
              {donations.map((donation) => (
                <div key={donation.id} className="relative flex gap-4">
                  {/* Timeline dot */}
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${
                    donation.status === 'completed' ? 'bg-green-100' :
                    donation.status === 'pending' ? 'bg-yellow-100' : 'bg-red-100'
                  }`}>
                    <Droplets className={`w-6 h-6 ${
                      donation.status === 'completed' ? 'text-green-600' :
                      donation.status === 'pending' ? 'text-yellow-600' : 'text-red-600'
                    }`} />
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 bg-gray-50 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {donation.event?.title || donation.hospital?.name || 'Blood Donation'}
                        </h3>
                        <div className="flex flex-wrap gap-3 mt-1 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(donation.donation_date || donation.created_at).toLocaleDateString()}
                          </span>
                          {donation.hospital && (
                            <span className="flex items-center gap-1">
                              <Building2 className="w-4 h-4" />
                              {donation.hospital.name}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          donation.status === 'completed' ? 'bg-green-100 text-green-700' :
                          donation.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {donation.status}
                        </span>
                        {donation.quantity_ml && (
                          <p className="text-sm text-gray-500 mt-1">{donation.quantity_ml} ml</p>
                        )}
                      </div>
                    </div>
                    {donation.notes && (
                      <p className="text-sm text-gray-600 mt-2 pt-2 border-t">{donation.notes}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryPage;