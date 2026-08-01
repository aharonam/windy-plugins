import esbuild from 'esbuild';
import sveltePlugin from 'esbuild-svelte';
import sveltePreprocess from 'svelte-preprocess';

const watch = process.argv.includes('--watch');

const options = {
  entryPoints: ['src/plugin.svelte'],
  bundle: true,
  format: 'iife',
  outfile: 'dist/plugin.js',
  plugins: [sveltePlugin({ preprocess: sveltePreprocess() })],
  logLevel: 'info',
};

if (watch) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  console.log('Watching for changes...');
} else {
  await esbuild.build(options);
}
