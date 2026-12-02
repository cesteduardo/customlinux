// solOS: as telas da vitrine como máquina de estados.
// desligada → abertura → entrada → desktop; do desktop, sair volta à
// entrada e desligar volta à tela apagada.
const TRANSICOES = {
  desligada: { ligar: 'abertura' },
  abertura: { 'abertura-fim': 'entrada' },
  entrada: { entrar: 'desktop' },
  desktop: { sair: 'entrada', desligar: 'desligada' },
};

export function criarFluxo(aoMudar = () => {}) {
  const fluxo = {
    estado: 'desligada',
    ir(evento) {
      const proximo = TRANSICOES[fluxo.estado][evento];
      if (!proximo) return false;
      fluxo.estado = proximo;
      aoMudar(proximo);
      return true;
    },
  };
  return fluxo;
}
