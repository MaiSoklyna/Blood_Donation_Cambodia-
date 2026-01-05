/**
 * Events Page - Public events with registration
 * FIXED: Count registrations dynamically
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Calendar, MapPin, Users, CheckCircle } from 'lucide-react';
import { eventsApi, donationsApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const EventsPage = () => {
  const [filter, setFilter] = useState('all');
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => eventsApi.getAll(),
    select: (res) => res.data || res || [],
  });

  // Fetch user's donations to check registration status
  const { data: myDonations = [] } = useQuery({
    queryKey: ['my-donations'],
    queryFn: () => donationsApi.getMine(),
    select: (res) => res.data || res || [],
    enabled: isAuthenticated(),
  });

  const registerMutation = useMutation({
    mutationFn: (eventId) => eventsApi.register(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries(['events']);
      queryClient.invalidateQueries(['my-donations']);
      toast.success('Successfully registered! Check your donations page.');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Registration failed');
    },
  });

  const handleRegister = async (eventId) => {
    if (!isAuthenticated()) {
      toast.error('Please login to register for events');
      navigate('/login');
      return;
    }
    registerMutation.mutate(eventId);
  };

  // Check if user is registered for an event
  const isRegisteredForEvent = (eventId) => {
    return myDonations.some(d => d.event_id === eventId);
  };

  const filteredEvents = events.filter((event) => {
    if (filter === 'all') return ['upcoming', 'ongoing'].includes(event.status);
    return event.status === filter;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-700';
      case 'ongoing': return 'bg-green-100 text-green-700';
      case 'completed': return 'bg-gray-100 text-gray-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-gray-50">
        {/* Hero */}
        <div className="bg-red-600 text-white py-12">
          <div className="max-w-7xl mx-auto px-4">
            <h1 className="text-3xl font-bold mb-2">Blood Donation Events</h1>
            <p className="text-red-100">Find and join blood donation events in Cambodia</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Filters */}
          <div className="flex flex-wrap gap-2 mb-6">
            {['all', 'upcoming', 'ongoing'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === status
                    ? 'bg-red-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {status === 'all' ? 'All Events' : status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>

          {/* Events Grid */}
          {isLoading ? (
            <LoadingSpinner className="min-h-[300px]" />
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-12 card">
              <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900">No events found</h3>
              <p className="text-gray-500">Check back later for upcoming events</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((event) => {
                const registeredCount = event.registered_count || 0;
                const maxParticipants = event.max_participants;
                const isFull = maxParticipants && registeredCount >= maxParticipants;
                const isRegistered = event.is_registered || isRegisteredForEvent(event.id);
                const canRegister = ['upcoming', 'ongoing'].includes(event.status) && !isFull && !isRegistered;
                
                return (
                  <div key={event.id} className="card overflow-hidden">
                    {/* Event Image */}
                    {event.image_url ? (
                      <img src={event.image_url} alt={event.title} className="w-full h-40 object-cover" />
                    ) : (
                      <div className="w-full h-40 bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center">
                        <Calendar className="w-12 h-12 text-white/50" />
                      </div>
                    )}
                    
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-3">
                        <span className={`px-2 py-1 text-xs rounded-full font-medium ${getStatusColor(event.status)}`}>
                          {event.status}
                        </span>
                        {/* Registration Count */}
                        <span className={`text-xs flex items-center gap-1 px-2 py-1 rounded-full ${
                          isFull ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          <Users className="w-4 h-4" />
                          <span className="font-medium">
                            {registeredCount}
                            {maxParticipants ? `/${maxParticipants}` : ''} registered
                          </span>
                        </span>
                      </div>

                      <h3 className="font-bold text-lg text-gray-900 mb-3">{event.title}</h3>

                      <div className="space-y-2 text-sm text-gray-600 mb-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-red-500" />
                          <span>{new Date(event.event_date).toLocaleDateString('en-US', {
                            weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
                            hour: '2-digit', minute: '2-digit',
                          })}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-red-500" />
                          <span>{event.location || 'Location TBA'}</span>
                        </div>
                        {event.hospital_name && (
                          <div className="text-xs text-gray-500">
                            🏥 {event.hospital_name}
                          </div>
                        )}
                      </div>

                      {event.description && (
                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{event.description}</p>
                      )}

                      {/* Registration Button */}
                      {isRegistered ? (
                        <button 
                          disabled 
                          className="w-full py-2 px-4 bg-green-100 text-green-700 rounded-lg font-medium flex items-center justify-center gap-2"
                        >
                          <CheckCircle className="w-5 h-5" />
                          Already Registered
                        </button>
                      ) : canRegister ? (
                        <button
                          onClick={() => handleRegister(event.id)}
                          disabled={registerMutation.isPending}
                          className="w-full btn-primary"
                        >
                          {registerMutation.isPending ? 'Registering...' : 'Register Now'}
                        </button>
                      ) : isFull ? (
                        <button disabled className="w-full py-2 px-4 bg-red-100 text-red-700 rounded-lg font-medium">
                          🚫 Event Full
                        </button>
                      ) : (
                        <button disabled className="w-full btn-secondary opacity-50 cursor-not-allowed">
                          {event.status === 'completed' ? 'Event Ended' : 'Unavailable'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default EventsPage;