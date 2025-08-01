import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { ArrowLeft, BookOpen, Clock, Users } from 'lucide-react';
import ListPengumpulan from '../../components/guru/ListPengumpulan';

export default function DetailTugasGuru() {
    const { id } = useParams();
    const [assignment, setAssignment] = useState(null);
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);

        // 1. Ambil detail tugas
        const { data: assignmentData, error: assignmentError } = await supabase
            .from('assignments')
            .select('*, subjects(name), classes(name)')
            .eq('id', id)
            .single();
        
        if (assignmentError) {
            console.error('Error fetching assignment:', assignmentError);
            setLoading(false);
            return;
        }
        setAssignment(assignmentData);

        // 2. Ambil semua data pengumpulan untuk tugas ini
        const { data: submissionsData, error: submissionsError } = await supabase
            .from('submissions')
            .select('*, profiles(full_name)') // Join dengan profiles untuk dapat nama siswa
            .eq('assignment_id', id)
            .order('submitted_at', { ascending: true });

        if (submissionsError) {
            console.error('Error fetching submissions:', submissionsError);
        } else {
            setSubmissions(submissionsData);
        }
        
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [id]);
    
    // Fungsi callback untuk refresh data setelah menilai
    const handleGradeSuccess = () => {
        fetchData(); 
    }

    if (loading) {
        return <div className="text-center p-10">Memuat detail tugas...</div>;
    }

    if (!assignment) {
        return <div className="text-center p-10">Tugas tidak ditemukan.</div>;
    }
    
    const deadline = new Date(assignment.deadline);

    return (
        <div className="max-w-7xl mx-auto">
            <Link to="/guru/tugas" className="flex items-center gap-2 text-blue-600 hover:underline mb-4">
                <ArrowLeft size={18} />
                Kembali ke Daftar Tugas
            </Link>

            {/* Header Detail Tugas */}
            <div className="bg-white p-6 rounded-lg shadow-md mb-6">
                <h1 className="text-3xl font-bold text-gray-800">{assignment.title}</h1>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-gray-500 mt-3">
                    <span className="flex items-center gap-1.5"><BookOpen size={16} /> {assignment.subjects.name}</span>
                    <span className="flex items-center gap-1.5"><Users size={16} /> Kelas {assignment.classes.name}</span>
                    <span className="flex items-center gap-1.5"><Clock size={16} /> Deadline: {deadline.toLocaleString('id-ID')}</span>
                </div>
                <p className="text-gray-700 mt-4">{assignment.description}</p>
            </div>

            {/* Daftar Pengumpulan Siswa */}
            <div className="bg-white p-6 rounded-lg shadow-md">
                 <h2 className="text-2xl font-bold text-gray-800 mb-4">Daftar Pengumpulan</h2>
                 <ListPengumpulan submissions={submissions} onGradeSuccess={handleGradeSuccess} />
            </div>
        </div>
    );
}