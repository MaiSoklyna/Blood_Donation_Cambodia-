/**
 * Tips Page - Public page showing blood donation tips
 */
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Lightbulb } from 'lucide-react';
import { tipsApi } from '../../api/client';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const TipsPage = () => {
  const [filter, setFilter] = useState('all');

  const { data: tips = [], isLoading } = useQuery({
    queryKey: ['tips'],
    queryFn: () => tipsApi.getAll(),
    select: (res) => res.data || res || [],
  });

  const filteredTips = tips.filter((tip) => {
    if (filter === 'all') return true;
    return tip.category === filter;
  });

  const getCategoryColor = (category) => {
    switch (category) {
      case 'before': return 'bg-blue-100 text-blue-700';
      case 'during': return 'bg-green-100 text-green-700';
      case 'after': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'before': return '📋';
      case 'during': return '🩸';
      case 'after': return '💪';
      default: return '💡';
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-gray-50">
        {/* Hero */}
        <div className="bg-red-600 text-white py-12">
          <div className="max-w-7xl mx-auto px-4">
            <h1 className="text-3xl font-bold mb-2">Blood Donation Tips</h1>
            <p className="text-red-100">Helpful advice for before, during, and after your donation</p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* Filters */}
          <div className="flex flex-wrap gap-2 mb-6">
            {['all', 'before', 'during', 'after', 'general'].map((category) => (
              <button
                key={category}
                onClick={() => setFilter(category)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === category
                    ? 'bg-red-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {category === 'all' ? 'All Tips' : category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>

          {/* Tips Grid */}
          {isLoading ? (
            <LoadingSpinner className="min-h-[300px]" />
          ) : filteredTips.length === 0 ? (
            <div className="text-center py-12 card">
              <Lightbulb className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900">No tips found</h3>
              <p className="text-gray-500">Check back later for more tips</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTips.map((tip) => (
                <div key={tip.id} className="card p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <div className="text-3xl">{getCategoryIcon(tip.category)}</div>
                    <div className="flex-1">
                      <span className={`inline-block px-2 py-0.5 text-xs rounded-full mb-2 capitalize ${getCategoryColor(tip.category)}`}>
                        {tip.category}
                      </span>
                      <h3 className="font-bold text-lg text-gray-900 mb-2">{tip.title}</h3>
                      <p className="text-gray-600 text-sm">{tip.content}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Info Section */}
          <div className="mt-12 card p-8 bg-red-50">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Why Donate Blood?</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">🩸 Save Lives</h3>
                <p className="text-gray-600 text-sm">
                  One donation can save up to 3 lives. Your blood helps accident victims, surgery patients, and those with chronic illnesses.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">❤️ Health Benefits</h3>
                <p className="text-gray-600 text-sm">
                  Regular blood donation can reduce heart disease risk and help maintain healthy iron levels in your body.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">🤝 Community Impact</h3>
                <p className="text-gray-600 text-sm">
                  Every donation strengthens our healthcare system and ensures blood is available when needed most.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TipsPage;