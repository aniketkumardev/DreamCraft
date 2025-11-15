import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ShoppingCart, Menu, X, Calendar, User } from 'lucide-react';
import { useCartStore } from '../stores/cartStore.js';
import darkLogo from '../assets/darklogo.png';

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const location = useLocation();
  const { totalItems } = useCartStore();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    const user = localStorage.getItem('user') || localStorage.getItem('appUser');
    const token = localStorage.getItem('token') || localStorage.getItem('dreamCraftToken');
    setIsLoggedIn(!!user || !!token);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Events', path: '/events' },
    { name: 'Book Event', path: '/book' },
    { name: 'Organize', path: '/organize' },
    { name: 'Shop', path: '/shop' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-gradient-to-r from-slate-900 to-slate-800 shadow-lg' : 'bg-gradient-to-r from-slate-900/90 to-slate-800/90 backdrop-blur-sm'
      }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            {/* <Calendar className={`w-8 h-8 ${
              isScrolled ? 'text-purple-400' : 'text-purple-300'
            }`} />
            <span className={`text-xl font-bold ${
              isScrolled ? 'text-white' : 'text-white'
            }`}>
              Dream Craft
            </span> */}
            <img
              src={darkLogo}
              alt="Dream Craft Logo"
              className="w-50 h-50 object-contain"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${isActive(item.path)
                    ? 'bg-purple-600 text-white'
                    : 'text-gray-300 hover:text-white hover:bg-gray-700'
                  }`}
              >
                {item.name}
              </Link>
            ))}
          </div>

          {/* Right side - Cart and User */}
          <div className="hidden md:flex items-center space-x-4">
            <Link
              to="/cart"
              className="relative p-2 text-gray-300 hover:text-white transition-colors duration-200"
            >
              <ShoppingCart className="w-6 h-6" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-purple-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
            <div className="relative">
              <button
                className="p-2 text-gray-300 hover:text-white transition-colors duration-200"
                onClick={() => setShowProfileMenu((v) => !v)}
              >
                <User className="w-6 h-6" />
              </button>
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-44 bg-white rounded-md shadow-lg py-2 z-50">
                  {!isLoggedIn ? (
                    <>
                      <Link
                        to="/login"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setShowProfileMenu(false)}
                      >
                        Login
                      </Link>
                      <Link
                        to="/register"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setShowProfileMenu(false)}
                      >
                        Sign Up
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        to={'/user-dashboard?tab=profile'}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setShowProfileMenu(false)}
                      >
                        Profile
                      </Link>
                      <Link
                        to={(JSON.parse(localStorage.getItem('user') || '{}')?.email === 'admin@gmail.com') ? '/admin-dashboard' : '/user-dashboard'}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setShowProfileMenu(false)}
                      >
                        Dashboard
                      </Link>
                      <button
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => {
                          localStorage.removeItem('user');
                          localStorage.removeItem('appUser');
                          localStorage.removeItem('token');
                          localStorage.removeItem('dreamCraftToken');
                          localStorage.removeItem('dreamCraftCart');
                          setIsLoggedIn(false);
                          setShowProfileMenu(false);
                          window.location.href = '/';
                        }}
                      >
                        Logout
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-gray-300 hover:text-white transition-colors duration-200"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-slate-800/90 rounded-lg mt-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 ${isActive(item.path)
                      ? 'bg-purple-600 text-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-700'
                    }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              <div className="flex items-center space-x-4 pt-2 border-t border-gray-600">
                <Link
                  to="/cart"
                  className="relative p-2 text-gray-300 hover:text-white transition-colors duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <ShoppingCart className="w-6 h-6" />
                  {totalItems > 0 && (
                    <span className="absolute -top-1 -right-1 bg-purple-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {totalItems}
                    </span>
                  )}
                </Link>
                <div className="relative">
                  <button
                    className="p-2 text-gray-300 hover:text-white transition-colors duration-200"
                    onClick={() => setShowProfileMenu((v) => !v)}
                  >
                    <User className="w-6 h-6" />
                  </button>
                  {showProfileMenu && (
                    <div className="absolute right-0 mt-2 w-44 bg-white rounded-md shadow-lg py-2 z-50">
                      {!isLoggedIn ? (
                        <>
                          <Link
                            to="/login"
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            onClick={() => { setIsMenuOpen(false); setShowProfileMenu(false); }}
                          >
                            Login
                          </Link>
                          <Link
                            to="/register"
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            onClick={() => { setIsMenuOpen(false); setShowProfileMenu(false); }}
                          >
                            Sign Up
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link
                            to={'/user-dashboard?tab=profile'}
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            onClick={() => { setIsMenuOpen(false); setShowProfileMenu(false); }}
                          >
                            Profile
                          </Link>
                          <Link
                            to={(JSON.parse(localStorage.getItem('user') || '{}')?.email === 'admin@gmail.com') ? '/admin-dashboard' : '/user-dashboard'}
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            onClick={() => { setIsMenuOpen(false); setShowProfileMenu(false); }}
                          >
                            Dashboard
                          </Link>
                          <button
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            onClick={() => {
                              localStorage.removeItem('user');
                              localStorage.removeItem('appUser');
                              localStorage.removeItem('token');
                              localStorage.removeItem('dreamCraftToken');
                              localStorage.removeItem('dreamCraftCart');
                              setIsLoggedIn(false);
                              setShowProfileMenu(false);
                              setIsMenuOpen(false);
                              window.location.href = '/';
                            }}
                          >
                            Logout
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
