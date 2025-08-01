import { useForm } from 'react-hook-form';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthProvider';
import { X } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FormMateri({ material, subjects, onClose, onSuccess }) {
    const { user } = useAuth();
    const { register, handleSubmit, formState: { isSubmitting } } = useForm({
        defaultValues: {
            title: material?.title || '',
            content: material?.content || '',
            subject_id: material?.subject_id || '',
        },
    });

    const onSubmit = async (data) => {
        try {
            let error;
            if (material) {
                // Update
                ({ error } = await supabase
                    .from('materials')
                    .update({ ...data, updated_at: new Date() })
                    .eq('id', material.id));
            } else {
                // Create
                ({ error } = await supabase
                    .from('materials')
                    .insert([{ ...data, teacher_id: user.id }]));
            }

            if (error) throw error;
            alert(`Materi berhasil ${material ? 'diperbarui' : 'ditambahkan'}!`);
            onSuccess();
        } catch (error) {
            alert('Terjadi kesalahan: ' + error.message);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white rounded-lg shadow-xl p-8 w-full max-w-2xl"
            >
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold">{material ? 'Edit Materi' : 'Tambah Materi Baru'}</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200">
                        <X size={24} />
                    </button>
                </div>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium">Judul Materi</label>
                        <input {...register('title', { required: true })} className="w-full mt-1 p-2 border rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Mata Pelajaran</label>
                        <select {...register('subject_id', { required: true })} className="w-full mt-1 p-2 border rounded-md">
                            <option value="">Pilih Mata Pelajaran</option>
                            {subjects.map(sub => (
                                <option key={sub.id} value={sub.id}>{sub.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Isi Materi</label>
                        <textarea {...register('content')} rows="6" className="w-full mt-1 p-2 border rounded-md"></textarea>
                    </div>
                    <div className="flex justify-end gap-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-md">Batal</button>
                        <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md disabled:bg-blue-300">
                            {isSubmitting ? 'Menyimpan...' : 'Simpan'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}