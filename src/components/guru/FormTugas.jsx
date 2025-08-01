import { useForm } from 'react-hook-form';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthProvider';
import { X } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export default function FormTugas({ onClose, onSuccess }) {
    const { user } = useAuth();
    const [subjects, setSubjects] = useState([]);
    const [classes, setClasses] = useState([]);
    const { register, handleSubmit, formState: { isSubmitting } } = useForm();

    useEffect(() => {
        const fetchData = async () => {
            const { data: subjectsData } = await supabase.from('subjects').select('*');
            const { data: classesData } = await supabase.from('classes').select('*');
            setSubjects(subjectsData || []);
            setClasses(classesData || []);
        };
        fetchData();
    }, []);

    const onSubmit = async (data) => {
        try {
            const { error } = await supabase.from('assignments').insert([{
                ...data,
                teacher_id: user.id,
            }]);
            if (error) throw error;
            alert('Tugas berhasil dibuat!');
            onSuccess();
        } catch (error) {
            alert('Gagal membuat tugas: ' + error.message);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <motion.div
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -50, opacity: 0 }}
                className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl"
            >
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Buat Tugas Baru</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200"><X size={24} /></button>
                </div>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                    {/* ... form fields ... */}
                     <div>
                        <label className="block text-sm font-medium">Judul Tugas</label>
                        <input {...register('title', { required: true })} className="w-full mt-1 p-2 border rounded-md" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium">Deskripsi</label>
                        <textarea {...register('description')} rows="4" className="w-full mt-1 p-2 border rounded-md"></textarea>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium">Mata Pelajaran</label>
                            <select {...register('subject_id', { required: true })} className="w-full mt-1 p-2 border rounded-md">
                                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                        <div>
                           <label className="block text-sm font-medium">Untuk Kelas</label>
                           <select {...register('class_id', { required: true })} className="w-full mt-1 p-2 border rounded-md">
                                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                           </select>
                        </div>
                    </div>
                     <div>
                        <label className="block text-sm font-medium">Deadline</label>
                        <input type="datetime-local" {...register('deadline', { required: true })} className="w-full mt-1 p-2 border rounded-md" />
                    </div>
                    <div className="flex justify-end gap-4 pt-4 border-t">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-md">Batal</button>
                        <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md disabled:bg-blue-300">
                            {isSubmitting ? 'Menyimpan...' : 'Simpan Tugas'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}