import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { UploadCloud } from 'lucide-react';

export default function UploadFile({ materialId, onUploadSuccess }) {
    const [uploading, setUploading] = useState(false);

    const handleUpload = async (event) => {
        try {
            setUploading(true);
            const file = event.target.files[0];
            if (!file) throw new Error("Anda belum memilih file.");

            const fileExt = file.name.split('.').pop();
            const fileName = `${materialId}-${Date.now()}.${fileExt}`;
            const filePath = `${fileName}`;

            // Upload ke Supabase Storage
            let { error: uploadError } = await supabase.storage
                .from('material-uploads')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            // Simpan record ke tabel material_files
            const { error: insertError } = await supabase.from('material_files').insert({
                material_id: materialId,
                file_name: file.name,
                file_path: filePath,
                file_type: file.type,
                file_size: file.size,
            });

            if (insertError) throw insertError;

            alert('File berhasil diunggah!');
            onUploadSuccess(); // Callback untuk refresh daftar file

        } catch (error) {
            alert('Gagal mengunggah file: ' + error.message);
        } finally {
            setUploading(false);
            event.target.value = null; // Reset input file
        }
    };

    return (
        <div className="mt-4">
            <label className="flex items-center justify-center w-full px-4 py-2 text-sm text-blue-600 border-2 border-dashed border-blue-300 rounded-lg cursor-pointer hover:bg-blue-50 transition-colors">
                <UploadCloud size={16} className="mr-2"/>
                <span>{uploading ? 'Mengunggah...' : 'Pilih atau Jatuhkan File Di Sini'}</span>
                <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
            </label>
        </div>
    );
}