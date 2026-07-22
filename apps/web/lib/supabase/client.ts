import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://hxumpgqatibzsgocikth.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh4dXltcGdxYXRpYnpzZ29jaWtoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ2NDE1MjMsImV4cCI6MjEwMDIxNzUyM30.uGVD1eVecLF1skNrpCble3nNXK7eN30DKDEA2HGjuGE';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
