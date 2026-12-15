const fs = require('node:fs');
const path = require('node:path');
const output = path.join(__dirname, 'dist');
fs.mkdirSync(output, { recursive: true });
for (const file of ['index.html', 'styles.css', 'app.js', 'bairros.js', 'imoveis.html', 'imoveis.js', 'imovel.html', 'imovel.js', 'imoveis-dados.json']) fs.copyFileSync(path.join(__dirname, file), path.join(output, file));
fs.cpSync(path.join(__dirname, 'assets'), path.join(output, 'assets'), { recursive: true });
console.log('Site estático gerado em dist/');
