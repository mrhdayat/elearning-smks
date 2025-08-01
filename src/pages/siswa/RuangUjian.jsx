import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthProvider';
import Timer from '../../components/siswa/Timer';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function RuangUjian() {
    const { id: examId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [exam, setExam] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState(new Map());
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const handleAnswerChange = (questionId, optionId) => {
        const newAnswers = new Map(answers);
        newAnswers.set(questionId, optionId);
        setAnswers(newAnswers);
    };

    const handleSubmit = useCallback(async () => {
        if (submitting) return;
        setSubmitting(true);
        
        const isConfirmed = window.confirm("Apakah Anda yakin ingin menyelesaikan ujian ini?");
        if (!isConfirmed) {
            setSubmitting(false);
            return;
        }

        try {
            // 1. Simpan semua jawaban
            const answersToInsert = Array.from(answers.entries()).map(([question_id, selected_option_id]) => ({
                exam_id: examId,
                student_id: user.id,
                question_id,
                selected_option_id
            }));
            
            if (answersToInsert.length > 0) {
                 const { error } = await supabase.from('student_answers').insert(answersToInsert);
                 if (error) throw new Error('Gagal menyimpan jawaban: ' + error.message);
            }

            // 2. Panggil Edge Function untuk menilai
            const { data, error: funcError } = await supabase.functions.invoke('grade-exam', {
                body: { examId: parseInt(examId), studentId: user.id },
            });

            if (funcError) throw new Error('Gagal memproses nilai: ' + funcError.message);
            
            alert(`Ujian Selesai! Nilai Anda: ${data.score}`);
            navigate('/siswa/ujian');

        } catch (error) {
            console.error('Submit Error:', error);
            alert(error.message);
            setSubmitting(false);
        }
    }, [answers, examId, user, navigate, submitting]);
    
    useEffect(() => {
        const fetchExamData = async () => {
            setLoading(true);
            const { data: examData, error: examError } = await supabase.from('exams').select('*').eq('id', examId).single();
            const { data: questionData, error: questionError } = await supabase
                .from('questions')
                .select('*, options(*)')
                .eq('exam_id', examId)
                .order('id', { ascending: true });
            
            if (examError || questionError) {
                console.error(examError || questionError);
                navigate('/siswa/ujian');
                return;
            }
            setExam(examData);
            setQuestions(questionData);
            setLoading(false);
        };
        fetchExamData();
    }, [examId, navigate]);

    if (loading) return <div className="text-center p-10">Menyiapkan ruang ujian...</div>;
    
    const currentQuestion = questions[currentQuestionIndex];

    return (
        <div className="max-w-4xl mx-auto p-4">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">{exam.title}</h1>
                <Timer durationMinutes={exam.duration_minutes} onTimeUp={handleSubmit} />
            </div>

            <div className="bg-white p-8 rounded-lg shadow-2xl min-h-[50vh]">
                <AnimatePresence mode="wait">
                    {currentQuestion && (
                        <motion.div
                            key={currentQuestion.id}
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -50 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="mb-4">
                                <span className="font-semibold">Soal {currentQuestionIndex + 1} dari {questions.length}</span>
                                <p className="text-lg mt-2">{currentQuestion.question_text}</p>
                            </div>
                            <div className="space-y-3">
                                {currentQuestion.options.map(opt => (
                                    <label key={opt.id} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-blue-50 has-[:checked]:bg-blue-100 has-[:checked]:border-blue-400">
                                        <input
                                            type="radio"
                                            name={`question_${currentQuestion.id}`}
                                            value={opt.id}
                                            checked={answers.get(currentQuestion.id) === opt.id}
                                            onChange={() => handleAnswerChange(currentQuestion.id, opt.id)}
                                            className="w-5 h-5"
                                        />
                                        <span className="ml-3">{opt.option_text}</span>
                                    </label>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            
            <div className="flex justify-between items-center mt-6">
                 <button 
                   onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                   disabled={currentQuestionIndex === 0}
                   className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
                 >
                    <ArrowLeft size={18}/> Soal Sebelumnya
                 </button>

                 {currentQuestionIndex === questions.length - 1 ? (
                    <button onClick={handleSubmit} disabled={submitting} className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold bg-green-600 text-white hover:bg-green-700 disabled:bg-green-300">
                       {submitting ? "Memproses..." : "Selesai & Kumpulkan"}
                    </button>
                 ) : (
                    <button 
                       onClick={() => setCurrentQuestionIndex(prev => Math.min(questions.length - 1, prev + 1))}
                       disabled={currentQuestionIndex === questions.length - 1}
                       className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold bg-blue-600 text-white hover:bg-blue-700"
                    >
                       Soal Berikutnya <ArrowRight size={18}/>
                    </button>
                 )}
            </div>
        </div>
    );
}