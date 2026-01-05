/**
 * User Home Page - Dashboard with stats and quick actions
 */
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Gift, History, User, Droplets, Heart, Clock } from 'lucide-react';
import { donationsApi, benefitsApi, eventsApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const UserHomePage = () => {
  const { user } = useAuth();

  const { data: donations = [], isLoading: loadingDonations } = useQuery({
    queryKey: ['my-donations'],
    queryFn: () => donationsApi.getMine(),
    select: (res) => res.data || res || [],
  });

  const { data: benefits } = useQuery({
    queryKey: ['my-benefits'],
    queryFn: () => benefitsApi.getMine(),
    select: (res) => res.data || res,
  });

  const { data: events = [] } = useQuery({
    queryKey: ['events'],
    queryFn: () => eventsApi.getAll(),
    select: (res) => res.data || res || [],
  });

  const upcomingEvents = events.filter(e => e.status === 'upcoming').slice(0, 3);
  const recentDonations = donations.slice(0, 3);
  const totalDonations = donations.filter(d => d.status === 'completed').length;

  const quickLinks = [
    { to: '/user/appointments', label: 'My Donations', icon: Calendar, color: 'bg-blue-500' },
    { to: '/user/benefits', label: 'Benefits', icon: Gift, color: 'bg-purple-500' },
    { to: '/user/history', label: 'History', icon: History, color: 'bg-green-500' },
    { to: '/user/profile', label: 'Profile', icon: User, color: 'bg-orange-500' },
  ];

  const getLevelIcon = () => {
    const level = benefits?.level || 'bronze';
    switch (level) {
      case 'platinum': return '💎';
      case 'gold': return '🥇';
      case 'silver': return '🥈';
      default: return '🥉';
    }
  };

  if (loadingDonations) return <LoadingSpinner className="min-h-[400px]" />;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-2xl p-6 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold mb-1">
              Welcome back, {user?.full_name?.split(' ')[0] || 'Donor'}! 👋
            </h1>
            <p className="text-red-100">Thank you for being a lifesaver</p>
          </div>
          <div className="flex gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold">{totalDonations}</div>
              <div className="text-red-200 text-sm">Donations</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">{getLevelIcon()}</div>
              <div className="text-red-200 text-sm capitalize">{benefits?.level || 'Bronze'}</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">{user?.blood_type || '?'}</div>
              <div className="text-red-200 text-sm">Blood Type</div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickLinks.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="card p-4 hover:shadow-md transition-shadow group"
          >
            <div className={`w-12 h-12 ${link.color} rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
              <link.icon className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900">{link.label}</h3>
          </Link>
        ))}
      </div>

      {/* Eligibility Status */}
      <div className="card p-6">
        <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-600" /> Donation Eligibility
        </h2>
        <div className={`p-4 rounded-lg ${benefits?.eligible ? 'bg-green-50' : 'bg-yellow-50'}`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              benefits?.eligible ? 'bg-green-100' : 'bg-yellow-100'
            }`}>
              {benefits?.eligible ? (
                <Droplets className="w-5 h-5 text-green-600" />
              ) : (
                <Clock className="w-5 h-5 text-yellow-600" />
              )}
            </div>
            <div>
              <p className="font-medium text-gray-900">
                {benefits?.eligible ? 'You are eligible to donate!' : 'Not eligible yet'}
              </p>
              {benefits?.next_eligible_date && (
                <p className="text-sm text-gray-500">
                  Next eligible: {new Date(benefits.next_eligible_date).toLocaleDateString()}
                </p>
              )}
            </div>
            {benefits?.eligible && (
              <Link to="/events" className="ml-auto btn-primary text-sm">
                Find Event
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Donations */}
        <div className="card p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-gray-900">Recent Donations</h2>
            <Link to="/user/history" className="text-red-600 text-sm hover:underline">View All</Link>
          </div>
          {recentDonations.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Droplets className="w-10 h-10 mx-auto mb-2 text-gray-300" />
              <p>No donations yet</p>
              <Link to="/events" className="text-red-600 text-sm hover:underline">Find an event</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentDonations.map((donation) => (
                <div key={donation.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    donation.status === 'completed' ? 'bg-green-100' : 'bg-yellow-100'
                  }`}>
                    <Droplets className={`w-5 h-5 ${
                      donation.status === 'completed' ? 'text-green-600' : 'text-yellow-600'
                    }`} />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{donation.event?.title || 'Donation'}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(donation.donation_date || donation.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    donation.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {donation.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Events */}
        <div className="card p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-gray-900">Upcoming Events</h2>
            <Link to="/events" className="text-red-600 text-sm hover:underline">View All</Link>
          </div>
          {upcomingEvents.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-10 h-10 mx-auto mb-2 text-gray-300" />
              <p>No upcoming events</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((event) => (
                <div key={event.id} className="p-3 bg-gray-50 rounded-lg">
                  <h3 className="font-medium text-gray-900">{event.title}</h3>
                  <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(event.event_date).toLocaleDateString()}
                    </span>
                    <span>{event.location}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserHomePage;