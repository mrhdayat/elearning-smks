import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthProvider';
import CardTugas from '../../components/shared/CardTugas';
import { motion, AnimatePresence } from 'framer-motion';

export default function TugasSiswa() {
    const { user } = useAuth();
    const [tugasBaru, setTugasBaru] = useState([]);
    const [tugasSelesai, setTugasSelesai] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTugasSiswa = async () => {
            if (!user) return;
            setLoading(true);

            // RLS akan otomatis memfilter tugas sesuai kelas siswa
            const { data: assignments, error: assignmentError } = await supabase
                .from('assignments')
                .select('*, subjects(name), classes(name)');

            // Ambil SEMUA submission milik siswa ini
            const { data: submissions, error: submissionError } = await supabase
                .from('submissions')
                .select('assignment_id, status')
                .eq('student_id', user.id);
            
            if (assignmentError || submissionError) {
                console.error("Error fetching data", assignmentError || submissionError);
                setLoading(false);
                return;
            }

            const submissionMap = new Map(submissions.map(s => [s.assignment_id, s.status]));

            const baru = [];
            const selesai = [];

            for (const assignment of assignments) {
                if (submissionMap.has(assignment.id)) {
                    // Tambahkan status ke data tugas agar bisa dibaca CardTugas (opsional)
                    assignment.status = submissionMap.get(assignment.id);
                    selesai.push(assignment);
                } else {
                    baru.push(assignment);
                }
            }

            setTugasBaru(baru);
            setTugasSelesai(selesai);
            setLoading(false);
        };

        fetchTugasSiswa();
    }, [user]);

    if (loading) {
        return <p className="text-center p-10">Memuat daftar tugas...</p>
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Daftar Tugas Saya</h1>

            <section>
                <h2 className="text-xl font-semibold text-gray-700 mb-4">Tugas Baru</h2>
                {tugasBaru.length > 0 ? (
                    <motion.div layout className="space-y-4">
                        <AnimatePresence>
                            {tugasBaru.map(tugas => <CardTugas key={tugas.id} data={tugas} role="siswa" />)}
                        </AnimatePresence>
                    </motion.div>
                ) : (
                    <p className="text-gray-500">Hore! Tidak ada tugas baru saat ini.</p>
                )}
            </section>
            
            <section className="mt-10">
                <h2 className="text-xl font-semibold text-gray-700 mb-4">Tugas Selesai</h2>
                 {tugasSelesai.length > 0 ? (
                    <motion.div layout className="space-y-4">
                        <AnimatePresence>
                           {tugasSelesai.map(tugas => <CardTugas key={tugas.id} data={tugas} role="siswa" />)}
                        </AnimatePresence>
                    </motion.div>
                ) : (
                    <p className="text-gray-500">Anda belum mengerjakan tugas apapun.</p>
                )}
            </section>
        </div>
    );
}