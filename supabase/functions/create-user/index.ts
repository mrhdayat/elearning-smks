import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { email, password, role, full_name, details } = await req.json();

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Buat user baru di sistem otentikasi Supabase
    const { data: { user }, error } = await supabaseAdmin.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true, // Otomatis konfirmasi email
      user_metadata: { full_name: full_name }
    });

    if (error) throw error;
    if (!user) throw new Error("User creation failed.");

    // Update role di tabel profiles (trigger mungkin sudah menangani ini, tapi kita pastikan)
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .update({ role: role })
      .eq('id', user.id);

    if (profileError) throw profileError;

    // Tambahkan data spesifik (NISN untuk siswa, NIP for guru)
    if (role === 'siswa' && details.nisn && details.class_id) {
        await supabaseAdmin.from('students').insert({ user_id: user.id, nisn: details.nisn, class_id: details.class_id });
    } else if (role === 'guru' && details.nip) {
        await supabaseAdmin.from('teachers').insert({ user_id: user.id, nip: details.nip });
    }

    return new Response(JSON.stringify({ user }), {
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