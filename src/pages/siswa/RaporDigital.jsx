import { useEffect, useState, useRef } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthProvider';
import { Printer, CheckCircle, XCircle } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function RaporDigital() {
    const { user, profile } = useAuth();
    const [grades, setGrades] = useState([]);
    const [loading, setLoading] = useState(true);
    const pdfRef = useRef();

    useEffect(() => {
        if (!user) return;

        const fetchGrades = async () => {
            setLoading(true);
            // Panggil fungsi RPC dengan ID siswa yang sedang login
            const { data, error } = await supabase.rpc('get_student_grade_recap', {
                p_student_id: user.id
            });

            if (error) {
                console.error("Gagal mengambil rekap nilai:", error);
            } else {
                setGrades(data);
            }
            setLoading(false);
        };

        fetchGrades();
    }, [user]);

    const handleCetakPDF = () => {
        const input = pdfRef.current;
        html2canvas(input, { scale: 2 }).then((canvas) => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
            const imgX = (pdfWidth - imgWidth * ratio) / 2;
            const imgY = 15; // margin top
            
            pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
            pdf.save(`Rapor_${profile?.full_name}.pdf`);
        });
    };

    if (loading) {
        return <div className="text-center p-10">Memuat rekap nilai...</div>;
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Rapor Digital</h1>
                <button
                    onClick={handleCetakPDF}
                    className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                    <Printer size={20} />
                    Cetak ke PDF
                </button>
            </div>

            <div ref={pdfRef} className="bg-white p-8 rounded-lg shadow-lg">
                <div className="text-center border-b pb-4 mb-6">
                    <h2 className="text-2xl font-bold">Laporan Hasil Belajar</h2>
                    <p className="text-lg">SMKS Muhammadiyah Satui</p>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div>
                        <p className="text-sm text-gray-500">Nama Siswa</p>
                        <p className="font-semibold">{profile?.full_name}</p>
                    </div>
                     <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="font-semibold">{user?.email}</p>
                    </div>
                </div>

                <table className="w-full text-left">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-3">No.</th>
                            <th className="p-3">Mata Pelajaran</th>
                            <th className="p-3 text-center">Rata-rata Nilai</th>
                            <th className="p-3 text-center">KKM</th>
                            <th className="p-3">Keterangan</th>
                        </tr>
                    </thead>
                    <tbody>
                        {grades.map((grade, index) => (
                            <tr key={grade.subject_id} className="border-b">
                                <td className="p-3">{index + 1}</td>
                                <td className="p-3 font-semibold">{grade.subject_name}</td>
                                <td className="p-3 text-center font-bold text-xl">{grade.average_score}</td>
                                <td className="p-3 text-center">{grade.kkm}</td>
                                <td className="p-3">
                                    {grade.status === 'Tuntas' ? (
                                        <span className="flex items-center gap-2 text-green-600 font-semibold">
                                            <CheckCircle size={18} /> Tuntas
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-2 text-red-600 font-semibold">
                                            <XCircle size={18} /> Belum Tuntas
                                        </span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 <div className="mt-8 text-xs text-gray-400 text-center">
                    Laporan ini dicetak secara digital dari Sistem E-Learning SMKS Muhammadiyah Satui pada {new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}.
                </div>
            </div>
        </div>
    );
}