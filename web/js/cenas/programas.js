// Programas (GNOME Software, com Flathub): o que já vem instalado.
const LISTA = [['escritor', 'app_escritor', 'programas_escritor'], ['navegador', 'app_navegador', 'programas_navegador'], ['arquivos', 'app_arquivos', 'programas_arquivos']];
export function montar(corpo, { t }) {
  corpo.innerHTML = `<div class="programas"><h2>${t('programas_destaque')}</h2>
    <ul class="cartoes">${LISTA.map(([ic, n, d]) => `<li class="cartao-app"><img src="icones/apps/${ic}.svg" alt="" width="48" height="48"><div><strong>${t(n)}</strong><span>${t(d)}</span></div><span class="selo">${t('programas_instalado')}</span></li>`).join('')}</ul></div>`;
}
