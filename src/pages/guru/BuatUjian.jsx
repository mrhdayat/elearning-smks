import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthProvider';
import { Plus, Trash2, Check, ArrowRight, BookCopy, ListChecks, Flag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- SUB-KOMPONEN 1: FORM DETAIL UJIAN ---
const FormDetailUjian = ({ onNext }) => {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [subjects, setSubjects] = useState([]);
    const [classes, setClasses] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            const { data: subjectsData } = await supabase.from('subjects').select('*');
            const { data: classesData } = await supabase.from('classes').select('*');
            setSubjects(subjectsData || []);
            setClasses(classesData || []);
        };
        fetchData();
    }, []);

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-2xl font-bold mb-4">Langkah 1: Detail Ujian</h2>
            <form onSubmit={handleSubmit(onNext)} className="space-y-4">
                <div>
                    <label className="block font-medium">Judul Ujian</label>
                    <input {...register('title', { required: 'Judul harus diisi' })} className="w-full mt-1 p-2 border rounded-md" />
                    {errors.title && <p className="text-red-500 text-sm">{errors.title.message}</p>}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block font-medium">Mata Pelajaran</label>
                        <select {...register('subject_id', { required: true })} className="w-full mt-1 p-2 border rounded-md">
                            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block font-medium">Untuk Kelas</label>
                        <select {...register('class_id', { required: true })} className="w-full mt-1 p-2 border rounded-md">
                            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block font-medium">Durasi (menit)</label>
                        <input type="number" {...register('duration_minutes', { required: 'Durasi harus diisi', valueAsNumber: true })} className="w-full mt-1 p-2 border rounded-md" />
                         {errors.duration_minutes && <p className="text-red-500 text-sm">{errors.duration_minutes.message}</p>}
                    </div>
                    <div>
                        <label className="block font-medium">Waktu Mulai</label>
                        <input type="datetime-local" {...register('start_time', { required: 'Waktu mulai harus diisi' })} className="w-full mt-1 p-2 border rounded-md" />
                         {errors.start_time && <p className="text-red-500 text-sm">{errors.start_time.message}</p>}
                    </div>
                     <div>
                        <label className="block font-medium">Waktu Selesai</label>
                        <input type="datetime-local" {...register('end_time', { required: 'Waktu selesai harus diisi' })} className="w-full mt-1 p-2 border rounded-md" />
                         {errors.end_time && <p className="text-red-500 text-sm">{errors.end_time.message}</p>}
                    </div>
                </div>
                <div className="flex justify-end">
                    <button type="submit" className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700">
                        Lanjut <ArrowRight size={18} />
                    </button>
                </div>
            </form>
        </motion.div>
    );
};

