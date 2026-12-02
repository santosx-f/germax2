// GERMAX - CONFIG DO BANCO DE DADOS
// 1) Crie conta grátis em https://supabase.com > New Project
// 2) No Supabase, abra SQL Editor, cole o arquivo banco-supabase.sql e clique Run
// 3) Vá em Project Settings > API, copie e cole aqui:
window.GERMAX_DB = {
  SUPABASE_URL: "COLE_AQUI_SUA_PROJECT_URL", // ex: https://abcdefghijklm.supabase.co
  SUPABASE_ANON_KEY: "COLE_AQUI_SUA_ANON_KEY" // chave anon (pública), NUNCA a service_role
};
// Se deixar como está (COLE_AQUI...), o site funciona em modo local (localStorage)
// até você colar as chaves. Depois que colar, ele passa a usar o banco online automaticamente.
