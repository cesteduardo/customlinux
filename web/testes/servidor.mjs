// Servidor estático mínimo para os testes de fluxo (só serve web/).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
  '.ogg': 'audio/ogg', '.png': 'image/png', '.json': 'application/json', '.md': 'text/plain; charset=utf-8',
};

export function subir(porta = 4870) {
  const srv = createServer(async (req, res) => {
    let caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (caminho.endsWith('/')) caminho += 'index.html';
    const arquivo = normalize(join(RAIZ, caminho));
    if (!arquivo.startsWith(RAIZ)) { res.writeHead(403).end(); return; }
    try {
      const corpo = await readFile(arquivo);
      res.writeHead(200, { 'content-type': TIPOS[extname(arquivo)] || 'application/octet-stream' }).end(corpo);
    } catch { res.writeHead(404).end('404'); }
  });
  return new Promise((ok) => srv.listen(porta, '127.0.0.1', () => ok({ fechar: () => new Promise((f) => srv.close(f)) })));
}
