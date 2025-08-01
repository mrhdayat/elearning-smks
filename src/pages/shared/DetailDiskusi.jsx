import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { ArrowLeft } from 'lucide-react';
import FormBalasan from '../../components/shared/FormBalasan';
import { AnimatePresence, motion } from 'framer-motion';

export default function DetailDiskusi() {
    const { id: discussionId } = useParams();
    const [discussion, setDiscussion] = useState(null);
    const [replies, setReplies] = useState([]);
    const [loading, setLoading] = useState(true);
    const endOfMessagesRef = useRef(null);

    useEffect(() => {
        // Fungsi untuk mengambil data awal
        const fetchInitialData = async () => {
            setLoading(true);
            const { data: discussionData } = await supabase.from('discussions').select('*, profiles(*)').eq('id', discussionId).single();
            const { data: repliesData } = await supabase.from('discussion_replies').select('*, profiles(*)').eq('discussion_id', discussionId).order('created_at', { ascending: true });
            
            setDiscussion(discussionData);
            setReplies(repliesData || []);
            setLoading(false);
        };

        fetchInitialData();

        // Langganan (subscribe) ke channel real-time untuk balasan baru
        const channel = supabase.channel(`discussion:${discussionId}`)
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'discussion_replies', filter: `discussion_id=eq.${discussionId}` },
                async (payload) => {
                    // Saat ada balasan baru, ambil data lengkapnya (termasuk profil)
                    const { data: newReply } = await supabase.from('discussion_replies').select('*, profiles(*)').eq('id', payload.new.id).single();
                    if (newReply) {
                        setReplies(currentReplies => [...currentReplies, newReply]);
                    }
                }
            )
            .subscribe();

        // Cleanup: berhenti berlangganan saat komponen di-unmount
        return () => {
            supabase.removeChannel(channel);
        };
    }, [discussionId]);

    // Auto-scroll ke balasan terbaru
    useEffect(() => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [replies]);

    if (loading) return <p className="text-center p-10">Memuat diskusi...</p>;
    if (!discussion) return <p className="text-center p-10">Diskusi tidak ditemukan.</p>;

    return (
        <div className="max-w-4xl mx-auto">
            <Link to="/forum" className="flex items-center gap-2 text-blue-600 hover:underline mb-4">
                <ArrowLeft size={18} /> Kembali ke Forum
            </Link>

            {/* Topik Utama */}
            <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
                <h1 className="text-3xl font-bold text-gray-900">{discussion.title}</h1>
                <p className="text-sm text-gray-500 mt-1">Oleh {discussion.profiles.full_name} - {new Date(discussion.created_at).toLocaleString('id-ID')}</p>
                <p className="text-gray-700 mt-4 whitespace-pre-wrap">{discussion.content}</p>
            </div>

            {/* Daftar Balasan */}
            <div className="space-y-4">
                <AnimatePresence>
                    {replies.map(reply => (
                        <motion.div
                            key={reply.id}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-start gap-4"
                        >
                            <img src={reply.profiles.avatar_url || `https://ui-avatars.com/api/?name=${reply.profiles.full_name}`} alt="avatar" className="w-10 h-10 rounded-full mt-1" />
                            <div className="flex-1 bg-white p-4 rounded-lg shadow">
                                <div className="flex justify-between items-center">
                                    <p className="font-semibold text-gray-800">{reply.profiles.full_name}</p>
                                    <p className="text-xs text-gray-400">{new Date(reply.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>
                                </div>
                                <p className="text-gray-700 mt-1">{reply.content}</p>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
                <div ref={endOfMessagesRef} />
            </div>

            {/* Form untuk mengirim balasan */}
            <FormBalasan discussionId={discussionId} />
        </div>
    );
}