import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { PlusCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CardTugas from '../../components/shared/CardTugas';
import FormTugas from '../../components/guru/FormTugas';

export default function TugasGuru() {
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    const fetchAssignments = async () => {
        setLoading(true);
        // RLS memastikan hanya tugas milik guru ini yang terambil
        const { data, error } = await supabase
            .from('assignments')
            .select('*, subjects(name), classes(name)')
            .order('created_at', { ascending: false });

        if (!error) setAssignments(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchAssignments();
    }, []);

    const handleSuccess = () => {
        setShowModal(false);
        fetchAssignments();
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Manajemen Tugas</h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <PlusCircle size={20} />
                    Buat Tugas Baru
                </button>
            </div>

            {loading ? <p>Memuat tugas...</p> : (
                <motion.div layout className="space-y-4">
                    <AnimatePresence>
                        {assignments.length > 0 ? (
                            assignments.map((assignment) => (
                                <CardTugas key={assignment.id} data={assignment} role="guru" />
                            ))
                        ) : (
                            <p className="text-center text-gray-500 mt-10">Belum ada tugas yang dibuat.</p>
                        )}
                    </AnimatePresence>
                </motion.div>
            )}

            <AnimatePresence>
                {showModal && <FormTugas onClose={() => setShowModal(false)} onSuccess={handleSuccess} />}
            </AnimatePresence>
        </div>
    );
}