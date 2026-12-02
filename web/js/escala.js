// solOS: a tela tem sempre 1280×800 (16:10) e é encaixada na janela por
// escala, inteira e centralizada. No celular em pé, um aviso pede para virar.
export const LARGURA = 1280, ALTURA = 800;

export function encaixar(largura, altura) {
  const escala = Math.min(largura / LARGURA, altura / ALTURA);
  return { escala, x: (largura - LARGURA * escala) / 2, y: (altura - ALTURA * escala) / 2 };
}

export function montarEscala(tela, aviso, vitrine) {
  const aplicar = () => {
    const w = window.innerWidth, h = window.innerHeight;
    const { escala, x, y } = encaixar(w, h);
    vitrine.escala = escala;
    tela.style.transform = `translate(${x}px, ${y}px) scale(${escala})`;
    aviso.hidden = !(h > w);
  };
  aplicar();
  window.addEventListener('resize', aplicar);
  window.visualViewport?.addEventListener('resize', aplicar);
}
