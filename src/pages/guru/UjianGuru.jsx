import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { PlusCircle, ListChecks, Clock, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function UjianGuru() {
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchExams = async () => {
        setLoading(true);
        // RLS memastikan hanya ujian milik guru ini yang terambil
        const { data, error } = await supabase
            .from('exams')
            .select('*, subjects(name), classes(name)')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Gagal mengambil data ujian:', error);
        } else {
            setExams(data);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchExams();
    }, []);

    const handleDelete = async (examId) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus ujian ini beserta semua soal dan data pengumpulannya? Aksi ini tidak bisa dibatalkan.')) {
            const { error } = await supabase.from('exams').delete().eq('id', examId);
            if (error) {
                alert('Gagal menghapus ujian: ' + error.message);
            } else {
                alert('Ujian berhasil dihapus.');
                fetchExams();
            }
        }
    };
    
    if (loading) {
        return <div className="text-center p-4">Memuat data ujian...</div>
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Manajemen Ujian</h1>
                <Link
                    to="/guru/ujian/buat"
                    className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <PlusCircle size={20} />
                    Buat Ujian Baru
                </Link>
            </div>

            <div className="space-y-4">
                <AnimatePresence>
                    {exams.length > 0 ? (
                        exams.map((exam) => (
                            <motion.div
                                key={exam.id}
                                layout
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="bg-white p-5 rounded-lg shadow-md flex justify-between items-center"
                            >
                                <div>
                                    <h3 className="text-lg font-bold text-gray-800">{exam.title}</h3>
                                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-2">
                                        <span>Untuk Kelas: <span className="font-semibold">{exam.classes.name}</span></span>
                                        <span>Mapel: <span className="font-semibold">{exam.subjects.name}</span></span>
                                        <span className='flex items-center gap-1'><Clock size={14} /> {exam.duration_minutes} menit</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Link to={`/guru/ujian/${exam.id}/hasil`} className="text-sm font-semibold text-blue-600 hover:underline">
                                        Lihat Hasil
                                    </Link>
                                    <button onClick={() => handleDelete(exam.id)} className="text-red-500 hover:text-red-700 p-2">
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <p className="text-center text-gray-500 mt-10">Anda belum membuat ujian. Silakan buat satu.</p>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}