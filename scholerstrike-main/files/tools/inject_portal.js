// Gera data/portal.js a partir de assets/portal/
//   portal_longe/        -> animação ao aproximar-se do portal  (window.PORTAL_FRAMES.far)
//   portal_teleportando/ -> animação ao entrar no portal        (window.PORTAL_FRAMES.tele)
// Os frames são ordenados pelos números no nome do ficheiro.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'assets', 'portal');
const jsPath = path.join(__dirname, '..', 'data', 'portal.js');

function load(folder) {
    const dir = path.join(root, folder);
    if (!fs.existsSync(dir)) {
        console.error(`ERRO: A pasta "${folder}" não foi encontrada em assets/portal.`);
        process.exit(1);
    }
    const nums = f => (f.match(/\d+/g) || []).map(Number);
    const files = fs.readdirSync(dir)
        .filter(f => /\.(png|jpg|jpeg|webp)$/i.test(f))
        .sort((a, b) => {
            const na = nums(a), nb = nums(b);
            for (let i = 0; i < Math.max(na.length, nb.length); i++) {
                const d = (na[i] || 0) - (nb[i] || 0);
                if (d) return d;
            }
            return a.localeCompare(b);
        });
    if (!files.length) {
        console.error(`ERRO: Nenhuma imagem em "${folder}"!`);
        process.exit(1);
    }
    console.log(`${folder}: ${files.join(', ')}`);
    return files.map(f => {
        let ext = f.split('.').pop().toLowerCase();
        if (ext === 'jpg') ext = 'jpeg';
        return `data:image/${ext};base64,${fs.readFileSync(path.join(dir, f)).toString('base64')}`;
    });
}

const far = load('portal_longe');
const tele = load('portal_teleportando');

const arr = a => '[\n' + a.map(s => `    "${s}"`).join(',\n') + '\n  ]';
fs.writeFileSync(jsPath, `window.PORTAL_FRAMES = {\n  far: ${arr(far)},\n  tele: ${arr(tele)}\n};\n`);
console.log('✅ portal.js gerado com sucesso!');
