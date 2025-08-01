import { useAuth } from '../context/AuthProvider';

export default function Dashboard() {
    const { profile } = useAuth();
    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
            <p className="mt-2 text-gray-600">Anda masuk sebagai role: <span className="font-semibold capitalize text-blue-600">{profile?.role}</span></p>
            <div className="mt-6">
                {/* Di sini nanti kita akan letakkan komponen-komponen utama seperti jadwal, tugas, dll. */}
                <p>Konten dashboard akan muncul di sini.</p>
            </div>
        </div>
    );
}