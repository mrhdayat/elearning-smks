import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useForm } from 'react-hook-form';
import { PlusCircle, Edit, Trash2, X, Search } from 'lucide-react';

// --- KOMPONEN MODAL FORM USER ---
const FormUser = ({ user, onClose, onSuccess, classes }) => {
    const { register, handleSubmit, watch, formState: { isSubmitting } } = useForm({
        defaultValues: {
            role: user?.role || 'siswa',
            full_name: user?.full_name || '',
            email: user?.email || '',
            nisn: user?.students?.nisn || '',
            class_id: user?.students?.class_id || '',
            nip: user?.teachers?.nip || '',
        }
    });
    const role = watch('role');

    const onSubmit = async (formData) => {
        try {
            if (user) { // Mode Edit
                const { error } = await supabase.from('profiles').update({ full_name: formData.full_name }).eq('id', user.id);
                if (error) throw error;
            } else { // Mode Create
                const { data, error } = await supabase.functions.invoke('create-user', {
                    body: {
                        email: formData.email,
                        password: formData.password,
                        role: formData.role,
                        full_name: formData.full_name,
                        details: {
                            nisn: formData.nisn,
                            class_id: formData.class_id,
                            nip: formData.nip,
                        }
                    },
                });
                if (error || data.error) throw new Error(error?.message || data.error);
            }
            alert(`User berhasil ${user ? 'diperbarui' : 'dibuat'}!`);
            onSuccess();
        } catch (error) {
            alert('Gagal: ' + error.message);
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg w-full max-w-lg">
                 <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">{user ? 'Edit User' : 'Tambah User Baru'}</h2>
                    <button onClick={onClose}><X/></button>
                </div>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <select {...register('role')} className="w-full p-2 border rounded">
                        <option value="siswa">Siswa</option>
                        <option value="guru">Guru</option>
                    </select>
                    <input {...register('full_name', { required: true })} placeholder="Nama Lengkap" className="w-full p-2 border rounded" />
                    <input {...register('email', { required: true })} type="email" placeholder="Email" className="w-full p-2 border rounded" disabled={!!user} />
                    {!user && <input {...register('password', { required: true })} type="password" placeholder="Password" className="w-full p-2 border rounded" />}
                    
                    {role === 'siswa' && (
                        <>
                            <input {...register('nisn')} placeholder="NISN" className="w-full p-2 border rounded" />
                            <select {...register('class_id')} className="w-full p-2 border rounded">
                                <option value="">Pilih Kelas</option>
                                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </>
                    )}
                     {role === 'guru' && <input {...register('nip')} placeholder="NIP" className="w-full p-2 border rounded" />}

                     <div className="flex justify-end gap-3 pt-3 border-t">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Batal</button>
                        <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white rounded">Simpan</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// --- KOMPONEN UTAMA HALAMAN MANAJEMEN USER ---
export default function ManajemenUser() {
    const [users, setUsers] = useState([]);
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchUsers = async () => {
        setLoading(true);
        // Ambil semua profil, beserta data spesifik dari tabel students dan teachers
        const { data, error } = await supabase
            .from('profiles')
            .select('*, students(nisn, class_id), teachers(nip), classes(name)')
            .in('role', ['siswa', 'guru']);
        
        if (error) console.error("Error fetching users:", error);
        else setUsers(data || []);
        setLoading(false);
    };

    const fetchClasses = async () => {
        const { data } = await supabase.from('classes').select('*');
        setClasses(data || []);
    };

    useEffect(() => {
        fetchUsers();
        fetchClasses();
    }, []);

    const handleDelete = async (userId) => {
        if (window.confirm('Yakin ingin menghapus user ini secara permanen?')) {
            const { error } = await supabase.functions.invoke('delete-user', { body: { user_id: userId } });
            if (error) alert('Gagal menghapus: ' + error.message);
            else {
                alert('User berhasil dihapus.');
                fetchUsers();
            }
        }
    };
    
    const filteredUsers = users.filter(u => 
        u.full_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
             <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Manajemen Pengguna</h1>
                <button onClick={() => { setSelectedUser(null); setShowModal(true); }} className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg">
                    <PlusCircle size={20} /> Tambah User Baru
                </button>
            </div>
            
            <div className="mb-4 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input 
                    type="text" 
                    placeholder="Cari nama atau email..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full p-2 pl-10 border rounded-lg"
                />
            </div>

            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Detail</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {filteredUsers.map(user => (
                            <tr key={user.id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="font-medium text-gray-900">{user.full_name}</div>
                                    <div className="text-sm text-gray-500">{user.email}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'guru' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {user.role === 'siswa' ? `Kelas: ${user.classes?.name || 'N/A'}` : `NIP: ${user.teachers?.nip || 'N/A'}`}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button onClick={() => { setSelectedUser(user); setShowModal(true); }} className="text-indigo-600 hover:text-indigo-900 mr-4">Edit</button>
                                    <button onClick={() => handleDelete(user.id)} className="text-red-600 hover:text-red-900">Hapus</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && <FormUser user={selectedUser} onClose={() => setShowModal(false)} onSuccess={() => { setShowModal(false); fetchUsers(); }} classes={classes} />}
        </div>
    );
}