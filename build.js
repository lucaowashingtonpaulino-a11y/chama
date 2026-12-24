// Copia os arquivos do app para www/, a pasta que o Capacitor empacota (sem node_modules, testes etc.).
const fs = require('fs');
const FILES = ['index.html', 'style.css', 'data.js', 'logic.js', 'art.js', 'fire.js', 'cloud.js', 'app.js', 'glass.js', 'tabbar.js', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'manifest.json', 'sw.js'];
fs.rmSync('www', { recursive: true, force: true });
fs.mkdirSync('www');
for (const f of FILES) fs.copyFileSync(f, `www/${f}`);
console.log(`www/ pronto (${FILES.length} arquivos)`);
