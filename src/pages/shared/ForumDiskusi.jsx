import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { MessageSquare, PlusCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ForumDiskusi() {
    const [discussions, setDiscussions] = useState([]);
    const [loading, setLoading] = useState(true);
    // Di dunia nyata, Anda akan mendapatkan classId dan subjectId dari URL atau state
    // Untuk contoh ini, kita hardcode saja
    const MOCK_CLASS_ID = 1; 
    const MOCK_SUBJECT_ID = 1;

    useEffect(() => {
        const fetchDiscussions = async () => {
            setLoading(true);
            const { data, error } = await supabase
                .from('discussions')
                .select('*, profiles(full_name, avatar_url)')
                .eq('class_id', MOCK_CLASS_ID)
                .eq('subject_id', MOCK_SUBJECT_ID)
                .order('created_at', { ascending: false });

            if (error) console.error("Error fetching discussions:", error);
            else setDiscussions(data);
            setLoading(false);
        };
        fetchDiscussions();
    }, []);

    if (loading) return <p className="text-center p-4">Memuat forum...</p>;

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Forum Diskusi: Jaringan Dasar</h1>
                {/* Nanti tombol ini akan membuka modal untuk buat diskusi baru */}
                <button className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700">
                    <PlusCircle size={20} /> Mulai Diskusi Baru
                </button>
            </div>
            <div className="space-y-4">
                <AnimatePresence>
                    {discussions.length > 0 ? discussions.map(d => (
                        <motion.div
                            key={d.id}
                            layout
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <Link to={`/diskusi/${d.id}`} className="block bg-white p-5 rounded-lg shadow-md hover:shadow-xl transition-shadow">
                                <div className="flex items-center gap-4">
                                    <img src={d.profiles.avatar_url || `https://ui-avatars.com/api/?name=${d.profiles.full_name}`} alt="avatar" className="w-10 h-10 rounded-full" />
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900">{d.title}</h3>
                                        <p className="text-sm text-gray-500">
                                            Dimulai oleh <span className="font-semibold">{d.profiles.full_name}</span> pada {new Date(d.created_at).toLocaleDateString('id-ID')}
                                        </p>
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    )) : (
                        <p className="text-center text-gray-500 py-10">Belum ada diskusi di forum ini. Jadilah yang pertama!</p>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}