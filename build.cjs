const fs = require('node:fs');
const path = require('node:path');
const output = path.join(__dirname, 'dist');
fs.mkdirSync(output, { recursive: true });
for (const file of ['index.html', 'styles.css', 'app.js', 'bairros.js', 'imoveis.html', 'imoveis.js', 'imovel.html', 'imovel.js', 'imoveis-dados.json']) fs.copyFileSync(path.join(__dirname, file), path.join(output, file));
fs.cpSync(path.join(__dirname, 'assets'), path.join(output, 'assets'), { recursive: true });
console.log('Site estático gerado em dist/');

async function downloadPhotos() {
  const dataPath = path.join(output, 'imoveis-dados.json');
  const properties = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const directory = path.join(output, 'assets', 'imoveis-hd');
  fs.mkdirSync(directory, { recursive: true });
  const jobs = properties.flatMap(property => property.fotos.map((url, index) => ({ property, url, index })));
  async function worker() {
    while (jobs.length) {
      const { property, url, index } = jobs.shift();
      if (!url.startsWith('https://resizedimgs.vivareal.com/')) throw new Error('Fonte inesperada');
      let buffer;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
          if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw new Error('Imagem indisponível');
          buffer = Buffer.from(await response.arrayBuffer());
          if (buffer.length < 1000) throw new Error('Imagem inválida');
          break;
        } catch (error) { if (attempt === 2) throw error; }
      }
      const name = property.id + '-' + (index + 1) + '.webp';
      fs.writeFileSync(path.join(directory, name), buffer);
      property.fotos[index] = 'assets/imoveis-hd/' + name;
    }
  }
  await Promise.all(Array.from({ length: 5 }, worker));
  fs.writeFileSync(dataPath, JSON.stringify(properties));
  console.log('45 fotos originais em alta resolução hospedadas localmente.');
}
downloadPhotos().catch(error => { console.error(error); process.exitCode = 1; });
