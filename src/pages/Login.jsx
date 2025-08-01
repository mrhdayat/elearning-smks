import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { LogIn } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            console.log('Attempting login with email:', email.trim());
            
            // Coba login
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password,
            });

            console.log('Login response:', { data, error });

            if (error) {
                console.error('Login error:', error);
                // Handle specific error messages
                if (error.message.includes('Invalid login credentials')) {
                    setError('Email atau password salah. Silakan periksa kembali.');
                } else if (error.message.includes('Email not confirmed')) {
                    setError('Email belum dikonfirmasi. Silakan periksa email Anda.');
                } else if (error.message.includes('Too many requests')) {
                    setError('Terlalu banyak percobaan login. Silakan tunggu beberapa menit.');
                } else if (error.message.includes('Network request failed')) {
                    setError('Gagal terhubung ke server. Periksa koneksi internet Anda.');
                } else {
                    setError(error.message);
                }
                setLoading(false);
                return;
            }

            // Login berhasil
            console.log('Login successful, user:', data.user);
            
            // Tunggu auth state change event
            let authStateChanged = false;
            const timeout = setTimeout(() => {
                if (!authStateChanged) {
                    console.log('Auth state change timeout, navigating anyway');
                    navigate('/dashboard');
                    setLoading(false);
                }
            }, 3000);

            // Listen untuk auth state change
            const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
                console.log('Auth state changed during login:', event, session?.user?.id);
                if (event === 'SIGNED_IN' && session?.user) {
                    authStateChanged = true;
                    clearTimeout(timeout);
                    console.log('Navigating to dashboard');
                    navigate('/dashboard');
                    setLoading(false);
                    authListener.subscription.unsubscribe();
                }
            });

        } catch (error) {
            console.error('Login error:', error);
            if (error.name === 'AbortError' || error.message.includes('timeout')) {
                setError('Koneksi timeout. Periksa koneksi internet Anda dan coba lagi.');
            } else if (error.message.includes('fetch')) {
                setError('Gagal terhubung ke server. Periksa koneksi internet Anda.');
            } else {
                setError('Terjadi kesalahan. Silakan coba lagi.');
            }
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center">
            <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">E-Learning SMKS Muhammadiyah Satui</h1>
                    <p className="text-gray-500 mt-2">Silakan masuk untuk melanjutkan</p>
                </div>
                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="text-sm font-medium text-gray-700">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full mt-1 p-3 border rounded-lg focus:ring-blue-500 focus:border-blue-500"
                            placeholder="anda@email.com"
                            required
                        />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-700">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full mt-1 p-3 border rounded-lg focus:ring-blue-500 focus:border-blue-500"
                            placeholder="••••••••"
                            required
                        />
                        <p className="text-center text-sm text-gray-600 mt-6">
    Belum punya akun? <Link to="/register" className="font-medium text-blue-600 hover:underline">Daftar di sini</Link>
</p>
                    </div>
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex justify-center items-center gap-2 bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-300"
                    >
                        <LogIn size={20} />
                        {loading ? 'Memproses...' : 'Masuk'}
                    </button>
                </form>
            </div>
        </div>
    );
}
