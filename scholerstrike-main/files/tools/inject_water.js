// Gera data/water.js a partir de assets/ground/water_frames/
const fs = require('fs');
const path = require('path');

const waterFolder = path.join(__dirname, '..', 'assets', 'ground', 'water_frames');
const jsPath = path.join(__dirname, '..', 'data', 'water.js');

if (!fs.existsSync(waterFolder)) {
  console.error('ERRO: A pasta "assets/ground/water_frames" não foi encontrada.');
  process.exit(1);
}

const files = fs.readdirSync(waterFolder)
  .filter(f => /\.(png|jpg|jpeg|webp)$/i.test(f))
  .sort();

if (files.length === 0) {
  console.error('ERRO: Nenhuma imagem encontrada em "assets/ground/water_frames"!');
  process.exit(1);
}

console.log(`Encontrados ${files.length} frames de água. A gerar data/water.js...`);

let jsContent = 'window.WATER_FRAMES = [\n';
files.forEach((file, idx) => {
  const p = path.join(waterFolder, file);
  const b64 = fs.readFileSync(p).toString('base64');
  let ext = file.split('.').pop().toLowerCase();
  if (ext === 'jpg') ext = 'jpeg';
  jsContent += `  "data:image/${ext};base64,${b64}"${idx < files.length - 1 ? ',' : ''}\n`;
});
jsContent += '];\n';

fs.writeFileSync(jsPath, jsContent);
console.log('✅ water.js gerado com sucesso!');
