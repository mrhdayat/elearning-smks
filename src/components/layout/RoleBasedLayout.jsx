import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';

// Component ini membungkus halaman yang hanya boleh diakses oleh role tertentu
export default function RoleBasedLayout({ allowedRoles }) {
    const { profile, loading } = useAuth();

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Memuat data pengguna...</div>;
    }

    if (!profile || !allowedRoles.includes(profile.role)) {
        // Jika role tidak diizinkan, arahkan ke halaman dashboard (atau halaman 'unauthorized')
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}