// --- SUB-KOMPONEN 2: FORM SOAL & OPSI ---
const FormSoalUjian = ({ examId, onFinish }) => {
    const [questions, setQuestions] = useState([]);
    const [questionText, setQuestionText] = useState('');
    const [options, setOptions] = useState([{ text: '', isCorrect: false }]);

    const addOption = () => setOptions([...options, { text: '', isCorrect: false }]);
    const handleOptionChange = (index, text) => {
        const newOptions = [...options];
        newOptions[index].text = text;
        setOptions(newOptions);
    };
    const handleCorrectOptionChange = (index) => {
        const newOptions = options.map((opt, i) => ({ ...opt, isCorrect: i === index }));
        setOptions(newOptions);
    };

    const handleAddQuestion = async (e) => {
        e.preventDefault();
        if (!questionText.trim() || options.some(opt => !opt.text.trim()) || !options.some(opt => opt.isCorrect)) {
            alert('Pastikan pertanyaan, semua opsi terisi, dan satu jawaban benar telah dipilih.');
            return;
        }

        // 1. Insert question
        const { data: questionData, error: questionError } = await supabase
            .from('questions')
            .insert({ exam_id: examId, question_text: questionText })
            .select()
            .single();
        
        if (questionError) { alert('Gagal menambah soal: ' + questionError.message); return; }

        // 2. Insert options
        const optionsToInsert = options.map(opt => ({
            question_id: questionData.id,
            option_text: opt.text,
            is_correct: opt.isCorrect,
        }));
        const { error: optionsError } = await supabase.from('options').insert(optionsToInsert);

        if (optionsError) { alert('Gagal menambah opsi: ' + optionsError.message); return; }

        setQuestions([...questions, { ...questionData, options: optionsToInsert }]);
        setQuestionText('');
        setOptions([{ text: '', isCorrect: false }]);
    };

    return (
         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-2xl font-bold mb-4">Langkah 2: Tambah Soal</h2>
            <div className="bg-gray-50 p-4 rounded-lg space-y-4">
                <form onSubmit={handleAddQuestion}>
                    <div>
                        <label className="block font-medium">Teks Pertanyaan</label>
                        <textarea value={questionText} onChange={(e) => setQuestionText(e.target.value)} rows="3" className="w-full mt-1 p-2 border rounded-md"></textarea>
                    </div>
                    <div>
                        <label className="block font-medium mb-2">Opsi Jawaban (Pilih satu jawaban benar)</label>
                        {options.map((opt, index) => (
                            <div key={index} className="flex items-center gap-2 mb-2">
                                <input type="radio" name="correct_option" checked={opt.isCorrect} onChange={() => handleCorrectOptionChange(index)} />
                                <input type="text" placeholder={`Opsi ${index + 1}`} value={opt.text} onChange={(e) => handleOptionChange(index, e.target.value)} className="w-full p-2 border rounded-md" />
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-between items-center">
                        <button type="button" onClick={addOption} className="text-sm text-blue-600 hover:underline">Tambah Opsi</button>
                        <button type="submit" className="flex items-center gap-2 bg-green-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-green-700">
                           <Plus size={18}/> Tambah Soal
                        </button>
                    </div>
                </form>
            </div>
            
            <div className="mt-6">
                <h3 className="font-semibold mb-2">Daftar Soal Ditambahkan ({questions.length})</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                     {questions.map((q, i) => (
                        <div key={q.id} className="text-sm bg-white p-2 rounded border">{i + 1}. {q.question_text}</div>
                    ))}
                </div>
            </div>

            <div className="flex justify-end mt-6">
                <button onClick={onFinish} className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700">
                    <Flag size={18} /> Selesai & Simpan Ujian
                </button>
            </div>
        </motion.div>
    );
};


// --- KOMPONEN UTAMA WIZARD ---
export default function BuatUjian() {
    const [step, setStep] = useState(1);
    const [examId, setExamId] = useState(null);
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleNext = async (data) => {
        try {
            const { data: examData, error } = await supabase
                .from('exams')
                .insert([{ ...data, teacher_id: user.id }])
                .select()
                .single();

            if (error) throw error;
            
            setExamId(examData.id);
            setStep(2);
        } catch (error) {
            alert('Gagal membuat ujian: ' + error.message);
        }
    };
    
    const handleFinish = () => {
        alert('Ujian berhasil dibuat!');
        navigate('/guru/ujian');
    };

    const steps = [
        { num: 1, name: "Detail Ujian", icon: <BookCopy/>, isDone: step > 1 },
        { num: 2, name: "Tambah Soal", icon: <ListChecks/>, isDone: false },
    ];

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Buat Ujian Baru</h1>
            
            {/* Steps Indicator */}
            <ol className="flex items-center w-full text-sm font-medium text-center text-gray-500 mb-8">
                {steps.map((s, index) => (
                     <li key={s.num} className={`flex items-center ${s.num === step ? 'text-blue-600' : ''} ${index < steps.length -1 ? "w-full after:content-[''] after:w-full after:h-1 after:border-b after:border-gray-200 after:border-1 after:inline-block" : ""}`}>
                        <span className={`flex items-center justify-center w-10 h-10 ${s.isDone ? 'bg-green-600 text-white' : 'bg-gray-100'} rounded-full shrink-0`}>
                            {s.isDone ? <Check/> : s.icon}
                        </span>
                    </li>
                ))}
            </ol>

            <div className="bg-white p-8 rounded-lg shadow-xl">
                <AnimatePresence mode="wait">
                    {step === 1 && <FormDetailUjian key="step1" onNext={handleNext} />}
                    {step === 2 && <FormSoalUjian key="step2" examId={examId} onFinish={handleFinish} />}
                </AnimatePresence>
            </div>
        </div>
    );
}