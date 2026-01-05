/**
 * Admin Newsletter Page - View newsletter subscribers
 */
import { useQuery } from '@tanstack/react-query';
import { Mail, Calendar } from 'lucide-react';
import { newsletterApi } from '../../api/client';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminNewsletter = () => {
  const { data: subscribers = [], isLoading, error } = useQuery({
    queryKey: ['admin-newsletter'],
    queryFn: () => newsletterApi.getAll(),
    select: (res) => res.data || res || [],
    retry: false,
  });

  if (isLoading) return <LoadingSpinner className="min-h-[400px]" />;

  if (error) {
    return (
      <div className="text-center py-12 card">
        <Mail className="w-12 h-12 mx-auto mb-4 text-red-300" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Access Denied</h3>
        <p className="text-gray-500">You don't have permission to view subscribers.</p>
      </div>
    );
  }

  const activeSubscribers = subscribers.filter(s => s.is_active !== false);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Newsletter Subscribers</h1>
        <p className="text-gray-500">Manage email subscriptions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{activeSubscribers.length}</div>
          <div className="text-sm text-gray-500">Active Subscribers</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-gray-600">{subscribers.length}</div>
          <div className="text-sm text-gray-500">Total Subscribers</div>
        </div>
      </div>

      {subscribers.length === 0 ? (
        <div className="text-center py-12 card">
          <Mail className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500">No subscribers yet</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">#</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Email</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Subscribed Date</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {subscribers.map((subscriber, index) => (
                <tr key={subscriber.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-500">{index + 1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                        <Mail className="w-4 h-4 text-red-600" />
                      </div>
                      <span className="text-gray-900">{subscriber.email}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      subscriber.is_active !== false ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {subscriber.is_active !== false ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500 flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {subscriber.subscribed_at 
                      ? new Date(subscriber.subscribed_at).toLocaleDateString()
                      : 'Unknown'
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Export hint */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-700">
          💡 <strong>Tip:</strong> You can use these email addresses for your newsletter campaigns.
          Export them to your email marketing service.
        </p>
      </div>
    </div>
  );
};

export default AdminNewsletter;