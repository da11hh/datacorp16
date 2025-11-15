import { createClient } from '@supabase/supabase-js';

const clienteSupabase = createClient(
  process.env.REACT_APP_SUPABASE_URL!,
  process.env.REACT_APP_SUPABASE_ANON_KEY!
);

async function investigateCPFLocation() {
  const { data: submissions } = await clienteSupabase
    .from('form_submissions')
    .select('*')
    .limit(10);
  
  console.log('\n🔍 INVESTIGANDO LOCALIZAÇÃO DO CPF:\n');
  console.log('═══════════════════════════════════════════════════════════\n');
  
  submissions?.forEach((sub, index) => {
    console.log(`📋 Submission ${index + 1} (ID: ${sub.id.substring(0, 8)}...):`);
    console.log(`   contact_cpf direto: ${sub.contact_cpf || '(null)'}`);
    
    // Parsear answers para ver se CPF está lá
    try {
      const answers = JSON.parse(sub.answers);
      console.log(`   Total de respostas: ${answers.length}`);
      
      // Procurar por CPF nas respostas
      const cpfAnswer = answers.find((a: any) => 
        a.question_id?.toLowerCase().includes('cpf') ||
        a.answer?.match(/\d{11}/) || // 11 dígitos seguidos
        a.answer?.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/) // formato CPF
      );
      
      if (cpfAnswer) {
        console.log(`   ✅ CPF encontrado nas respostas!`);
        console.log(`      Question ID: ${cpfAnswer.question_id}`);
        console.log(`      Answer: ${cpfAnswer.answer}`);
      }
      
      // Mostrar todas as respostas para análise
      console.log(`   Respostas:`);
      answers.forEach((a: any) => {
        const answerPreview = String(a.answer).substring(0, 50);
        console.log(`      - Q: ${a.question_id} | A: ${answerPreview}`);
      });
      
    } catch (e) {
      console.log(`   Erro ao parsear answers: ${e}`);
    }
    
    console.log(`   Aprovado (passed): ${sub.passed}`);
    console.log('');
  });
  
  console.log('═══════════════════════════════════════════════════════════');
}

investigateCPFLocation().catch(console.error);
