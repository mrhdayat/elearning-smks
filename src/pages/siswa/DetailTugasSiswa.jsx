import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthProvider';
import { ArrowLeft, BookOpen, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import FormPengumpulan from '../../components/siswa/FormPengumpulan';

export default function DetailTugasSiswa() {
    const { id: assignmentId } = useParams();
    const { user } = useAuth();
    const [assignment, setAssignment] = useState(null);
    const [submission, setSubmission] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        if (!user || !assignmentId) return;
        setLoading(true);

        const { data: assnData, error: assnError } = await supabase
            .from('assignments').select('*, subjects(name)').eq('id', assignmentId).single();
        
        const { data: subData, error: subError } = await supabase
            .from('submissions').select('*').eq('assignment_id', assignmentId).eq('student_id', user.id).single();
        
        if (assnError) console.error(assnError); else setAssignment(assnData);
        if (subError) console.log("No submission yet"); else setSubmission(subData);

        setLoading(false);
    }

    useEffect(() => {
        fetchData();
    }, [assignmentId, user]);

    if (loading) return <p className="text-center p-10">Memuat...</p>;
    if (!assignment) return <p className="text-center p-10">Tugas tidak ditemukan.</p>;

    const deadline = new Date(assignment.deadline);
    const isDeadlinePassed = new Date() > deadline;

    return (
        <div className="max-w-4xl mx-auto">
             <Link to="/siswa/tugas" className="flex items-center gap-2 text-blue-600 hover:underline mb-4">
                <ArrowLeft size={18} />
                Kembali ke Daftar Tugas
            </Link>

            {/* Detail Tugas */}
            <div className="bg-white p-6 rounded-lg shadow-md mb-6">
                <h1 className="text-3xl font-bold text-gray-800">{assignment.title}</h1>
                <div className="flex items-center gap-6 text-gray-500 mt-3">
                    <span className="flex items-center gap-1.5"><BookOpen size={16} /> {assignment.subjects.name}</span>
                    <span className="flex items-center gap-1.5"><Clock size={16} /> Deadline: {deadline.toLocaleString('id-ID')}</span>
                </div>
                <p className="text-gray-700 mt-4">{assignment.description}</p>
            </div>
            
            {/* Area Pengumpulan */}
            <div className="bg-white p-6 rounded-lg shadow-md">
                {submission ? (
                    // Tampilan jika sudah mengumpulkan
                    <div>
                        <h2 className="text-2xl font-bold text-green-600 flex items-center gap-2 mb-4">
                            <CheckCircle /> Anda Sudah Mengumpulkan
                        </h2>
                        <p><strong>Waktu Kumpul:</strong> {new Date(submission.submitted_at).toLocaleString('id-ID')}</p>
                        <p><strong>Status:</strong> <span className="font-semibold capitalize">{submission.status}</span></p>
                        {submission.grade && <p><strong>Nilai:</strong> <span className="text-2xl font-bold text-blue-600">{submission.grade}</span></p>}
                        {submission.feedback && <p><strong>Feedback Guru:</strong> "{submission.feedback}"</p>}
                    </div>
                ) : isDeadlinePassed ? (
                    // Tampilan jika deadline lewat dan belum mengumpulkan
                    <div className="text-center text-red-600 bg-red-50 p-4 rounded-lg">
                        <AlertTriangle className="mx-auto mb-2" size={32} />
                        <h2 className="text-xl font-bold">Waktu Habis!</h2>
                        <p>Anda tidak bisa mengumpulkan tugas ini karena sudah melewati deadline.</p>
                    </div>
                ) : (
                    // Tampilan Form Pengumpulan jika belum dan waktu masih ada
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">Kumpulkan Tugas</h2>
                        <FormPengumpulan assignment={assignment} onSubmissionSuccess={fetchData} />
                    </div>
                )}
            </div>
        </div>
    );
}