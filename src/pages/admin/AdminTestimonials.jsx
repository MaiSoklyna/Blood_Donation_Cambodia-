/**
 * Admin Testimonials Page - Approve and manage testimonials
 * FIXED: Uses /testimonials/admin/:id/approve route
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, CheckCircle, Star, Trash2 } from 'lucide-react';
import { testimonialsApi } from '../../api/client';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminTestimonials = () => {
  const queryClient = useQueryClient();

  const { data: testimonials = [], isLoading } = useQuery({
    queryKey: ['admin-testimonials'],
    queryFn: () => testimonialsApi.getAll(),
    select: (res) => res.data || res || [],
  });

  const approveMutation = useMutation({
    mutationFn: (id) => testimonialsApi.approve(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-testimonials']);
      toast.success('Testimonial approved!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Approval failed');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => testimonialsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-testimonials']);
      toast.success('Testimonial deleted!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Delete failed');
    },
  });

  const handleApprove = (id) => approveMutation.mutate(id);

  const handleDelete = (id) => {
    if (confirm('Delete this testimonial?')) deleteMutation.mutate(id);
  };

  if (isLoading) return <LoadingSpinner className="min-h-[400px]" />;

  const pendingTestimonials = testimonials.filter(t => !t.is_approved);
  const approvedTestimonials = testimonials.filter(t => t.is_approved);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manage Testimonials</h1>
        <p className="text-gray-500">Review and approve donor testimonials</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-yellow-600">{pendingTestimonials.length}</div>
          <div className="text-sm text-gray-500">Pending Approval</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{approvedTestimonials.length}</div>
          <div className="text-sm text-gray-500">Approved</div>
        </div>
      </div>

      {testimonials.length === 0 ? (
        <div className="text-center py-12 card">
          <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500">No testimonials yet</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Pending */}
          {pendingTestimonials.length > 0 && (
            <div>
              <h2 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                ⏳ Pending Approval ({pendingTestimonials.length})
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {pendingTestimonials.map((testimonial) => (
                  <div key={testimonial.id} className="card p-4 border-l-4 border-l-yellow-500">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                          <span className="font-medium text-gray-600">
                            {testimonial.user?.full_name?.[0] || 'A'}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{testimonial.user?.full_name || 'Anonymous'}</p>
                          <p className="text-xs text-gray-500">{testimonial.user?.email}</p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        {[...Array(testimonial.rating || 5)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 text-yellow-400" fill="#facc15" />
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm mb-4">"{testimonial.content}"</p>
                    <div className="flex gap-2 pt-3 border-t">
                      <button
                        onClick={() => handleApprove(testimonial.id)}
                        disabled={approveMutation.isPending}
                        className="flex-1 btn-primary text-sm py-2 flex items-center justify-center gap-1"
                      >
                        <CheckCircle className="w-4 h-4" /> Approve
                      </button>
                      <button
                        onClick={() => handleDelete(testimonial.id)}
                        disabled={deleteMutation.isPending}
                        className="px-4 py-2 text-red-600 border border-red-300 rounded-lg text-sm flex items-center gap-1 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Approved */}
          {approvedTestimonials.length > 0 && (
            <div>
              <h2 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                ✅ Approved ({approvedTestimonials.length})
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {approvedTestimonials.map((testimonial) => (
                  <div key={testimonial.id} className="card p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        </div>
                        <span className="font-medium text-gray-900 text-sm">
                          {testimonial.user?.full_name || 'Anonymous'}
                        </span>
                      </div>
                      <div className="flex gap-0.5">
                        {[...Array(testimonial.rating || 5)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 text-yellow-400" fill="#facc15" />
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm line-clamp-3">"{testimonial.content}"</p>
                    <div className="flex justify-between items-center mt-3 pt-3 border-t">
                      <span className="text-xs text-gray-400">
                        {new Date(testimonial.created_at).toLocaleDateString()}
                      </span>
                      <button
                        onClick={() => handleDelete(testimonial.id)}
                        className="text-red-600 text-xs hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminTestimonials;