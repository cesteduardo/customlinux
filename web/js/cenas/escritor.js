// Escritor: uma nota de boas-vindas.
export function montar(corpo, { t }) {
  corpo.innerHTML = `<article class="nota"><h1>${t('escritor_titulo')}</h1><p>${t('escritor_texto')}</p></article>`;
}
