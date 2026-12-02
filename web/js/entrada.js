// solOS: a tela de entrada (o GDM da solOS). Qualquer senha serve.
export function hora(data, lingua) {
  return data.toLocaleTimeString(lingua === 'pt' ? 'pt-BR' : 'en-US', { hour: 'numeric', minute: '2-digit', hour12: false });
}
export function dataLonga(data, lingua) {
  return data.toLocaleDateString(lingua === 'pt' ? 'pt-BR' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function montarEntrada(raiz, fluxo, vitrine) {
  const elHora = raiz.querySelector('#entrada-hora');
  const elData = raiz.querySelector('#entrada-data');
  const senha = raiz.querySelector('#entrada-senha');
  const relogio = () => { const d = new Date(); elHora.textContent = hora(d, vitrine.lingua); elData.textContent = dataLonga(d, vitrine.lingua); };
  relogio();
  setInterval(relogio, 15000);
  window.addEventListener('solos:lingua', relogio);
  window.addEventListener('solos:estado', (e) => {
    if (e.detail.estado === 'entrada') { senha.value = ''; setTimeout(() => senha.focus({ preventScroll: true }), 50); }
  });
  raiz.querySelector('#entrada-form').addEventListener('submit', (e) => { e.preventDefault(); fluxo.ir('entrar'); });
}
