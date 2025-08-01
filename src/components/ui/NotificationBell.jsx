import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthProvider';
import { Bell, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

export default function NotificationBell() {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (!user) return;

        // Ambil data notifikasi awal
        const fetchNotifications = async () => {
            const { data, error } = await supabase
                .from('notifications')
                .select('*', { count: 'exact' })
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
                .limit(10);
            
            if (!error) {
                setNotifications(data);
                const unread = data.filter(n => !n.is_read).length;
                setUnreadCount(unread);
            }
        };

        fetchNotifications();

        // Berlangganan ke notifikasi baru secara real-time
        const channel = supabase
            .channel(`notifications:${user.id}`)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` },
                (payload) => {
                    setNotifications(current => [payload.new, ...current]);
                    setUnreadCount(current => current + 1);
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [user]);

    const handleOpen = async () => {
        setIsOpen(!isOpen);
        if (!isOpen && unreadCount > 0) {
            // Tandai semua sebagai sudah dibaca
            setUnreadCount(0);
            const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id);
            await supabase.from('notifications').update({ is_read: true }).in('id', unreadIds);
        }
    };

    return (
        <div className="relative">
            <button onClick={handleOpen} className="relative p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition">
                <Bell className="text-gray-600" />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 flex h-5 w-5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-5 w-5 bg-red-500 text-white text-xs items-center justify-center">{unreadCount}</span>
                    </span>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl z-20 border"
                    >
                        <div className="p-3 font-semibold border-b">Notifikasi</div>
                        <div className="max-h-96 overflow-y-auto">
                            {notifications.length > 0 ? notifications.map(notif => (
                                <Link to={notif.link || '#'} key={notif.id} onClick={() => setIsOpen(false)} className="block p-3 hover:bg-gray-50 border-b">
                                    <p className="text-sm text-gray-800">{notif.message}</p>
                                    <p className="text-xs text-gray-400 mt-1">{new Date(notif.created_at).toLocaleString('id-ID')}</p>
                                </Link>
                            )) : (
                                <p className="text-center text-gray-500 p-6">Tidak ada notifikasi.</p>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}