import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function HeroSection() {
    return (
        <section className="relative bg-blue-50 py-20 md:py-32">
            <div className="container mx-auto px-6 text-center">
                <motion.h1 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-4xl md:text-6xl font-extrabold text-gray-900 leading-tight"
                >
                    Membentuk Generasi Islami,
                    <br />
                    <span className="text-blue-600">Unggul dalam Teknologi.</span>
                </motion.h1>
                <motion.p 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="mt-6 max-w-2xl mx-auto text-lg text-gray-600"
                >
                    Selamat datang di platform E-Learning SMKS Muhammadiyah Satui. Tempat belajar modern yang mengintegrasikan iman, ilmu, dan teknologi untuk masa depan cerah.
                </motion.p>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="mt-10"
                >
                    <Link to="/login" className="bg-blue-600 text-white font-bold py-4 px-8 rounded-full text-lg hover:bg-blue-700 transition-transform transform hover:scale-105">
                        Masuk ke E-Learning
                    </Link>
                </motion.div>
            </div>
        </section>
    );
}