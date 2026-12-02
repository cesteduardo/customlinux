// Navegador (Firefox ESR): a página de nova aba.
export function montar(corpo, { t }) {
  corpo.innerHTML = `<div class="nova-aba">
    <img src="marca/gr-simbolo.svg" alt="" width="44" height="44" class="nova-aba-marca">
    <label class="campo-busca"><i class="sim sim-busca"></i><input type="text" placeholder="${t('navegador_busca')}" aria-label="${t('navegador_busca')}"></label>
    <div class="atalhos"><a href="https://grbrands.com.br" target="_blank" rel="noopener" class="atalho"><span class="atalho-icone"><img src="marca/gr-simbolo.svg" alt="" width="22" height="22"></span>grbrands.com.br</a></div>
  </div>`;
}
