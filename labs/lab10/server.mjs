import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';

const PORT = 3000;

// Diretório público onde os arquivos estáticos estão localizados
const PUBLIC_DIR = path.resolve(import.meta.dirname, 'public');

// Mapeamento de extensões para MIME types
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const server = http.createServer(async (req, res) => {
  try {
    // 1. Extrair o caminho da URL (ignorando query strings)
    const { pathname } = new URL(req.url, `http://${req.headers.host}`);

    // TODO 1: Mapear a rota raiz para index.html
    const requestedPath = pathname === '/' ? '/index.html' : pathname;

    // TODO 2: Resolver o caminho absoluto do arquivo
    const filePath = path.resolve(PUBLIC_DIR, `.${requestedPath}`);

    // TODO 3: Segurança contra Path Traversal
    if (!filePath.startsWith(PUBLIC_DIR + path.sep)) {
      res.writeHead(403, {
        'Content-Type': 'text/plain; charset=utf-8'
      });
      return res.end('403 - Acesso negado.');
    }

    // TODO 4: Identificar a extensão e o MIME type
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    // TODO 5: Ler o arquivo de forma assíncrona
    const content = await fs.readFile(filePath);

    res.writeHead(200, {
      'Content-Type': contentType
    });

    return res.end(content);

  } catch (err) {

    // TODO 6: Exibir a página 404 personalizada
    if (err.code === 'ENOENT') {
      try {
        const notFoundPath = path.join(PUBLIC_DIR, '404.html');
        const content = await fs.readFile(notFoundPath);

        res.writeHead(404, {
          'Content-Type': 'text/html; charset=utf-8'
        });

        return res.end(content);

      } catch {
        res.writeHead(404, {
          'Content-Type': 'text/plain; charset=utf-8'
        });

        return res.end('404 - Recurso não encontrado.');
      }
    }

    // Erro interno inesperado
    console.error('Erro no servidor:', err);

    res.writeHead(500, {
      'Content-Type': 'text/plain; charset=utf-8'
    });

    return res.end('500 - Erro interno no servidor.');
  }
});

server.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
