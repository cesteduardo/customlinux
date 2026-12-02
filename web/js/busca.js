// solOS: a busca de apps. Sem acento e sem caixa; quem começa pelo termo
// vem antes de quem só o contém; empate fica na ordem da lista.
import { t } from './textos.js';

const limpar = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

export function buscar(termo, apps, lingua) {
  const q = limpar(termo);
  if (!q) return [...apps];
  const comeca = [], contem = [];
  for (const app of apps) {
    const nome = limpar(t(app.nome, lingua));
    if (nome.startsWith(q)) comeca.push(app); else if (nome.includes(q)) contem.push(app);
  }
  return [...comeca, ...contem];
}
