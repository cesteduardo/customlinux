// Terminal (Console): o retrato da solOS.
export function montar(corpo, { t }) {
  const tema = document.documentElement.dataset.theme === 'dark' ? 'solOS (escuro)' : 'solOS (claro)';
  const linhas = [['terminal_so', 'solOS (Debian 13)'], ['terminal_ambiente', 'GNOME 48'], ['terminal_fonte', 'Inter'], ['terminal_tema', tema], ['terminal_memoria', '1,1 GiB / 8 GiB']];
  corpo.innerHTML = `<pre class="terminal"><span class="prompt">visitante@solos:~$</span> fastfetch
<span class="ff-sol">●</span>  <b>visitante@solos</b>
${linhas.map(([k, v]) => `   <b>${t(k)}</b>  ${v}`).join('\n')}

<span class="prompt">visitante@solos:~$</span> <span class="cursor"></span></pre>`;
}
