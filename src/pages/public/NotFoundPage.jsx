/**
 * 404 Not Found Page
 */
import { Link } from 'react-router-dom';
import { Home, ArrowLeft, Droplet } from 'lucide-react';

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center">
        <Droplet className="w-16 h-16 text-red-600 mx-auto mb-4" fill="#dc2626" />
        <h1 className="text-8xl font-bold text-red-600">404</h1>
        <h2 className="text-2xl font-semibold text-gray-900 mt-4">Page Not Found</h2>
        <p className="text-gray-600 mt-2 max-w-md mx-auto">
          Sorry, the page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
          <Link to="/" className="btn-primary flex items-center justify-center gap-2">
            <Home className="w-5 h-5" /> Go Home
          </Link>
          <button
            onClick={() => window.history.back()}
            className="btn-secondary flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" /> Go Back
          </button>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;