import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthProvider';

// Layouts
import AuthLayout from './components/layout/AuthLayout';
import RoleBasedLayout from './components/layout/RoleBasedLayout';

// General Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';

// Shared Pages (All Roles)
import JadwalPelajaran from './pages/shared/JadwalPelajaran';
import ForumDiskusi from './pages/shared/ForumDiskusi';
import DetailDiskusi from './pages/shared/DetailDiskusi';

// Guru Pages
import MateriSaya from './pages/guru/MateriSaya';
import TugasGuru from './pages/guru/TugasGuru';
import DetailTugasGuru from './pages/guru/DetailTugasGuru';
import UjianGuru from './pages/guru/UjianGuru';
import BuatUjian from './pages/guru/BuatUjian';

// Siswa Pages
import TugasSiswa from './pages/siswa/TugasSiswa';
import DetailTugasSiswa from './pages/siswa/DetailTugasSiswa';
import UjianSiswa from './pages/siswa/UjianSiswa';
import RuangUjian from './pages/siswa/RuangUjian';
import RaporDigital from './pages/siswa/RaporDigital';

// Admin Pages
import ManajemenUser from './pages/admin/ManajemenUser';

// Superadmin Pages
import DashboardKepsek from './pages/kepsek/DashboardKepsek'; // Assuming this is for superadmin now
import DashboardSuperadmin from './pages/superadmin/DashboardSuperadmin';


function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Protected Routes (Requires Login) */}
                    <Route element={<AuthLayout />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/jadwal" element={<JadwalPelajaran />} />
                        <Route path="/forum" element={<ForumDiskusi />} />
                        <Route path="/diskusi/:id" element={<DetailDiskusi />} />

                        {/* Guru Routes */}
                        <Route element={<RoleBasedLayout allowedRoles={['guru']} />}>
                           <Route path="/guru/materi" element={<MateriSaya />} />
                           <Route path="/guru/tugas" element={<TugasGuru />} />
                           <Route path="/guru/tugas/:id" element={<DetailTugasGuru />} />
                           <Route path="/guru/ujian" element={<UjianGuru />} />
                           <Route path="/guru/ujian/buat" element={<BuatUjian />} />
                        </Route>

                        {/* Siswa Routes */}
                        <Route element={<RoleBasedLayout allowedRoles={['siswa']} />}>
                           <Route path="/siswa/tugas" element={<TugasSiswa />} />
                           <Route path="/siswa/tugas/:id" element={<DetailTugasSiswa />} />
                           <Route path="/siswa/ujian" element={<UjianSiswa />} />
                           <Route path="/siswa/ujian/:id" element={<RuangUjian />} />
                           <Route path="/siswa/rapor" element={<RaporDigital />} />
                        </Route>

                        {/* Admin Sekolah Routes */}
                        <Route element={<RoleBasedLayout allowedRoles={['admin']} />}>
                            <Route path="/admin/manajemen-user" element={<ManajemenUser />} />
                        </Route>

                        {/* Superadmin / Kepala Sekolah Routes */}
                        <Route element={<RoleBasedLayout allowedRoles={['superadmin', 'kepala_sekolah']} />}>
                            <Route path="/superadmin/dashboard" element={<DashboardSuperadmin />} />
                            {/* Jika DashboardKepsek berbeda, tambahkan di sini */}
                            <Route path="/kepala-sekolah/dashboard" element={<DashboardKepsek />} />
                        </Route>
                    </Route>

                    {/* Fallback Route: Redirect any unknown paths to the landing page */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
