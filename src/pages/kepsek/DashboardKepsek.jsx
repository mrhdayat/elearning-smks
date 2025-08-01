import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Users, UserCheck, BookOpen, ClipboardList, CheckSquare, BarChart3, Star } from 'lucide-react';
import StatCard from '../../components/kepsek/StatCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

export default function DashboardKepsek() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            setLoading(true);
            // Panggil RPC function yang sudah kita buat
            const { data, error } = await supabase.rpc('get_platform_statistics');
            
            if (error) {
                console.error("Gagal mengambil statistik:", error);
            } else {
                setStats(data);
            }
            setLoading(false);
        };
        fetchStats();
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    if (loading) {
        return <div className="text-center p-10">Memuat data statistik...</div>;
    }

    if (!stats) {
        return <div className="text-center p-10">Gagal memuat data.</div>;
    }
    
    // Data contoh untuk grafik, bisa diganti dengan query RPC lain nanti
    const sampleChartData = [
        { name: 'Jaringan Dasar', nilai: 85 },
        { name: 'Pemrograman Web', nilai: 91 },
        { name: 'Desain Grafis', nilai: 78 },
        { name: 'Bahasa Inggris', nilai: 82 },
    ];

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-800">Dashboard Statistik E-Learning</h1>
            
            {/* Stat Cards */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
                <StatCard 
                    icon={<Users size={32} className="text-blue-500"/>} 
                    title="Total Siswa" 
                    value={stats.total_siswa}
                    color="border-blue-500"
                />
                 <StatCard 
                    icon={<UserCheck size={32} className="text-green-500"/>} 
                    title="Total Guru" 
                    value={stats.total_guru}
                    color="border-green-500"
                />
                 <StatCard 
                    icon={<BookOpen size={32} className="text-indigo-500"/>} 
                    title="Total Materi" 
                    value={stats.total_materi}
                    color="border-indigo-500"
                />
                 <StatCard 
                    icon={<ClipboardList size={32} className="text-yellow-500"/>} 
                    title="Total Tugas" 
                    value={stats.total_tugas}
                    color="border-yellow-500"
                />
            </motion.div>

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
                 <StatCard 
                    icon={<CheckSquare size={32} className="text-teal-500"/>} 
                    title="Total Ujian" 
                    value={stats.total_ujian}
                    color="border-teal-500"
                />
                <StatCard 
                    icon={<BarChart3 size={32} className="text-purple-500"/>} 
                    title="Tingkat Pengumpulan Tugas" 
                    value={`${parseFloat(stats.tingkat_pengumpulan).toFixed(1)}%`}
                    color="border-purple-500"
                />
                 <StatCard 
                    icon={<Star size={32} className="text-red-500"/>} 
                    title="Rata-rata Nilai Ujian" 
                    value={parseFloat(stats.rata_rata_nilai).toFixed(1)}
                    color="border-red-500"
                />
            </motion.div>

            {/* Grafik */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Rata-rata Nilai per Mata Pelajaran (Contoh)</h3>
                 <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                        data={sampleChartData}
                        margin={{ top: 5, right: 20, left: -10, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="nilai" fill="#8884d8" name="Rata-rata Nilai" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}