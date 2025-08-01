import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { supabase } from '../lib/supabaseClient';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';

export default function Register() {
    const { register, handleSubmit, watch, formState: { isSubmitting } } = useForm();
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();
    const role = watch('role', 'siswa');

    const onSubmit = async (formData) => {
        setError('');
        setSuccess('');

        try {
            const { data, error: signUpError } = await supabase.auth.signUp({
                email: formData.email,
                password: formData.password,
                options: {
                    data: {
                        full_name: formData.full_name,
                        role: formData.role,
                        // Kita bisa tambahkan detail lain di sini
                        details: formData.role === 'siswa' ? { nisn: formData.nisn } : { nip: formData.nip }
                    }
                }
            });

            if (signUpError) throw signUpError;
            if (data) {
                setSuccess('Pendaftaran berhasil! Silakan cek email Anda untuk verifikasi sebelum login.');
                // Kita tidak langsung login, tapi minta verifikasi email dulu
            }

        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
            <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Daftar Akun Baru</h1>
                    <p className="text-gray-500 mt-2">Buat akun E-Learning Anda</p>
                </div>
                {success ? (
                    <div className="text-center p-4 bg-green-100 text-green-800 rounded-lg">
                        <p>{success}</p>
                        <Link to="/login" className="font-bold text-blue-600 hover:underline mt-4 block">Kembali ke Halaman Login</Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <input {...register('full_name', { required: true })} placeholder="Nama Lengkap" className="w-full p-3 border rounded-lg" />
                        <input {...register('email', { required: true })} type="email" placeholder="Email" className="w-full p-3 border rounded-lg" />
                        <input {...register('password', { required: true, minLength: 6 })} type="password" placeholder="Password (minimal 6 karakter)" className="w-full p-3 border rounded-lg" />
                        
                        <div>
                            <label className="text-sm font-medium text-gray-700">Saya mendaftar sebagai:</label>
                            <select {...register('role')} className="w-full mt-1 p-3 border rounded-lg">
                                <option value="siswa">Siswa</option>
                                <option value="guru">Guru</option>
                            </select>
                        </div>

                        {role === 'siswa' && <input {...register('nisn')} placeholder="NISN (Nomor Induk Siswa Nasional)" className="w-full p-3 border rounded-lg" />}
                        {role === 'guru' && <input {...register('nip')} placeholder="NIP (Nomor Induk Pegawai)" className="w-full p-3 border rounded-lg" />}

                        {error && <p className="text-red-500 text-sm">{error}</p>}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full flex justify-center items-center gap-2 bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-300"
                        >
                            <UserPlus size={20} />
                            {isSubmitting ? 'Memproses...' : 'Daftar'}
                        </button>
                    </form>
                )}
                 {!success && (
                    <p className="text-center text-sm text-gray-600 mt-6">
                        Sudah punya akun? <Link to="/login" className="font-medium text-blue-600 hover:underline">Masuk di sini</Link>
                    </p>
                )}
            </div>
        </div>
    );
}