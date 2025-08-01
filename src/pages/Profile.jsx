import { useAuth } from '../context/AuthProvider';
import { supabase } from '../lib/supabaseClient';
import { useForm } from 'react-hook-form';

export default function Profile() {
    const { profile, user } = useAuth();
    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: {
            fullName: profile?.full_name || '',
            email: user?.email || '',
        },
    });

    const onSubmit = async (data) => {
        try {
            const { error } = await supabase
                .from('profiles')
                .update({ full_name: data.fullName })
                .eq('id', user.id);

            if (error) throw error;
            alert('Profil berhasil diperbarui!');
            window.location.reload(); // simple reload
        } catch (error) {
            alert('Gagal memperbarui profil: ' + error.message);
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-6">Profil Saya</h1>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Alamat Email</label>
                    <input
                        {...register('email')}
                        type="email"
                        disabled
                        className="mt-1 block w-full bg-gray-100 p-2 border rounded-md"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Nama Lengkap</label>
                    <input
                        {...register('fullName', { required: 'Nama lengkap tidak boleh kosong' })}
                        type="text"
                        className="mt-1 block w-full p-2 border rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                    {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Role</label>
                    <input
                        type="text"
                        value={profile?.role}
                        disabled
                        className="mt-1 block w-full bg-gray-100 p-2 border rounded-md capitalize"
                    />
                </div>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700">
                    Simpan Perubahan
                </button>
            </form>
        </div>
    );
}