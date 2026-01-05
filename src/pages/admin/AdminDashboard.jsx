/**
 * Admin Dashboard - Overview with stats and quick actions
 */
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Users, Building2, Calendar, Droplets, MessageSquare,
  Lightbulb, Mail, TrendingUp, CheckCircle,
} from 'lucide-react';
import { hospitalsApi, eventsApi, donationsApi, usersApi } from '../../api/client';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminDashboard = () => {
  const { data: hospitals = [] } = useQuery({
    queryKey: ['admin-hospitals'],
    queryFn: () => hospitalsApi.getAll(),
    select: (res) => res.data || res || [],
  });

  const { data: events = [] } = useQuery({
    queryKey: ['admin-events'],
    queryFn: () => eventsApi.getAll(),
    select: (res) => res.data || res || [],
  });

  const { data: donations = [] } = useQuery({
    queryKey: ['admin-donations'],
    queryFn: () => donationsApi.getAll(),
    select: (res) => res.data || res || [],
  });

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => usersApi.getAll(),
    select: (res) => res.data || res || [],
    retry: false,
  });

  const stats = [
    { label: 'Total Users', value: users.length, icon: Users, color: 'bg-blue-500', to: '/admin/users' },
    { label: 'Hospitals', value: hospitals.length, icon: Building2, color: 'bg-green-500', to: '/admin/hospitals' },
    { label: 'Events', value: events.length, icon: Calendar, color: 'bg-purple-500', to: '/admin/events' },
    { label: 'Donations', value: donations.length, icon: Droplets, color: 'bg-red-500', to: '/admin/donations' },
    { label: 'Pending', value: donations.filter(d => d.status === 'pending').length, icon: TrendingUp, color: 'bg-yellow-500', to: '/admin/donations' },
  ];

  const quickActions = [
    { label: 'Add Hospital', to: '/admin/hospitals', icon: Building2 },
    { label: 'Create Event', to: '/admin/events', icon: Calendar },
    { label: 'Add Tips', to: '/admin/tips', icon: Lightbulb },
    { label: 'Newsletter', to: '/admin/newsletter', icon: Mail },
  ];

  const scopeItems = [
    { label: 'Firebase Auth Integration', done: true },
    { label: 'Backend JWT Authentication', done: true },
    { label: 'User Profile Completion Flow', done: true },
    { label: 'Admin Dashboard', done: true },
    { label: 'Hospital Management (CRUD)', done: true },
    { label: 'Event Management (CRUD)', done: true },
    { label: 'Blood Inventory Tracking', done: true },
    { label: 'Blood Types for Events', done: true },
    { label: 'Role-Based Access Control', done: true },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500">Welcome to BloodConnect Cambodia admin panel</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {stats.map((stat) => (
          <Link key={stat.label} to={stat.to} className="card p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-xs text-gray-500">{stat.label}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="card p-6">
          <h2 className="font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => (
              <Link
                key={action.label}
                to={action.to}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <action.icon className="w-5 h-5 text-red-600" />
                <span className="font-medium text-gray-700">{action.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Scope Status */}
        <div className="card p-6">
          <h2 className="font-bold text-gray-900 mb-4">✅ Project Scope Status</h2>
          <div className="space-y-2">
            {scopeItems.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <CheckCircle className={`w-4 h-4 ${item.done ? 'text-green-600' : 'text-gray-300'}`} />
                <span className={`text-sm ${item.done ? 'text-gray-700' : 'text-gray-400'}`}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Events */}
        <div className="card p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-gray-900">Recent Events</h2>
            <Link to="/admin/events" className="text-red-600 text-sm hover:underline">View All</Link>
          </div>
          <div className="space-y-3">
            {events.slice(0, 5).map((event) => (
              <div key={event.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                <Calendar className="w-5 h-5 text-gray-400" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{event.title}</p>
                  <p className="text-xs text-gray-500">{new Date(event.event_date).toLocaleDateString()}</p>
                </div>
                <span className={`px-2 py-0.5 text-xs rounded-full ${
                  event.status === 'upcoming' ? 'bg-blue-100 text-blue-700' :
                  event.status === 'ongoing' ? 'bg-green-100 text-green-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {event.status}
                </span>
              </div>
            ))}
            {events.length === 0 && (
              <p className="text-gray-500 text-center py-4">No events yet</p>
            )}
          </div>
        </div>

        {/* Recent Donations */}
        <div className="card p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-gray-900">Recent Donations</h2>
            <Link to="/admin/donations" className="text-red-600 text-sm hover:underline">View All</Link>
          </div>
          <div className="space-y-3">
            {donations.slice(0, 5).map((donation) => (
              <div key={donation.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                <Droplets className="w-5 h-5 text-red-400" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">
                    {donation.user?.full_name || 'Unknown'}
                  </p>
                  <p className="text-xs text-gray-500">{donation.blood_type}</p>
                </div>
                <span className={`px-2 py-0.5 text-xs rounded-full ${
                  donation.status === 'completed' ? 'bg-green-100 text-green-700' :
                  donation.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {donation.status}
                </span>
              </div>
            ))}
            {donations.length === 0 && (
              <p className="text-gray-500 text-center py-4">No donations yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;