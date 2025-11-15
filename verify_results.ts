const DEMO_TENANT_ID = "00000000-0000-0000-0000-000000000001";
const CHECK_ID = "556755c2-248f-47fc-b35f-50cd70f46a9c";
const SUBMISSION_ID = "0e99540b-4262-46e0-9863-d7e46a3930da";

async function verify() {
  console.log('🔍 VERIFICANDO RESULTADOS\n');
  
  // 1. Buscar o check no histórico
  console.log('1. Buscando no histórico...');
  const historyResponse = await fetch(`http://localhost:5000/api/compliance/history?tenantId=${DEMO_TENANT_ID}&page=1&limit=20`);
  const historyData = await historyResponse.json();
  console.log('Response do histórico:', JSON.stringify(historyData, null, 2));
  
  // 2. Buscar tracking
  console.log('\n2. Buscando tracking...');
  const trackingResponse = await fetch(`http://localhost:5000/api/forms/submissions/${SUBMISSION_ID}/compliance?tenantId=${DEMO_TENANT_ID}`);
  const trackingText = await trackingResponse.text();
  console.log('Status:', trackingResponse.status);
  console.log('Response do tracking:', trackingText);
  
  // 3. Buscar check direto
  console.log('\n3. Buscando check direto...');
  const checkResponse = await fetch(`http://localhost:5000/api/compliance/check/${CHECK_ID}`);
  const checkData = await checkResponse.json();
  console.log('Check encontrado:', JSON.stringify(checkData, null, 2));
}

verify().catch(console.error);
