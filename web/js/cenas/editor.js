// Editor de Texto: um arquivo simples.
export function montar(corpo, { t }) {
  const area = document.createElement('textarea');
  area.className = 'texto-simples'; area.spellcheck = false; area.value = t('editor_texto');
  corpo.append(area);
}
