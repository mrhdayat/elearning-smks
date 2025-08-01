import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { ShieldCheck, Users, Activity } from 'lucide-react';

export default function DashboardSuperadmin() {
    const [userCount, setUserCount] = useState(0);
    const [adminCount, setAdminCount] = useState(0);
    const [recentUsers, setRecentUsers] = useState([]);
    
    useEffect(() => {
        const fetchData = async () => {
            // Hitung total user
            const { count: totalUserCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
            setUserCount(totalUserCount || 0);

            // Hitung total admin
            const { count: totalAdminCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'admin');
            setAdminCount(totalAdminCount || 0);
            
            // Ambil user yang baru mendaftar
            const { data: recent } = await supabase.from('profiles').select('full_name, email, role, created_at').order('created_at', { ascending: false }).limit(5);
            setRecentUsers(recent || []);
        };
        fetchData();
    }, []);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Dashboard Superadmin</h1>
            
            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg shadow">
                    <div className="flex items-center gap-4">
                        <Users size={32} className="text-blue-500" />
                        <div>
                            <p className="text-sm text-gray-500">Total Pengguna</p>
                            <p className="text-2xl font-bold">{userCount}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <div className="flex items-center gap-4">
                        <ShieldCheck size={32} className="text-green-500" />
                        <div>
                            <p className="text-sm text-gray-500">Total Admin Sekolah</p>
                            <p className="text-2xl font-bold">{adminCount}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Activities */}
            <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2"><Activity /> Pengguna Terbaru</h3>
                <ul className="divide-y divide-gray-200">
                    {recentUsers.map(user => (
                        <li key={user.email} className="py-3 flex justify-between items-center">
                            <div>
                                <p className="font-medium">{user.full_name}</p>
                                <p className="text-sm text-gray-500">{user.email}</p>
                            </div>
                             <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'guru' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                                {user.role}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}