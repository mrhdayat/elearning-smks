import { Edit, Trash2, Paperclip, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import UploadFile from '../ui/UploadFile';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function CardMateri({ material, onEdit, onDelete }) {
    const [files, setFiles] = useState([]);

    const fetchFiles = async () => {
        const { data } = await supabase.from('material_files').select('*').eq('material_id', material.id);
        setFiles(data || []);
    };

    useEffect(() => {
        fetchFiles();
    }, [material.id]);

    const handleDownload = (filePath) => {
        const { data } = supabase.storage.from('material_uploads').getPublicUrl(filePath);
        window.open(data.publicUrl, '_blank');
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-md p-5 flex flex-col justify-between"
        >
            <div>
                <span className="text-xs font-semibold bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                    {material.subjects.name}
                </span>
                <h3 className="text-xl font-bold mt-3 text-gray-800">{material.title}</h3>
                <p className="text-gray-600 mt-2 text-sm line-clamp-3">{material.content || 'Tidak ada deskripsi.'}</p>
            </div>
            <div className="mt-4">
                <div className="border-t pt-4">
                    <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><Paperclip size={16}/> File Terlampir</h4>
                    {files.length > 0 ? (
                        <ul className="space-y-2">
                           {files.map(file => (
                               <li key={file.id} className="flex justify-between items-center text-sm p-2 bg-gray-50 rounded-md">
                                   <span>{file.file_name}</span>
                                   <button onClick={() => handleDownload(file.file_path)} className="p-1 hover:text-blue-600">
                                       <Download size={16} />
                                   </button>
                               </li>
                           ))}
                        </ul>
                    ) : <p className="text-xs text-gray-400">Belum ada file.</p>}
                     <UploadFile materialId={material.id} onUploadSuccess={fetchFiles} />
                </div>
            </div>
            <div className="flex justify-end gap-2 mt-4 border-t pt-4">
                <button onClick={onEdit} className="p-2 text-gray-500 hover:text-blue-600"><Edit size={18} /></button>
                <button onClick={onDelete} className="p-2 text-gray-500 hover:text-red-600"><Trash2 size={18} /></button>
            </div>
        </motion.div>
    );
}