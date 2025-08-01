import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  // Handle preflight OPTIONS request
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { examId, studentId } = await req.json();
    if (!examId || !studentId) {
      throw new Error("Exam ID and Student ID are required.");
    }

    // Buat service role client agar bisa bypass RLS untuk kalkulasi
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // 1. Ambil semua jawaban benar untuk ujian ini
    const { data: correctAnswers, error: correctAnsError } = await supabaseAdmin
      .from('options')
      .select('question_id, id')
      .eq('is_correct', true)
      .in('question_id', (
        await supabaseAdmin.from('questions').select('id').eq('exam_id', examId)
      ).data.map(q => q.id));

    if (correctAnsError) throw correctAnsError;
    const correctAnswersMap = new Map(correctAnswers.map(ans => [ans.question_id, ans.id]));

    // 2. Ambil jawaban siswa
    const { data: studentAnswers, error: studentAnsError } = await supabaseAdmin
      .from('student_answers')
      .select('question_id, selected_option_id')
      .eq('exam_id', examId)
      .eq('student_id', studentId);
      
    if (studentAnsError) throw studentAnsError;

    // 3. Hitung skor
    let score = 0;
    let totalQuestions = correctAnswersMap.size;

    studentAnswers.forEach(studentAns => {
      if (correctAnswersMap.get(studentAns.question_id) === studentAns.selected_option_id) {
        score++;
      }
    });

    const finalScore = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

    // 4. Simpan hasilnya ke tabel exam_results
    const { error: resultError } = await supabaseAdmin
      .from('exam_results')
      .upsert({
        exam_id: examId,
        student_id: studentId,
        score: finalScore,
        finished_at: new Date().toISOString()
      }, { onConflict: 'exam_id, student_id' });

    if (resultError) throw resultError;

    return new Response(JSON.stringify({ score: finalScore }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});