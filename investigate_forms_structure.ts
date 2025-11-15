import { createClient } from '@supabase/supabase-js';

const clienteSupabase = createClient(
  process.env.REACT_APP_SUPABASE_URL!,
  process.env.REACT_APP_SUPABASE_ANON_KEY!
);

async function investigate() {
  console.log('🔍 Investigando tabela form_submissions...\n');
  
  const { data, error } = await clienteSupabase
    .from('form_submissions')
    .select('*')
    .limit(5);

  if (error) {
    console.error('❌ Erro:', error.message);
    return;
  }

  console.log(`📊 Total de submissions encontradas: ${data?.length || 0}\n`);
  
  if (data && data.length > 0) {
    console.log('📋 Estrutura da primeira submission:');
    console.log(JSON.stringify(data[0], null, 2));
    
    console.log('\n✅ Submissions aprovadas (passed: true):');
    const approved = data.filter(s => s.passed === true);
    console.log(`Total aprovadas: ${approved.length}`);
    approved.forEach((s, i) => {
      console.log(`\n${i + 1}. ID: ${s.id}`);
      console.log(`   Nome: ${s.contact_name || 'N/A'}`);
      console.log(`   CPF: ${s.contact_cpf || 'N/A'}`);
      console.log(`   Passed: ${s.passed}`);
      console.log(`   Created: ${s.created_at}`);
    });
  } else {
    console.log('⚠️ Nenhuma submission encontrada');
  }
}

investigate().catch(console.error);
