import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthProvider';
import { PlayCircle, CheckCircle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

export default function UjianSiswa() {
    const { user } = useAuth();
    const [exams, setExams] = useState([]);
    const [results, setResults] = useState(new Map());
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        if (!user) return;
        const fetchExamsAndResults = async () => {
            setLoading(true);
            // RLS otomatis memfilter ujian sesuai kelas siswa
            const { data: examData, error: examError } = await supabase
                .from('exams')
                .select('*, subjects(name)')
                .order('start_time', { ascending: false });

            // Ambil hasil ujian siswa ini
            const { data: resultData, error: resultError } = await supabase
                .from('exam_results')
                .select('*')
                .eq('student_id', user.id);

            if (examError) console.error(examError); else setExams(examData || []);
            if (resultError) console.error(resultError); else {
                setResults(new Map(resultData.map(r => [r.exam_id, r])));
            }
            setLoading(false);
        };
        fetchExamsAndResults();
    }, [user]);

    const getExamStatus = (exam) => {
        const now = new Date();
        const startTime = new Date(exam.start_time);
        const endTime = new Date(exam.end_time);

        if (results.has(exam.id)) return { text: "Selesai", color: "blue", icon: <CheckCircle size={18}/>, score: results.get(exam.id).score };
        if (now < startTime) return { text: "Akan Datang", color: "gray", icon: <Clock size={18}/> };
        if (now >= startTime && now <= endTime) return { text: "Mulai Kerjakan", color: "green", icon: <PlayCircle size={18}/> };
        return { text: "Berakhir", color: "red", icon: <Clock size={18}/> };
    };
    
    if(loading) return <p className="text-center p-4">Memuat daftar ujian...</p>

    return (
         <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Daftar Ujian</h1>
             <div className="space-y-4">
                {exams.length > 0 ? exams.map(exam => {
                    const status = getExamStatus(exam);
                    const canStart = status.text === "Mulai Kerjakan";
                    
                    return (
                        <motion.div 
                          key={exam.id}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="bg-white p-5 rounded-lg shadow-md flex justify-between items-center"
                        >
                            <div>
                                <h3 className="text-lg font-bold text-gray-800">{exam.title}</h3>
                                <p className="text-sm text-gray-600">{exam.subjects.name}</p>
                                <p className="text-xs text-gray-400 mt-2">
                                    Tersedia mulai: {new Date(exam.start_time).toLocaleString('id-ID')}
                                </p>
                            </div>
                            <div className="text-right">
                                {status.score !== undefined ? (
                                    <div className="text-center">
                                         <p className="text-sm text-gray-500">Nilai Anda</p>
                                         <p className="text-3xl font-bold text-blue-600">{status.score}</p>
                                    </div>
                                ) : (
                                    <Link 
                                      to={canStart ? `/siswa/ujian/${exam.id}` : '#'}
                                      className={`
                                        flex items-center gap-2 px-4 py-2 rounded-lg font-semibold
                                        ${status.color === 'green' && 'bg-green-500 text-white hover:bg-green-600'}
                                        ${status.color === 'gray' && 'bg-gray-200 text-gray-500 cursor-not-allowed'}
                                        ${status.color === 'red' && 'bg-red-200 text-red-600 cursor-not-allowed'}
                                      `}
                                      aria-disabled={!canStart}
                                    >
                                        {status.icon} {status.text}
                                    </Link>
                                )}
                            </div>
                        </motion.div>
                    )
                }) : (
                    <p className="text-center text-gray-500 mt-10">Belum ada ujian yang dijadwalkan.</p>
                )}
            </div>
         </div>
    );
}