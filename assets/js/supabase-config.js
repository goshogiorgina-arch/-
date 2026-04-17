const SUPABASE_URL = 'https://oixkmclekjfdzlcofolj.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9peGttY2xla2pmZHpsY29mb2xqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1MTE4NjMsImV4cCI6MjA4NTA4Nzg2M30.-zLOkKy_3N4IEoPToYz_kjie7dc7hmkjzOZ3jI-2Bsc';

// Use window.supabase to avoid 'const' redifinition errors if the library object is named the same
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
window.supabase = _supabase;
