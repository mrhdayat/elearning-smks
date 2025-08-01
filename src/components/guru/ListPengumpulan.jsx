import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Download, CheckCircle, Clock, XCircle } from 'lucide-react';

export default function ListPengumpulan({ submissions, onGradeSuccess }) {
    const [gradingStates, setGradingStates] = useState({});

    const handleGradeChange = (id, field, value) => {
        setGradingStates(prev => ({
            ...prev,
            [id]: { ...prev[id], [field]: value }
        }));
    };

    const handleSaveGrade = async (submission) => {
        const { id } = submission;
        const state = gradingStates[id];

        if (!state?.grade) {
            alert('Nilai tidak boleh kosong.');
            return;
        }

        const { error } = await supabase
            .from('submissions')
            .update({
                grade: state.grade,
                feedback: state.feedback || submission.feedback,
                status: 'dinilai'
            })
            .eq('id', id);

        if (error) {
            alert('Gagal menyimpan nilai: ' + error.message);
        } else {
            alert('Nilai berhasil disimpan!');
            onGradeSuccess(); // Panggil callback untuk refresh data
        }
    };

    const handleDownload = (filePath) => {
        const { data } = supabase.storage.from('submission_uploads').getPublicUrl(filePath);
        window.open(data.publicUrl, '_blank');
    };

    const getStatusChip = (status) => {
        const baseClasses = 'text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5';
        if (status === 'dinilai') {
            return <span className={`${baseClasses} bg-blue-100 text-blue-800`}><CheckCircle size={14} /> Dinilai</span>;
        }
        if (status === 'terlambat') {
            return <span className={`${baseClasses} bg-red-100 text-red-800`}><XCircle size={14} /> Terlambat</span>;
        }
        return <span className={`${baseClasses} bg-green-100 text-green-800`}><Clock size={14} /> Dikumpulkan</span>;
    };

    if (submissions.length === 0) {
        return <p className="text-center text-gray-500 py-6">Belum ada siswa yang mengumpulkan tugas ini.</p>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Siswa</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Waktu Kumpul</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">File</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nilai (0-100)</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Feedback</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {submissions.map((sub) => (
                        <tr key={sub.id}>
                            <td className="px-6 py-4 whitespace-nowrap">{sub.profiles.full_name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(sub.submitted_at).toLocaleString('id-ID')}</td>
                            <td className="px-6 py-4 whitespace-nowrap">{getStatusChip(sub.status)}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                {sub.submission_file_path ? (
                                    <button onClick={() => handleDownload(sub.submission_file_path)} className="text-blue-600 hover:underline flex items-center gap-1">
                                        <Download size={16} /> Unduh
                                    </button>
                                ) : (
                                    <span className="text-gray-400">-</span>
                                )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    defaultValue={sub.grade}
                                    onChange={(e) => handleGradeChange(sub.id, 'grade', e.target.value)}
                                    className="w-20 p-1 border rounded-md"
                                />
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <input
                                    type="text"
                                    placeholder="Beri feedback..."
                                    defaultValue={sub.feedback}
                                    onChange={(e) => handleGradeChange(sub.id, 'feedback', e.target.value)}
                                    className="w-full p-1 border rounded-md"
                                />
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <button onClick={() => handleSaveGrade(sub)} className="px-3 py-1 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-700">
                                    Simpan
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}