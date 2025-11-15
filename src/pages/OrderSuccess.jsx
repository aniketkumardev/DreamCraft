import { useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { CheckCircle, Home, Calendar, Mail } from 'lucide-react';

export default function OrderSuccess() {
  const location = useLocation();
  const { orderId, totalAmount, customerName } = location.state || {
    orderId: 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
    totalAmount: 0,
    customerName: 'Customer'
  };

  useEffect(() => {
    // Auto-redirect to home after 10 seconds
    const timer = setTimeout(() => {
      window.location.href = '/';
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md mx-auto text-center">
        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Success Icon */}
          <div className="mb-6">
            <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Order Successful!
            </h1>
            <p className="text-gray-600">
              Thank you for your purchase, {customerName}!
            </p>
          </div>

          {/* Order Details */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="text-sm text-gray-600 mb-2">Order ID</div>
            <div className="font-mono font-bold text-gray-900">{orderId}</div>
            
            <div className="text-sm text-gray-600 mt-4 mb-2">Total Amount</div>
            <div className="text-2xl font-bold text-purple-600">৳{totalAmount.toFixed(2)}</div>
          </div>

          {/* Success Message */}
          <div className="mb-6">
            <p className="text-gray-600 mb-4">
              Your tickets have been successfully booked! You will receive a confirmation email shortly.
            </p>
            <div className="flex items-center justify-center text-sm text-green-600">
              <CheckCircle className="w-4 h-4 mr-2" />
              Payment processed successfully
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Link
              to="/"
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 px-6 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 flex items-center justify-center"
            >
              <Home className="w-4 h-4 mr-2" />
              Go to Homepage
            </Link>
            
            <Link
              to="/events"
              className="w-full border border-purple-500 text-purple-600 py-3 px-6 rounded-lg font-semibold hover:bg-purple-50 transition-colors duration-300 flex items-center justify-center"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Browse More Events
            </Link>
          </div>

          {/* Auto-redirect Message */}
          <div className="mt-6 text-xs text-gray-500">
            <Mail className="w-4 h-4 inline mr-1" />
            You will be automatically redirected to the homepage in 10 seconds...
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Need help? Contact us at info@dreamcraftevents.com</p>
          <p>or call +880 1234-567890</p>
        </div>
      </div>
    </div>
  );
}