/**
 * Admin Hospitals Page - CRUD operations for hospitals
 */
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Building2, X } from 'lucide-react';
import { hospitalsApi } from '../../api/client';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const AdminHospitals = () => {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingHospital, setEditingHospital] = useState(null);
  const [formData, setFormData] = useState({
    name: '', address: '', phone: '', email: '', description: '', is_active: true,
    blood_inventory: {},
  });

  const { data: hospitals = [], isLoading } = useQuery({
    queryKey: ['admin-hospitals'],
    queryFn: () => hospitalsApi.getAll(),
    select: (res) => res.data || res || [],
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editingHospital) return hospitalsApi.update(editingHospital.id, data);
      return hospitalsApi.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-hospitals']);
      toast.success(editingHospital ? 'Hospital updated!' : 'Hospital created!');
      closeModal();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Operation failed');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => hospitalsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-hospitals']);
      toast.success('Hospital deleted!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Delete failed');
    },
  });

  const openAddModal = () => {
    setEditingHospital(null);
    setFormData({ name: '', address: '', phone: '', email: '', description: '', is_active: true, blood_inventory: {} });
    setShowModal(true);
  };

  const openEditModal = (hospital) => {
    setEditingHospital(hospital);
    setFormData({
      name: hospital.name || '',
      address: hospital.address || '',
      phone: hospital.phone || '',
      email: hospital.email || '',
      description: hospital.description || '',
      is_active: hospital.is_active !== false,
      blood_inventory: hospital.blood_inventory || {},
    });
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditingHospital(null); };

  const handleSubmit = (e) => { e.preventDefault(); saveMutation.mutate(formData); };

  const handleDelete = (id) => { if (confirm('Delete this hospital?')) deleteMutation.mutate(id); };

  const updateInventory = (type, value) => {
    setFormData({
      ...formData,
      blood_inventory: { ...formData.blood_inventory, [type]: parseInt(value) || 0 },
    });
  };

  if (isLoading) return <LoadingSpinner className="min-h-[400px]" />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Hospitals</h1>
          <p className="text-gray-500">{hospitals.length} partner hospitals</p>
        </div>
        <button onClick={openAddModal} className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" /> Add Hospital
        </button>
      </div>

      {hospitals.length === 0 ? (
        <div className="text-center py-12 card">
          <Building2 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500">No hospitals yet</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {hospitals.map((hospital) => (
            <div key={hospital.id} className={`card p-4 ${!hospital.is_active ? 'opacity-50' : ''}`}>
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{hospital.name}</h3>
                    <p className="text-xs text-gray-500">{hospital.address}</p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 text-xs rounded-full ${hospital.is_active !== false ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {hospital.is_active !== false ? 'Active' : 'Inactive'}
                </span>
              </div>

              {hospital.blood_inventory && Object.keys(hospital.blood_inventory).length > 0 && (
                <div className="mb-3 p-2 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Blood Inventory:</p>
                  <div className="flex flex-wrap gap-1">
                    {BLOOD_TYPES.map((type) => (
                      <span key={type} className="px-1.5 py-0.5 text-xs bg-white rounded border">
                        {type}: {hospital.blood_inventory[type] || 0}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-2 border-t">
                <button onClick={() => openEditModal(hospital)} className="flex-1 btn-secondary text-sm py-1.5 flex items-center justify-center gap-1">
                  <Edit className="w-4 h-4" /> Edit
                </button>
                <button onClick={() => handleDelete(hospital.id)} className="px-3 py-1.5 text-red-600 border border-red-200 rounded-lg text-sm hover:bg-red-50">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{editingHospital ? 'Edit' : 'Add'} Hospital</h2>
              <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hospital Name *</label>
                <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required className="input-field" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
                <input type="text" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  required className="input-field" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="input-field" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2} className="input-field" />
              </div>

              {/* Blood Inventory */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Blood Inventory (units)</label>
                <div className="grid grid-cols-4 gap-2">
                  {BLOOD_TYPES.map((type) => (
                    <div key={type}>
                      <label className="block text-xs text-gray-500 mb-1 text-center">{type}</label>
                      <input type="number" min="0" value={formData.blood_inventory[type] || ''}
                        onChange={(e) => updateInventory(type, e.target.value)}
                        className="input-field text-center py-1 text-sm" placeholder="0" />
                    </div>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2">
                <input type="checkbox" checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-4 h-4 text-red-600 rounded" />
                <span className="text-sm text-gray-700">Active</span>
              </label>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" disabled={saveMutation.isPending} className="flex-1 btn-primary">
                  {saveMutation.isPending ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminHospitals;