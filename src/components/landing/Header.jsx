import { Link } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Header() {
    return (
        <motion.header 
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className="sticky top-0 bg-white/80 backdrop-blur-md shadow-sm z-50"
        >
            <div className="container mx-auto px-6 py-4 flex justify-between items-center">
                <Link to="/" className="text-2xl font-bold text-blue-600">
                    SMKS Muhammadiyah Satui
                </Link>
                <nav className="hidden md:flex items-center space-x-8">
                    <a href="#visimisi" className="hover:text-blue-600">Profil</a>
                    <a href="#fitur" className="hover:text-blue-600">Fitur E-Learning</a>
                    <a href="#" className="hover:text-blue-600">Kontak</a>
                </nav>
                <Link to="/login" className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                    <LogIn size={18} />
                    Login Siswa/Guru
                </Link>
            </div>
        </motion.header>
    );
}