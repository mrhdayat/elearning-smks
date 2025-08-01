import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';
import Navbar from '../ui/Navbar';

export default function AuthLayout() {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }

    if (!user) {
        return <Navigate to="/login" />;
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <Navbar />
            <main className="p-4 md:p-8">
                <Outlet /> {/* Ini akan merender halaman anak seperti Dashboard atau Profile */}
            </main>
        </div>
    );
}