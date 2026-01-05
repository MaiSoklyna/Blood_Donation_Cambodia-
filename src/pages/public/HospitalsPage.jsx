/**
 * Public Hospitals Page - View all partner hospitals
 */
import { useQuery } from '@tanstack/react-query';
import { Building2, Phone, Mail, MapPin } from 'lucide-react';
import { hospitalsApi } from '../../api/client';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const HospitalsPage = () => {
  const { data: hospitals = [], isLoading } = useQuery({
    queryKey: ['hospitals'],
    queryFn: () => hospitalsApi.getAll(),
    select: (res) => res.data || res || [],
  });

  const getBloodLevelColor = (units) => {
    if (units >= 15) return 'bg-green-500';
    if (units >= 5) return 'bg-yellow-500';
    if (units > 0) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-gray-50">
        {/* Hero */}
        <div className="bg-red-600 text-white py-12">
          <div className="max-w-7xl mx-auto px-4">
            <h1 className="text-3xl font-bold mb-2">Partner Hospitals</h1>
            <p className="text-red-100">Find a blood donation center near you</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {isLoading ? (
            <LoadingSpinner className="min-h-[300px]" />
          ) : hospitals.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500 text-lg">No hospitals available yet</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {hospitals.filter(h => h.is_active !== false).map((hospital) => (
                <div key={hospital.id} className="card p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">{hospital.name}</h3>
                      <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                        <MapPin className="w-4 h-4" /> {hospital.address}
                      </p>
                    </div>
                  </div>

                  {hospital.description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{hospital.description}</p>
                  )}

                  {/* Contact Info */}
                  <div className="space-y-2 mb-4">
                    {hospital.phone && (
                      <a href={`tel:${hospital.phone}`} className="flex items-center gap-2 text-sm text-gray-600 hover:text-red-600">
                        <Phone className="w-4 h-4" /> {hospital.phone}
                      </a>
                    )}
                    {hospital.email && (
                      <a href={`mailto:${hospital.email}`} className="flex items-center gap-2 text-sm text-gray-600 hover:text-red-600">
                        <Mail className="w-4 h-4" /> {hospital.email}
                      </a>
                    )}
                  </div>

                  {/* Blood Inventory */}
                  {hospital.blood_inventory && (
                    <div className="border-t pt-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">🩸 Blood Inventory</h4>
                      <div className="grid grid-cols-4 gap-2">
                        {BLOOD_TYPES.map((type) => {
                          const units = hospital.blood_inventory[type] || 0;
                          return (
                            <div key={type} className="text-center">
                              <div className="text-xs font-bold text-gray-700">{type}</div>
                              <div className={`h-1 rounded-full mt-1 ${getBloodLevelColor(units)}`}></div>
                              <div className="text-xs text-gray-500 mt-1">{units}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default HospitalsPage;