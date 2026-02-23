import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, LogOut, Map as MapIcon } from 'lucide-react';
import { useState } from 'react';

export default function Layout({ children }) {
    const { currentUser, logout } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const isActive = (path) =>
        location.pathname === path
            ? 'text-blue-600 bg-blue-50'
            : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50';

    return (
        <div className="min-h-screen flex flex-col bg-gray-50 font-sans">
            {/* Navigation */}
            <nav className="bg-white/90 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        {/* Logo */}
                        <div className="flex items-center cursor-pointer" onClick={() => navigate('/')}>
                            <div className="bg-blue-600 p-2 rounded-lg mr-2">
                                <MapIcon className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-xl font-bold bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
                                Civic Connect
                            </span>
                        </div>

                        {/* Desktop Menu */}
                        <div className="hidden md:flex items-center space-x-1">
                            <Link to="/" className={`px-4 py-2 rounded-md transition-all duration-200 font-medium ${isActive('/')}`}>
                                Home
                            </Link>
                            <Link to="/public-dashboard" className={`px-4 py-2 rounded-md transition-all duration-200 font-medium ${isActive('/public-dashboard')}`}>
                                Dashboard
                            </Link>

                            {currentUser ? (
                                <>
                                    <Link to="/report" className={`px-4 py-2 rounded-md transition-all duration-200 font-medium ${isActive('/report')}`}>
                                        Report Issue
                                    </Link>
                                    <div className="ml-4 flex items-center space-x-3 pl-4 border-l border-gray-200">
                                        <Link to="/profile" className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors">
                                            {currentUser.photoURL ? (
                                                <img
                                                    src={currentUser.photoURL}
                                                    alt="avatar"
                                                    className="w-8 h-8 rounded-full ring-2 ring-blue-100"
                                                    referrerPolicy="no-referrer"
                                                />
                                            ) : (
                                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                                                    {currentUser.displayName?.[0] || currentUser.email?.[0] || 'U'}
                                                </div>
                                            )}
                                            <span className="font-medium text-sm max-w-[120px] truncate">
                                                {currentUser.displayName || currentUser.email}
                                            </span>
                                        </Link>
                                        <button
                                            onClick={handleLogout}
                                            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-all"
                                            title="Logout"
                                        >
                                            <LogOut className="w-5 h-5" />
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="ml-4 flex items-center space-x-2">
                                    <Link
                                        to="/login"
                                        className="px-4 py-2 text-gray-700 font-medium hover:text-blue-600 transition-colors"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-lg shadow-blue-600/30 hover:bg-blue-700 hover:shadow-blue-600/40 transition-all transform hover:-translate-y-0.5 font-medium"
                                    >
                                        Sign up
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Mobile menu button */}
                        <div className="md:hidden flex items-center">
                            <button
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                className="p-2 rounded-md text-gray-600 hover:text-gray-900 focus:outline-none"
                            >
                                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="md:hidden bg-white border-b border-gray-100 animate-fade-in-down">
                        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                            <Link to="/" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50">Home</Link>
                            <Link to="/public-dashboard" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50">Dashboard</Link>
                            {currentUser ? (
                                <>
                                    <Link to="/report" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50">Report Issue</Link>
                                    <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50">Profile</Link>
                                    <button onClick={() => { handleLogout(); setIsMenuOpen(false); }} className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50">Logout</button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50">Log in</Link>
                                    <Link to="/register" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-blue-600 bg-blue-50">Sign up</Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </nav>

            {/* Main Content */}
            <main className="flex-grow">
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-white border-t border-gray-200 mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                    <div className="md:flex md:justify-between">
                        <div className="mb-6 md:mb-0">
                            <div className="flex items-center">
                                <div className="bg-blue-600 p-1.5 rounded-lg mr-2">
                                    <MapIcon className="w-5 h-5 text-white" />
                                </div>
                                <span className="text-lg font-bold text-gray-900">Civic Connect</span>
                            </div>
                            <p className="mt-2 text-sm text-gray-500 max-w-xs">
                                Empowering citizens to build better communities through transparent reporting and action.
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-8">
                            <div>
                                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Platform</h3>
                                <ul className="mt-4 space-y-3">
                                    <li>
                                        <Link to="/public-dashboard" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                                            Issues Dashboard
                                        </Link>
                                    </li>
                                    <li>
                                        <Link to="/report" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                                            Report an Issue
                                        </Link>
                                    </li>
                                </ul>
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Support</h3>
                                <ul className="mt-4 space-y-3">
                                    <li>
                                        <Link to="/help-center" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                                            Help Center
                                        </Link>
                                    </li>
                                    <li>
                                        <Link to="/privacy-policy" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                                            Privacy Policy
                                        </Link>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    <div className="mt-8 border-t border-gray-200 pt-8 flex flex-col md:flex-row items-center justify-between gap-2">
                        <p className="text-sm text-gray-400">© 2026 Civic Connect. All rights reserved.</p>
                        <p className="text-xs text-gray-300">Serving citizens across Andhra Pradesh</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
