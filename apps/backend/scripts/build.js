const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const outdir = path.join(__dirname, '../dist');

// Clean dist folder
if (fs.existsSync(outdir)) {
  fs.rmSync(outdir, { recursive: true });
}
fs.mkdirSync(outdir, { recursive: true });

// Bundle the backend
esbuild.buildSync({
  entryPoints: [path.join(__dirname, '../src/index.ts')],
  bundle: true,
  platform: 'node',
  target: 'node18',
  outfile: path.join(outdir, 'server.js'),
  external: ['@prisma/client'],
  format: 'cjs',
  sourcemap: false,
  minify: true,
});

console.log('Backend bundled successfully');

// Copy Prisma client
const prismaClientPath = path.join(__dirname, '../node_modules/.prisma/client');
const prismaDestPath = path.join(outdir, 'prisma-client');

fs.mkdirSync(prismaDestPath, { recursive: true });

// Copy essential Prisma files
const filesToCopy = [
  'schema.prisma',
  'index.js',
  'default.js',
  'wasm.js',
];

filesToCopy.forEach(file => {
  const src = path.join(prismaClientPath, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(prismaDestPath, file));
  }
});

// Copy query engine (Windows)
const engineFiles = fs.readdirSync(prismaClientPath).filter(f =>
  f.includes('query_engine') || f.includes('libquery') || f.endsWith('.dll.node') || f.endsWith('.node')
);

engineFiles.forEach(file => {
  fs.copyFileSync(
    path.join(prismaClientPath, file),
    path.join(prismaDestPath, file)
  );
});

console.log('Prisma client copied');

// Copy prisma schema
fs.copyFileSync(
  path.join(__dirname, '../prisma/schema.prisma'),
  path.join(outdir, 'schema.prisma')
);

// Copy database file if exists
const devDbPath = path.join(__dirname, '../prisma/dev.db');
if (fs.existsSync(devDbPath)) {
  fs.copyFileSync(devDbPath, path.join(outdir, 'data.db'));
  console.log('Database file copied');
}

// Create a wrapper that sets up Prisma correctly
const wrapperCode = `
const path = require('path');

// Set database path
const dbPath = path.join(__dirname, 'data.db');
process.env.DATABASE_URL = 'file:' + dbPath;

// Run the server
require('./server.js');
`;

fs.writeFileSync(path.join(outdir, 'index.js'), wrapperCode.trim());

console.log('Build complete! Output in dist/');
