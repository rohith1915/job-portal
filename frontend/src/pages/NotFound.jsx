import { Link } from 'react-router-dom';

export const NotFound = () => (
  <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 text-center">
    <div>
      <p className="text-8xl font-bold text-blue-600 mb-4">404</p>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Page not found</h1>
      <p className="text-gray-500 mb-6">The page you're looking for doesn't exist.</p>
      <Link to="/" className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition-colors">
        Back to Home
      </Link>
    </div>
  </div>
);

export default NotFound;
