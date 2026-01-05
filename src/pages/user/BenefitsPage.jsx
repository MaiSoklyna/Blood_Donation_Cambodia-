/**
 * Benefits Page - View donor benefits and level
 */
import { useQuery } from '@tanstack/react-query';
import { Gift, Award, Heart, Star, CheckCircle } from 'lucide-react';
import { benefitsApi } from '../../api/client';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const BenefitsPage = () => {
  const { data: benefits, isLoading } = useQuery({
    queryKey: ['my-benefits'],
    queryFn: () => benefitsApi.getMine(),
    select: (res) => res.data || res,
  });

  const levels = [
    { name: 'Bronze', donations: 1, icon: '🥉', color: 'from-amber-600 to-amber-800', benefits: ['Donor ID Card', 'Free health check'] },
    { name: 'Silver', donations: 3, icon: '🥈', color: 'from-gray-400 to-gray-600', benefits: ['All Bronze benefits', 'Priority registration', '10% discount at partners'] },
    { name: 'Gold', donations: 5, icon: '🥇', color: 'from-yellow-500 to-yellow-700', benefits: ['All Silver benefits', 'Free health screening', 'VIP event access'] },
    { name: 'Platinum', donations: 10, icon: '💎', color: 'from-purple-500 to-purple-700', benefits: ['All Gold benefits', 'Exclusive rewards', 'Recognition certificate'] },
  ];

  const getCurrentLevel = () => {
    const total = benefits?.total_donations || 0;
    if (total >= 10) return levels[3];
    if (total >= 5) return levels[2];
    if (total >= 3) return levels[1];
    return levels[0];
  };

  const getNextLevel = () => {
    const total = benefits?.total_donations || 0;
    if (total >= 10) return null;
    if (total >= 5) return levels[3];
    if (total >= 3) return levels[2];
    if (total >= 1) return levels[1];
    return levels[0];
  };

  if (isLoading) return <LoadingSpinner className="min-h-[400px]" />;

  const currentLevel = getCurrentLevel();
  const nextLevel = getNextLevel();
  const donationsToNext = nextLevel ? nextLevel.donations - (benefits?.total_donations || 0) : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Donor Benefits</h1>
        <p className="text-gray-500">Your rewards for saving lives</p>
      </div>

      {/* Current Status Card */}
      <div className={`card p-6 bg-gradient-to-r ${currentLevel.color} text-white`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/80 text-sm mb-1">Current Level</p>
            <h2 className="text-3xl font-bold flex items-center gap-2">
              {currentLevel.icon} {currentLevel.name} Donor
            </h2>
            <p className="text-white/80 mt-2">
              {benefits?.total_donations || 0} total donations
            </p>
          </div>
          <div className="text-right">
            <div className="text-5xl font-bold">{benefits?.total_donations || 0}</div>
            <p className="text-white/80 text-sm">Donations</p>
          </div>
        </div>
        
        {nextLevel && (
          <div className="mt-6 pt-4 border-t border-white/20">
            <div className="flex justify-between text-sm text-white/80 mb-2">
              <span>Progress to {nextLevel.name}</span>
              <span>{donationsToNext} more to go</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-white rounded-full transition-all"
                style={{ width: `${((benefits?.total_donations || 0) / nextLevel.donations) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Eligibility Status */}
      <div className="card p-6">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-600" /> Donation Eligibility
        </h3>
        <div className={`p-4 rounded-lg ${benefits?.eligible ? 'bg-green-50' : 'bg-yellow-50'}`}>
          <div className="flex items-center gap-3">
            <CheckCircle className={`w-6 h-6 ${benefits?.eligible ? 'text-green-600' : 'text-yellow-600'}`} />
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
          </div>
        </div>
      </div>

      {/* Current Benefits */}
      <div className="card p-6">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Gift className="w-5 h-5 text-red-600" /> Your Benefits
        </h3>
        <ul className="space-y-3">
          {currentLevel.benefits.map((benefit, index) => (
            <li key={index} className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
              <span className="text-gray-700">{benefit}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* All Levels */}
      <div className="card p-6">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-red-600" /> Donor Levels
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          {levels.map((level) => {
            const isCurrentLevel = level.name.toLowerCase() === benefits?.level;
            const isAchieved = (benefits?.total_donations || 0) >= level.donations;
            
            return (
              <div
                key={level.name}
                className={`p-4 rounded-lg border-2 ${
                  isCurrentLevel ? 'border-red-500 bg-red-50' : 
                  isAchieved ? 'border-green-300 bg-green-50' : 'border-gray-200'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{level.icon}</span>
                  <div>
                    <h4 className="font-bold text-gray-900">{level.name}</h4>
                    <p className="text-sm text-gray-500">{level.donations}+ donations</p>
                  </div>
                  {isCurrentLevel && (
                    <span className="ml-auto px-2 py-1 bg-red-600 text-white text-xs rounded-full">Current</span>
                  )}
                  {isAchieved && !isCurrentLevel && (
                    <CheckCircle className="ml-auto w-5 h-5 text-green-600" />
                  )}
                </div>
                <ul className="text-sm text-gray-600 space-y-1 mt-2">
                  {level.benefits.map((b, i) => (
                    <li key={i} className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-yellow-500" /> {b}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BenefitsPage;