// solOS: os apps da vitrine, na ordem da dock. Nomes simples, sem "Xfce".
export const APPS = [
  { id: 'arquivos', nome: 'app_arquivos', icone: 'icones/apps/arquivos.svg', cena: 'arquivos' },
  { id: 'navegador', nome: 'app_navegador', icone: 'icones/apps/navegador.svg', cena: 'navegador' },
  { id: 'terminal', nome: 'app_terminal', icone: 'icones/apps/terminal.svg', cena: 'terminal' },
  { id: 'escritor', nome: 'app_escritor', icone: 'icones/apps/escritor.svg', cena: 'escritor' },
  { id: 'programas', nome: 'app_programas', icone: 'icones/apps/programas.svg', cena: 'programas' },
  { id: 'configuracoes', nome: 'app_configuracoes', icone: 'icones/apps/configuracoes.svg', cena: 'configuracoes' },
  { id: 'editor', nome: 'app_editor', icone: 'icones/apps/editor.svg', cena: 'editor', foraDaDock: true },
];
export const appPorId = (id) => APPS.find((a) => a.id === id);
