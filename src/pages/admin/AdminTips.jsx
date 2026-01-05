/**
 * Admin Tips Page - CRUD operations for donation tips
 */
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Lightbulb, X } from 'lucide-react';
import { tipsApi } from '../../api/client';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const CATEGORIES = ['before', 'during', 'after', 'general'];

const AdminTips = () => {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingTip, setEditingTip] = useState(null);
  const [formData, setFormData] = useState({
    title: '', content: '', category: 'general', order: 0,
  });

  const { data: tips = [], isLoading } = useQuery({
    queryKey: ['admin-tips'],
    queryFn: () => tipsApi.getAll(),
    select: (res) => res.data || res || [],
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editingTip) return tipsApi.update(editingTip.id, data);
      return tipsApi.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-tips']);
      toast.success(editingTip ? 'Tip updated!' : 'Tip created!');
      closeModal();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Operation failed');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => tipsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-tips']);
      toast.success('Tip deleted!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Delete failed');
    },
  });

  const openAddModal = () => {
    setEditingTip(null);
    setFormData({ title: '', content: '', category: 'general', order: tips.length });
    setShowModal(true);
  };

  const openEditModal = (tip) => {
    setEditingTip(tip);
    setFormData({
      title: tip.title || '',
      content: tip.content || '',
      category: tip.category || 'general',
      order: tip.order || 0,
    });
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditingTip(null); };

  const handleSubmit = (e) => { e.preventDefault(); saveMutation.mutate(formData); };

  const handleDelete = (id) => { if (confirm('Delete this tip?')) deleteMutation.mutate(id); };

  const getCategoryColor = (cat) => {
    switch (cat) {
      case 'before': return 'bg-blue-100 text-blue-700';
      case 'during': return 'bg-green-100 text-green-700';
      case 'after': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getCategoryEmoji = (cat) => {
    switch (cat) {
      case 'before': return '📋';
      case 'during': return '🩸';
      case 'after': return '💪';
      default: return '💡';
    }
  };

  if (isLoading) return <LoadingSpinner className="min-h-[400px]" />;

  // Group tips by category
  const groupedTips = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = tips.filter(t => t.category === cat);
    return acc;
  }, {});

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Tips</h1>
          <p className="text-gray-500">Create helpful tips for blood donors</p>
        </div>
        <button onClick={openAddModal} className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" /> Add Tip
        </button>
      </div>

      {tips.length === 0 ? (
        <div className="text-center py-12 card">
          <Lightbulb className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500">No tips yet</p>
        </div>
      ) : (
        <div className="space-y-6">
          {CATEGORIES.map((category) => (
            groupedTips[category].length > 0 && (
              <div key={category}>
                <h2 className="font-bold text-gray-900 mb-3 flex items-center gap-2 capitalize">
                  {getCategoryEmoji(category)} {category} Donation
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {groupedTips[category].map((tip) => (
                    <div key={tip.id} className="card p-4">
                      <div className="flex justify-between items-start mb-2">
                        <span className={`px-2 py-1 text-xs rounded-full font-medium capitalize ${getCategoryColor(tip.category)}`}>
                          {tip.category}
                        </span>
                        <span className="text-xs text-gray-400">#{tip.order || 0}</span>
                      </div>
                      <h3 className="font-bold text-gray-900 mb-2">{tip.title}</h3>
                      <p className="text-sm text-gray-600 line-clamp-3">{tip.content}</p>
                      <div className="flex gap-2 pt-3 mt-3 border-t">
                        <button onClick={() => openEditModal(tip)} className="text-blue-600 text-sm flex items-center gap-1">
                          <Edit className="w-4 h-4" /> Edit
                        </button>
                        <button onClick={() => handleDelete(tip.id)} className="text-red-600 text-sm flex items-center gap-1">
                          <Trash2 className="w-4 h-4" /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{editingTip ? 'Edit' : 'Add'} Tip</h2>
              <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required className="input-field" placeholder="Tip title" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Content *</label>
                <textarea value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  required rows={4} className="input-field" placeholder="Tip content..." />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="input-field">
                    {CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Order</label>
                  <input type="number" min="0" value={formData.order} onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                    className="input-field" />
                </div>
              </div>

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

export default AdminTips;