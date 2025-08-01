import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthProvider';
import { PlusCircle } from 'lucide-react';
import CardMateri from '../../components/guru/CardMateri';
import FormMateri from '../../components/guru/FormMateri';

export default function MateriSaya() {
    const { user } = useAuth();
    const [materials, setMaterials] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedMaterial, setSelectedMaterial] = useState(null);

    const fetchMaterials = async () => {
        setLoading(true);
        // RLS memastikan hanya materi milik guru ini yang terambil
        const { data, error } = await supabase
            .from('materials')
            .select('*, subjects(id, name)')
            .order('created_at', { ascending: false });

        if (!error) setMaterials(data);
        setLoading(false);
    };

    const fetchSubjects = async () => {
        const { data, error } = await supabase.from('subjects').select('*');
        if (!error) setSubjects(data);
    };

    useEffect(() => {
        fetchMaterials();
        fetchSubjects();
    }, []);

    const handleSuccess = () => {
        setShowModal(false);
        setSelectedMaterial(null);
        fetchMaterials(); // Muat ulang data setelah berhasil
    };

    const handleEdit = (material) => {
        setSelectedMaterial(material);
        setShowModal(true);
    };

    const handleDelete = async (materialId) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus materi ini?')) {
            const { error } = await supabase.from('materials').delete().eq('id', materialId);
            if (error) {
                alert('Gagal menghapus materi: ' + error.message);
            } else {
                alert('Materi berhasil dihapus.');
                fetchMaterials();
            }
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Manajemen Materi</h1>
                <button
                    onClick={() => {
                        setSelectedMaterial(null);
                        setShowModal(true);
                    }}
                    className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <PlusCircle size={20} />
                    Tambah Materi
                </button>
            </div>

            {loading ? (
                <p>Memuat materi...</p>
            ) : materials.length === 0 ? (
                <p className="text-center text-gray-500 mt-10">Anda belum memiliki materi. Silakan tambahkan.</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {materials.map((material) => (
                        <CardMateri
                            key={material.id}
                            material={material}
                            onEdit={() => handleEdit(material)}
                            onDelete={() => handleDelete(material.id)}
                        />
                    ))}
                </div>
            )}

            {showModal && (
                <FormMateri
                    material={selectedMaterial}
                    subjects={subjects}
                    onClose={() => setShowModal(false)}
                    onSuccess={handleSuccess}
                />
            )}
        </div>
    );
}