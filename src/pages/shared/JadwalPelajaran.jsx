import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthProvider';
import { PlusCircle, Edit, Trash2, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';

// --- KOMPONEN MODAL FORM JADWAL ---
const FormJadwal = ({ onClose, onSuccess, initialData = {} }) => {
    const [teachers, setTeachers] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [classes, setClasses] = useState([]);
    const { register, handleSubmit, formState: { isSubmitting } } = useForm({ defaultValues: initialData });

    useEffect(() => {
        const fetchData = async () => {
            const { data: teachersData } = await supabase.from('profiles').select('id, full_name').eq('role', 'guru');
            const { data: subjectsData } = await supabase.from('subjects').select('*');
            const { data: classesData } = await supabase.from('classes').select('*');
            setTeachers(teachersData || []);
            setSubjects(subjectsData || []);
            setClasses(classesData || []);
        };
        fetchData();
    }, []);

    const onSubmit = async (formData) => {
        try {
            const { error } = initialData.id
                ? await supabase.from('schedules').update(formData).eq('id', initialData.id)
                : await supabase.from('schedules').insert(formData);
            
            if (error) throw error;
            alert(`Jadwal berhasil ${initialData.id ? 'diperbarui' : 'ditambahkan'}.`);
            onSuccess();
        } catch (error) {
            alert('Gagal menyimpan jadwal: ' + error.message);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white p-6 rounded-lg w-full max-w-lg">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">{initialData.id ? 'Edit Jadwal' : 'Tambah Jadwal Baru'}</h2>
                    <button onClick={onClose}><X/></button>
                </div>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* Fields for class, subject, teacher, day, time */}
                    <select {...register('class_id', { required: true })} className="w-full p-2 border rounded">
                        <option value="">Pilih Kelas</option>
                        {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                     <select {...register('subject_id', { required: true })} className="w-full p-2 border rounded">
                        <option value="">Pilih Mata Pelajaran</option>
                        {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                     <select {...register('teacher_id', { required: true })} className="w-full p-2 border rounded">
                        <option value="">Pilih Guru</option>
                        {teachers.map(t => <option key={t.id} value={t.id}>{t.full_name}</option>)}
                    </select>
                     <select {...register('day_of_week', { required: true })} className="w-full p-2 border rounded">
                        <option value="">Pilih Hari</option>
                        {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((day, i) => (
                            <option key={i+1} value={i+1}>{day}</option>
                        ))}
                    </select>
                    <div className="flex gap-4">
                        <input type="time" {...register('start_time', { required: true })} className="w-full p-2 border rounded" />
                        <input type="time" {...register('end_time', { required: true })} className="w-full p-2 border rounded" />
                    </div>
                    <div className="flex justify-end gap-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Batal</button>
                        <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-blue-300">
                            {isSubmitting ? 'Menyimpan...' : 'Simpan'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};


// --- KOMPONEN UTAMA HALAMAN JADWAL ---
export default function JadwalPelajaran() {
    const { profile } = useAuth();
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedSchedule, setSelectedSchedule] = useState(null);

    const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

    const fetchSchedules = async () => {
        setLoading(true);
        // RLS akan otomatis memfilter jadwal sesuai role
        const { data, error } = await supabase
            .from('schedules')
            .select('*, subjects(name), profiles(full_name), classes(name)');
        
        if (error) console.error("Gagal mengambil jadwal:", error);
        else setSchedules(data || []);
        setLoading(false);
    };

    useEffect(() => {
        fetchSchedules();
    }, []);
    
    const handleEdit = (schedule) => {
        setSelectedSchedule(schedule);
        setShowModal(true);
    };

    const handleDelete = async (scheduleId) => {
        if (window.confirm('Yakin ingin menghapus jadwal ini?')) {
            const { error } = await supabase.from('schedules').delete().eq('id', scheduleId);
            if (error) alert('Gagal menghapus: ' + error.message);
            else fetchSchedules();
        }
    };

    const isAdminOrGuru = profile?.role === 'admin' || profile?.role === 'guru';

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Jadwal Pelajaran</h1>
                {isAdminOrGuru && (
                    <button onClick={() => { setSelectedSchedule(null); setShowModal(true); }} className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700">
                        <PlusCircle size={20} /> Tambah Jadwal
                    </button>
                )}
            </div>

            {loading ? <p>Memuat jadwal...</p> : (
                <div className="bg-white p-4 rounded-lg shadow-lg">
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        {days.map((day, dayIndex) => (
                            <div key={day} className="bg-gray-50 p-3 rounded">
                                <h3 className="font-bold text-center border-b pb-2 mb-3">{day}</h3>
                                <div className="space-y-3">
                                    {schedules.filter(s => s.day_of_week === dayIndex + 1)
                                        .sort((a,b) => a.start_time.localeCompare(b.start_time))
                                        .map(s => (
                                        <div key={s.id} className="bg-white p-3 rounded shadow text-sm relative group">
                                            <p className="font-bold">{s.subjects.name}</p>
                                            <p className="text-gray-600">{s.start_time.slice(0,5)} - {s.end_time.slice(0,5)}</p>
                                            <p className="text-xs text-blue-600">{s.profiles.full_name}</p>
                                            {isAdminOrGuru && (
                                                <div className="absolute top-1 right-1 flex opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => handleEdit(s)} className="p-1 hover:text-blue-600"><Edit size={14}/></button>
                                                    <button onClick={() => handleDelete(s.id)} className="p-1 hover:text-red-600"><Trash2 size={14}/></button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
            <AnimatePresence>
                {showModal && <FormJadwal onClose={() => setShowModal(false)} onSuccess={fetchSchedules} initialData={selectedSchedule || {}} />}
            </AnimatePresence>
        </div>
    );
}