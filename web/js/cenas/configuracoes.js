// Configurações: Aparência (claro e escuro, um destaque só) e Sobre.
export function montar(corpo, { t, definirTema }) {
  const escuro = document.documentElement.dataset.theme === 'dark';
  corpo.innerHTML = `<div class="cena-lateral">
    <nav class="lateral">
      <button type="button" class="lateral-item" data-pagina="aparencia" aria-current="page">${t('config_aparencia')}</button>
      <button type="button" class="lateral-item" data-pagina="sobre">${t('config_sobre')}</button>
    </nav>
    <div class="paginas">
      <section data-pagina-corpo="aparencia" class="pagina">
        <h2>${t('config_estilo')}</h2>
        <div class="estilos">
          <button type="button" class="estilo" data-tema="claro" aria-pressed="${!escuro}"><span class="estilo-amostra claro"></span>${t('estado_claro')}</button>
          <button type="button" class="estilo" data-tema="escuro" aria-pressed="${escuro}"><span class="estilo-amostra escuro"></span>${t('estado_escuro')}</button>
        </div>
        <h2>${t('config_destaque')}</h2>
        <div class="cartao"><span class="amostra-vermelho"></span><p>${t('config_destaque_texto')}</p></div>
      </section>
      <section data-pagina-corpo="sobre" class="pagina" hidden>
        <p class="marca-solos">solOS<span>.</span></p>
        <div class="cartao lista">
          <p><span>${t('sobre_versao')}</span><span>0.2</span></p>
          <p><span>${t('terminal_so')}</span><span>${t('sobre_base')}</span></p>
          <p><span>${t('sobre_desenvolvido')}</span><span class="gr"><img src="marca/gr-simbolo.svg" alt="" width="14" height="14"> GR Brands<b>.</b></span></p>
          <p><span>${t('sobre_som')}</span><span><a href="https://commons.wikimedia.org/wiki/File:Sound_recording_of_a_hand-forged_Nepalese_Full_Moon_singing_bowl_(346.3_Hz,_F4).wav" target="_blank" rel="noopener">JAMBATI eu</a>, CC BY 4.0</span></p>
        </div>
      </section>
    </div>
  </div>`;
  corpo.querySelectorAll('[data-tema]').forEach((b) => b.addEventListener('click', () => definirTema(b.dataset.tema)));
  corpo.querySelectorAll('[data-pagina]').forEach((b) => b.addEventListener('click', () => {
    corpo.querySelectorAll('[data-pagina]').forEach((o) => o === b ? o.setAttribute('aria-current', 'page') : o.removeAttribute('aria-current'));
    corpo.querySelectorAll('[data-pagina-corpo]').forEach((p) => { p.hidden = p.dataset.paginaCorpo !== b.dataset.pagina; });
  }));
}
