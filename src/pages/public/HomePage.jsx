/**
 * Home Page - Public landing page
 */
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Heart, Users, Building2, Calendar, ArrowRight, Droplet } from 'lucide-react';
import { eventsApi, hospitalsApi, testimonialsApi } from '../../api/client';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';

const HomePage = () => {
  const { data: events = [] } = useQuery({
    queryKey: ['events'],
    queryFn: () => eventsApi.getAll(),
    select: (res) => res.data || res || [],
  });

  const { data: hospitals = [] } = useQuery({
    queryKey: ['hospitals'],
    queryFn: () => hospitalsApi.getAll(),
    select: (res) => res.data || res || [],
  });

  const { data: testimonials = [] } = useQuery({
    queryKey: ['testimonials'],
    queryFn: () => testimonialsApi.getAll(),
    select: (res) => res.data || res || [],
  });

  const stats = [
    { icon: Users, value: '5,000+', label: 'Donors' },
    { icon: Heart, value: '15,000+', label: 'Lives Saved' },
    { icon: Building2, value: hospitals.length || '10+', label: 'Partner Hospitals' },
    { icon: Calendar, value: events.length || '50+', label: 'Events' },
  ];

  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-red-600 via-red-700 to-red-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                Your Blood Can Save Lives
              </h1>
              <p className="text-xl text-red-100 mb-8">
                Join thousands of donors in Cambodia. Every donation counts, every drop matters.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/login" className="px-6 py-3 bg-white text-red-600 rounded-lg font-semibold hover:bg-red-50 transition-colors">
                  Become a Donor
                </Link>
                <Link to="/blood-market" className="px-6 py-3 border-2 border-white text-white rounded-lg font-semibold hover:bg-white/10 transition-colors">
                  Find Blood
                </Link>
              </div>
            </div>
            <div className="hidden md:flex justify-center">
              <div className="relative">
                <div className="w-64 h-64 bg-white/10 rounded-full flex items-center justify-center animate-pulse">
                  <Droplet className="w-32 h-32 text-white" fill="rgba(255,255,255,0.3)" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <stat.icon className="w-10 h-10 text-red-600 mx-auto mb-3" />
                <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Upcoming Events</h2>
              <p className="text-gray-500">Join a blood donation event near you</p>
            </div>
            <Link to="/events" className="text-red-600 font-medium flex items-center gap-1 hover:underline">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {events.slice(0, 3).map((event) => (
              <div key={event.id} className="card p-6">
                <div className="flex items-center gap-2 text-sm text-red-600 mb-2">
                  <Calendar className="w-4 h-4" />
                  {new Date(event.event_date).toLocaleDateString()}
                </div>
                <h3 className="font-bold text-lg mb-2">{event.title}</h3>
                <p className="text-gray-500 text-sm mb-4">{event.location}</p>
                <Link to="/events" className="text-red-600 font-medium text-sm hover:underline">
                  Learn More →
                </Link>
              </div>
            ))}
            {events.length === 0 && (
              <div className="col-span-3 text-center py-8 text-gray-500">
                No upcoming events. Check back soon!
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Partner Hospitals */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Partner Hospitals</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              We work with leading hospitals across Cambodia to ensure safe blood collection and distribution.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {hospitals.slice(0, 4).map((hospital) => (
              <div key={hospital.id} className="text-center p-6 rounded-xl border hover:shadow-md transition-shadow">
                <Building2 className="w-12 h-12 text-red-600 mx-auto mb-4" />
                <h3 className="font-semibold text-gray-900">{hospital.name}</h3>
                <p className="text-sm text-gray-500 mt-1">{hospital.address}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link to="/hospitals" className="btn-outline">
              View All Hospitals
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
              What Donors Say
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {testimonials.slice(0, 3).map((testimonial) => (
                <div key={testimonial.id} className="card p-6">
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating || 5)].map((_, i) => (
                      <span key={i} className="text-yellow-400">★</span>
                    ))}
                  </div>
                  <p className="text-gray-600 mb-4">"{testimonial.content}"</p>
                  <p className="font-medium text-gray-900">
                    - {testimonial.user?.full_name || 'Anonymous Donor'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 bg-red-600 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Save Lives?
          </h2>
          <p className="text-xl text-red-100 mb-8">
            Register as a donor today and be a hero to someone in need.
          </p>
          <Link to="/login" className="inline-block px-8 py-4 bg-white text-red-600 rounded-lg font-semibold hover:bg-red-50 transition-colors">
            Register Now
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;