const DEMO_TENANT_ID = "00000000-0000-0000-0000-000000000001";
const DEMO_USER_ID = "00000000-0000-0000-0000-000000000099";

async function testAutomation() {
  console.log('🧪 TESTE DE AUTOMAÇÃO DE FORMS\n');
  console.log('═══════════════════════════════════════\n');

  // 1. Listar submissions pendentes
  console.log('📋 1. Buscando submissions pendentes...');
  const submissionsResponse = await fetch(`http://localhost:5000/api/forms/submissions?tenantId=${DEMO_TENANT_ID}&limit=100`);
  const submissions = await submissionsResponse.json();
  
  console.log(`✅ Encontradas ${submissions.length} submissions totais`);
  const pending = submissions.filter((s: any) => !s.tracking || s.tracking.status === 'pending');
  console.log(`✅ ${pending.length} submissions pendentes para processar\n`);
  
  if (pending.length === 0) {
    console.log('⚠️  Nenhuma submission pendente. Teste cancelado.');
    return;
  }

  // 2. Processar primeira submission pendente
  const firstPending = pending[0];
  console.log('🔄 2. Processando submission individual...');
  console.log(`   ID: ${firstPending.id}`);
  console.log(`   Nome: ${firstPending.contact_name}`);
  console.log(`   Email: ${firstPending.contact_email}`);
  console.log(`   CPF: ${firstPending.contact_cpf || 'Será extraído de answers'}\n`);

  const processResponse = await fetch(`http://localhost:5000/api/forms/process-submission/${firstPending.id}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      tenantId: DEMO_TENANT_ID,
      userId: DEMO_USER_ID,
    }),
  });

  const processResult = await processResponse.json();
  console.log('📊 Resultado do Processamento:');
  console.log(JSON.stringify(processResult, null, 2));
  console.log('');

  if (!processResult.success) {
    console.log('❌ Processamento falhou:', processResult.errorMessage);
    console.log('   CPF encontrado:', processResult.cpfFound);
    return;
  }

  // 3. Verificar se salvou no Supabase Master
  console.log('🔍 3. Verificando se salvou no Supabase Master...');
  const trackingResponse = await fetch(`http://localhost:5000/api/forms/submissions/${firstPending.id}/compliance?tenantId=${DEMO_TENANT_ID}`);
  const tracking = await trackingResponse.json();
  
  console.log('✅ Tracking encontrado no Supabase Master:');
  console.log(`   Submission ID: ${tracking.submission_id}`);
  console.log(`   Check ID: ${tracking.check_id}`);
  console.log(`   Status: ${tracking.status}`);
  console.log(`   Processed At: ${tracking.processed_at}\n`);

  // 4. Verificar se aparece no histórico
  console.log('📜 4. Verificando se aparece no histórico...');
  const historyResponse = await fetch(`http://localhost:5000/api/compliance/history?tenantId=${DEMO_TENANT_ID}&page=1&limit=10`);
  const historyData = await historyResponse.json();
  
  const foundInHistory = historyData.checks.find((c: any) => c.id === processResult.checkId);
  
  if (foundInHistory) {
    console.log('✅ ENCONTRADO NO HISTÓRICO!');
    console.log(`   Check ID: ${foundInHistory.id}`);
    console.log(`   Status: ${foundInHistory.status}`);
    console.log(`   Risk Score: ${foundInHistory.riskScore}`);
    console.log(`   Consulted At: ${foundInHistory.consultedAt}\n`);
  } else {
    console.log('❌ Não encontrado no histórico');
  }

  console.log('═══════════════════════════════════════');
  console.log('🎉 TESTE COMPLETO!');
  console.log('═══════════════════════════════════════\n');
  console.log('RESULTADOS:');
  console.log(`✅ Submission processada: ${processResult.success}`);
  console.log(`✅ CPF encontrado: ${processResult.cpfFound}`);
  console.log(`✅ Status compliance: ${processResult.complianceStatus}`);
  console.log(`✅ Risk Score: ${processResult.riskScore}`);
  console.log(`✅ Salvo no Supabase Master: ${tracking.check_id ? 'SIM' : 'NÃO'}`);
  console.log(`✅ Aparece no histórico: ${foundInHistory ? 'SIM' : 'NÃO'}`);
}

testAutomation().catch(console.error);
