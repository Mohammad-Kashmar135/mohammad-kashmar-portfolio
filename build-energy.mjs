import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

await build({
  entryPoints: ['energy-field.mjs'],
  outfile: 'assets/energy-field.bundle.mjs',
  bundle: true,
  format: 'esm',
  minify: true,
  target: 'es2020',
  plugins: [{
    name: 'local-three',
    setup(builder) {
      builder.onResolve({
        filter: /^https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.169\.0\/build\/three\.module\.js$/,
      }, () => ({ path: fileURLToPath(import.meta.resolve('three')) }));
    },
  }],
});
