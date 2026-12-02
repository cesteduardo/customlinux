// solOS: todo texto visível, em português e em inglês. Sem travessões.
export const TEXTOS = {
  pt: {
    ligar: 'Ligar',
    ligar_dica: 'Toque para ligar a solOS. Ela tem som.',
    usuario: 'Visitante',
    senha: 'Senha',
    senha_dica: 'Qualquer senha serve',
    entrar: 'Entrar',
    credito: 'Desenvolvido por',
    app_arquivos: 'Arquivos',
    app_terminal: 'Terminal',
    app_configuracoes: 'Configurações',
    app_editor: 'Editor de Texto',
    app_programas: 'Programas',
    app_navegador: 'Navegador',
    app_escritor: 'Escritor',
    estado_aparencia: 'Aparência',
    estado_claro: 'Claro',
    estado_escuro: 'Escuro',
    estado_wifi: 'Wi-Fi',
    estado_som: 'Som',
    estado_sair: 'Sair',
    estado_desligar: 'Desligar',
    busca_dica: 'Buscar apps',
    busca_nada: 'Nada encontrado',
    aviso_ola_titulo: 'Boas-vindas à solOS',
    aviso_ola_texto: 'Esta é uma vitrine. Mexa à vontade.',
    virar: 'Vire o aparelho para ver melhor',
    fechar: 'Fechar',
    sobre: 'Sobre',
    sobre_versao: 'Prévia da identidade',
    sobre_base: 'Debian 13 com GNOME',
    sobre_som: 'Som de entrada',
  },
  en: {
    ligar: 'Power on',
    ligar_dica: 'Tap to power on solOS. It has sound.',
    usuario: 'Guest',
    senha: 'Password',
    senha_dica: 'Any password works',
    entrar: 'Sign in',
    credito: 'Developed by',
    app_arquivos: 'Files',
    app_terminal: 'Terminal',
    app_configuracoes: 'Settings',
    app_editor: 'Text Editor',
    app_programas: 'Software',
    app_navegador: 'Web Browser',
    app_escritor: 'Escritor',
    estado_aparencia: 'Appearance',
    estado_claro: 'Light',
    estado_escuro: 'Dark',
    estado_wifi: 'Wi-Fi',
    estado_som: 'Sound',
    estado_sair: 'Log out',
    estado_desligar: 'Power off',
    busca_dica: 'Search apps',
    busca_nada: 'No results',
    aviso_ola_titulo: 'Welcome to solOS',
    aviso_ola_texto: 'This is a preview. Feel free to explore.',
    virar: 'Turn your device sideways for a better view',
    fechar: 'Close',
    sobre: 'About',
    sobre_versao: 'Identity preview',
    sobre_base: 'Debian 13 with GNOME',
    sobre_som: 'Startup sound',
  },
};

export function t(chave, lingua) {
  const v = TEXTOS[lingua]?.[chave];
  if (v === undefined) throw new Error(`texto ausente: ${lingua}.${chave}`);
  return v;
}

// troca todo [data-t] (texto) e [data-t-placeholder] / [data-t-label] (atributos)
export function aplicarTextos(raiz, lingua) {
  raiz.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t, lingua); });
  raiz.querySelectorAll('[data-t-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.tPlaceholder, lingua); });
  raiz.querySelectorAll('[data-t-label]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.tLabel, lingua)); });
  document.documentElement.lang = lingua === 'pt' ? 'pt-BR' : 'en';
}

export function linguaSalva() {
  try { const l = localStorage.getItem('solos.lingua'); if (l === 'pt' || l === 'en') return l; } catch {}
  return (globalThis.navigator?.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

export function guardarLingua(lingua) {
  try { localStorage.setItem('solos.lingua', lingua); } catch {}
}
