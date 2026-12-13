import { build } from 'esbuild'
import { Buffer } from 'node:buffer'

// Compile the same components as the browser. Plotly draws only inside effects.
export async function pageRenderer(cdn) {
  const result = await build({
    stdin: {
      resolveDir: '.',
      loader: 'jsx',
      contents: `
        import { PassThrough } from 'node:stream'
        import { renderToPipeableStream } from 'react-dom/server'
        import App from './src/App.jsx'
        export function render(pathname) {
          return new Promise((resolve, reject) => {
            const output = new PassThrough()
            output.setEncoding('utf8')
            let html = ''
            output.on('data', chunk => { html += chunk })
            output.on('end', () => resolve(html))
            output.on('error', reject)
            const stream = renderToPipeableStream(<App pathname={pathname} />, {
              onError: reject,
              onAllReady() { stream.pipe(output) }
            })
          })
        }
      `
    },
    bundle: true, write: false, platform: 'node', format: 'esm', jsx: 'automatic',
    banner: { js: 'import {createRequire} from "node:module"; const require=createRequire(process.cwd()+"/package.json");' },
    define: {
      'process.env.NODE_ENV': '"production"',

      'import.meta.env.BASE_URL': '"/"',
      'import.meta.env.VITE_IMAGE_CDN_BASE': JSON.stringify(cdn || '')
    },
    loader: { '.css': 'empty' },
    plugins: [{
      name: 'skip-browser-charts',
      setup(builder) {
        builder.onResolve({ filter: /^plotly\.js-basic-dist-min$/ }, () => ({path:'chart',namespace:'static'}))
        builder.onLoad({filter:/.*/,namespace:'static'}, () => ({contents:'export default {}'}))
      }
    }]
  })
  const module = await import('data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].contents).toString('base64'))
  return module.render
}
