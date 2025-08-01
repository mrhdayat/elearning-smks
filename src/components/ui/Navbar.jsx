import { useAuth } from '../../context/AuthProvider';
import { Link, useNavigate } from 'react-router-dom';
import { User, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import NotificationBell from './NotificationBell';

export default function Navbar() {
    const { profile, signOut } = useAuth();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        await signOut();
        navigate('/login');
    };

    return (
        <motion.nav
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ type: 'spring', stiffness: 120 }}
            className="bg-white shadow-md sticky top-0 z-50"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/dashboard" className="text-xl font-bold text-blue-600">
                           SMKS Muhammadiyah Satui
                        </Link>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-700 hidden sm:block">
                            Selamat datang, <span className="font-semibold">{profile?.full_name || 'Pengguna'}</span>
                        </span>
                        
                        <NotificationBell />
                        
                        {/* Container untuk dropdown profil */}
                        <div className="relative group">
                            {/* Tombol Profil */}
                            <button className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                                <User className="text-gray-600" />
                            </button>

                            {/* Menu Dropdown */}
                            {/* Perbaikan: Menggunakan 'top-full' untuk menempel langsung di bawah container,
                                dan 'group-focus-within:visible' agar tetap muncul saat di-tab */}
                            <div 
                                className="absolute right-0 top-full mt-1 w-48 bg-white rounded-md shadow-lg py-1 z-20 
                                           opacity-0 invisible group-hover:opacity-100 group-hover:visible 
                                           group-focus-within:opacity-100 group-focus-within:visible
                                           transition-all duration-300"
                            >
                                <Link 
                                    to="/profile" 
                                    className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                >
                                    <User size={16} /> Profil Saya
                                </Link>
                                <button 
                                    onClick={handleSignOut} 
                                    className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                                >
                                    <LogOut size={16} /> Keluar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.nav>
    );
}
