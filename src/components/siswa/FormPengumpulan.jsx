import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthProvider';
import { UploadCloud, Send } from 'lucide-react';

export default function FormPengumpulan({ assignment, onSubmissionSuccess }) {
    const { user } = useAuth();
    const [file, setFile] = useState(null);
    const [submissionText, setSubmissionText] = useState('');
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file && !submissionText) {
            setError('Anda harus mengisi jawaban teks atau mengunggah file.');
            return;
        }
        setUploading(true);
        setError('');

        try {
            let filePath = null;
            if (file) {
                // 1. Upload file jika ada
                const fileExt = file.name.split('.').pop();
                const fileName = `${user.id}-${assignment.id}.${fileExt}`;
                const { error: uploadError } = await supabase.storage
                    .from('submission-uploads') // Pastikan bucket ini ada
                    .upload(fileName, file, { upsert: true });
                
                if (uploadError) throw uploadError;
                filePath = fileName;
            }

            // 2. Tentukan status
            const status = new Date() > new Date(assignment.deadline) ? 'terlambat' : 'dikumpulkan';

            // 3. Masukkan data ke tabel submissions
            const { error: insertError } = await supabase
                .from('submissions')
                .insert({
                    assignment_id: assignment.id,
                    student_id: user.id,
                    submission_text: submissionText,
                    submission_file_path: filePath,
                    status: status
                });
            
            if (insertError) throw insertError;

            alert('Tugas berhasil dikumpulkan!');
            onSubmissionSuccess(); // Refresh halaman detail

        } catch (error) {
            setError('Gagal mengumpulkan tugas: ' + error.message);
            console.error(error);
        } finally {
            setUploading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700">Jawaban Teks (Opsional)</label>
                <textarea
                    value={submissionText}
                    onChange={(e) => setSubmissionText(e.target.value)}
                    rows="4"
                    className="w-full mt-1 p-2 border rounded-md"
                    placeholder="Tulis jawaban Anda di sini..."
                />
            </div>

            <div>
                 <label className="block text-sm font-medium text-gray-700">Unggah File (Opsional)</label>
                 <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                     <div className="space-y-1 text-center">
                         <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                         <div className="flex text-sm text-gray-600">
                             <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
                                 <span>Pilih file</span>
                                 <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} />
                             </label>
                             <p className="pl-1">atau jatuhkan di sini</p>
                         </div>
                         {file && <p className="text-xs text-gray-500">{file.name}</p>}
                     </div>
                 </div>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
                type="submit"
                disabled={uploading}
                className="w-full flex justify-center items-center gap-2 bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-300"
            >
                <Send size={20} />
                {uploading ? 'Mengirim...' : 'Kumpulkan Tugas'}
            </button>
        </form>
    );
}