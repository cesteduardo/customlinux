// A mola da gota do grbrands.com.br (a mesma do iPiscinas): k=260, c=24.
// Subamortecida: passa um tico do ponto e assenta. Integração semi-implícita
// de Euler em subpassos de no máximo 1/120 s, para quadro lento não explodir.
const SUBPASSO = 1 / 120;
const REPOUSO = 0.001;

export function criarMola({ k = 260, c = 24, pos = 0 } = {}) {
  const mola = {
    k, c, pos, vel: 0, alvo: pos,
    passo(dt) {
      let resta = Math.max(0, dt);
      while (resta > 0) {
        const h = Math.min(SUBPASSO, resta);
        mola.vel += (-k * (mola.pos - mola.alvo) - c * mola.vel) * h;
        mola.pos += mola.vel * h;
        resta -= h;
      }
      if (Math.abs(mola.pos - mola.alvo) < REPOUSO && Math.abs(mola.vel) < REPOUSO) {
        mola.pos = mola.alvo; mola.vel = 0;
        return false;
      }
      return true;
    },
  };
  return mola;
}
