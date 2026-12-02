// Arquivos (Nautilus): barra lateral e grade de pastas.
const PASTAS = [['pasta_documentos', 'documentos'], ['pasta_downloads', 'downloads'], ['pasta_imagens', 'imagens'], ['pasta_musica', 'musica'], ['pasta_videos', 'videos'], ['pasta_projetos', 'pasta']];
export function montar(corpo, { t }) {
  corpo.innerHTML = `<div class="cena-lateral">
    <nav class="lateral">${['pasta_pessoal', ...PASTAS.slice(0, 5).map((p) => p[0])].map((k, i) => `<button type="button" class="lateral-item"${i === 0 ? ' aria-current="page"' : ''}><i class="sim sim-pasta"></i>${t(k)}</button>`).join('')}</nav>
    <div class="grade-pastas">${PASTAS.map(([k, ic]) => `<button type="button" class="pasta"><img src="icones/pastas/${ic}.svg" alt="" width="64" height="64" draggable="false"><span>${t(k)}</span></button>`).join('')}</div>
  </div>`;
}
