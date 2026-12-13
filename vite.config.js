import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import viteCompression from 'vite-plugin-compression'

import { pageRenderer } from './scripts/render-pages.mjs'
import { searchGraph } from './scripts/search.mjs'
import { projects, projectPath, projectIndex } from './src/projects.js'

// GitHub Pages serves directory indexes without an SPA rewrite.
function projectPages() {
  let cdn
  return {
    name: 'portfolio-project-pages',
    enforce: 'post',
    configResolved(config) { cdn = config.env.VITE_IMAGE_CDN_BASE },
    transformIndexHtml(html, context) {
      const project = projects[projectIndex(context.path)]
      return html.replace('</head>', () => '<script type="application/ld+json">' + searchGraph(project) + '</script>\n  </head>')
    },
    async generateBundle(_, bundle) {
      const home = bundle['index.html'].source
      const render = await pageRenderer(cdn)
      const pages = []
      for (const project of [null, ...projects]) {
        const path = project ? projectPath(project[0]) : '/'
        const url = 'https://bitan.tech' + path
        pages.push(url)
        let html = home
        if (project) {
          const [, name, description] = project
          const title = name + ' | Bitan Mukherjee'
          html = home
            .replace(/<title>.*?<\/title>/, '<title>' + title + '</title>')
            .replace(/((?:property="og:title"|name="twitter:title") content=")[^"]*/g, '$1' + title)
            .replace(/((?:property="og:description"|name="(?:twitter:)?description") content=")[^"]*/g, '$1' + description)
            .replace(/"https:\/\/bitan\.tech\/"(?= \/>)/g, '"' + url + '"')
            .replace(/<link rel="preload" as="image"[^>]*>/, '')
            .replace(/<script type="application\/ld\+json">.*?<\/script>/, () => '<script type="application/ld+json">' + searchGraph(project) + '</script>')
        }
        const content = (await render(path)).replace(/^(?:<link [^>]+>)+/, '')
        html = html.replace('<div id="root"></div>', () => '<div id="root">' + content + '</div>')
        if (!html.includes('<h1')) this.error('Missing rendered content for ' + path)
        if (project) this.emitFile({ type: 'asset', fileName: path.slice(1) + 'index.html', source: html })
        else bundle['index.html'].source = html
      }
      this.emitFile({
        type: 'asset', fileName: 'sitemap.xml',
        source: '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
          pages.map(url => '<url><loc>' + url + '</loc></url>').join('') + '</urlset>'
      })
    }
  }
}

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    projectPages(),
    viteCompression({ algorithm: 'gzip' }),
    viteCompression({ algorithm: 'brotliCompress', ext: '.br' })
  ]
})
