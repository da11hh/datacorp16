import { createClient } from '@supabase/supabase-js';

const CLIENTE_SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL!;
const CLIENTE_SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY!;

console.log('🔗 Conectando ao Supabase do cliente...');
console.log(`URL: ${CLIENTE_SUPABASE_URL?.substring(0, 30)}...`);

const clienteSupabase = createClient(CLIENTE_SUPABASE_URL, CLIENTE_SUPABASE_ANON_KEY);

async function investigateFormSubmissions() {
  console.log('\n🔍 Investigando tabela form_submissions...\n');
  
  // 1. Buscar submissions
  const { data: submissions, error, count } = await clienteSupabase
    .from('form_submissions')
    .select('*', { count: 'exact' })
    .limit(10);
  
  if (error) {
    console.error('❌ Erro ao buscar submissions:', error);
    return;
  }
  
  console.log(`📊 Total de submissions na tabela: ${count}\n`);
  console.log(`📋 Mostrando ${submissions?.length || 0} primeiras submissions\n`);
  
  if (submissions && submissions.length > 0) {
    console.log('═══════════════════════════════════════════════════════════');
    console.log('📋 ESTRUTURA DA TABELA (primeira submission):');
    console.log('═══════════════════════════════════════════════════════════\n');
    const firstSubmission = submissions[0];
    console.log(JSON.stringify(firstSubmission, null, 2));
    
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('🔑 TODOS OS CAMPOS DISPONÍVEIS:');
    console.log('═══════════════════════════════════════════════════════════\n');
    Object.keys(firstSubmission).forEach(key => {
      const value = firstSubmission[key];
      const type = typeof value;
      const valuePreview = value === null ? '(null)' : 
                           typeof value === 'object' ? JSON.stringify(value).substring(0, 80) + '...' :
                           String(value).substring(0, 80);
      console.log(`  📌 ${key}:`);
      console.log(`     Tipo: ${type}`);
      console.log(`     Valor: ${valuePreview}\n`);
    });
    
    console.log('═══════════════════════════════════════════════════════════');
    console.log('📝 RESUMO DE TODAS AS SUBMISSIONS:');
    console.log('═══════════════════════════════════════════════════════════\n');
    submissions.forEach((sub, index) => {
      console.log(`  🔹 Submission ${index + 1}:`);
      console.log(`     ID: ${sub.id}`);
      if (sub.cpf) console.log(`     CPF: ${sub.cpf}`);
      if (sub.status) console.log(`     Status: ${sub.status}`);
      if (sub.approved !== undefined) console.log(`     Approved: ${sub.approved}`);
      if (sub.approval_status) console.log(`     Approval Status: ${sub.approval_status}`);
      if (sub.form_id) console.log(`     Form ID: ${sub.form_id}`);
      if (sub.data || sub.form_data || sub.answers) {
        console.log(`     Dados do formulário: ${JSON.stringify(sub.data || sub.form_data || sub.answers).substring(0, 100)}...`);
      }
      console.log('');
    });
  } else {
    console.log('⚠️  Nenhuma submission encontrada na tabela.');
  }
  
  // 2. Verificar campos importantes para automação
  console.log('═══════════════════════════════════════════════════════════');
  console.log('🔎 CAMPOS IMPORTANTES PARA AUTOMAÇÃO:');
  console.log('═══════════════════════════════════════════════════════════\n');
  const camposImportantes = [
    'cpf', 'status', 'approved', 'approval_status', 
    'form_id', 'data', 'form_data', 'answers', 'response_data',
    'created_at', 'updated_at', 'user_id', 'email'
  ];
  if (submissions && submissions.length > 0) {
    camposImportantes.forEach(campo => {
      const existe = campo in submissions[0];
      const tipo = existe ? typeof submissions[0][campo] : 'N/A';
      console.log(`  ${existe ? '✅' : '❌'} ${campo.padEnd(20)} ${existe ? `(tipo: ${tipo})` : ''}`);
    });
  }
}

investigateFormSubmissions().catch(console.error);
