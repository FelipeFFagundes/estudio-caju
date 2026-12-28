import fs from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'
import { fichas, type Ficha } from './src/app/projetos'

const SITE = 'https://estudiocaju.com'
const IMAGENS = 'src/images/projetos'
// Above this size WhatsApp shows the link without its picture
const LIMITE_DA_PREVIA = 600 * 1024

const escapar = (texto: string) => texto.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Same page as the home, with the head of one project: title, description and what WhatsApp shows with the link.
function comCabecalho(html: string, ficha: Ficha, imagem?: string) {
  const titulo = escapar(`${ficha.title} · Estúdio Caju`)
  const descricao = escapar(`${ficha.category}, ${ficha.area}, ${ficha.location}`)
  const url = `${SITE}/projetos/${ficha.slug}/`
  const og = {
    type: 'article',
    site_name: 'Estúdio Caju',
    locale: 'pt_BR',
    title: titulo,
    description: descricao,
    url,
    ...(imagem && { image: imagem, 'image:alt': escapar(ficha.title) }),
  }
  const linhas = [
    `<link rel="canonical" href="${url}" />`,
    ...Object.entries(og).map(([nome, valor]) => `<meta property="og:${nome}" content="${valor}" />`),
  ]
  return html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${titulo}</title>`)
    .replace(/<meta\s+name="description"[^>]*>/, () => `<meta name="description" content="${descricao}" />`)
    .replace('</head>', () => `  ${linhas.join('\n    ')}\n  </head>`)
}

// The picture for the link: capa/previa, else the 3D of the pair, else the first of the gallery.
function acharPrevia(raiz: string, pasta: string) {
  const listar = (dir: string) =>
    fs.existsSync(dir)
      ? fs.readdirSync(dir).filter((a) => /\.(jpe?g|png|webp)$/i.test(a)).sort((a, b) => a.localeCompare(b)).map((a) => path.join(dir, a))
      : []
  const daPasta = path.join(raiz, IMAGENS, pasta)
  const daCapa = listar(path.join(daPasta, 'capa'))
  const chamada = (nome: string) => daCapa.find((a) => path.parse(a).name === nome)
  return chamada('previa') ?? chamada('3d') ?? listar(daPasta)[0]
}

// Creates /projetos/<slug>/index.html for every entry of src/app/projetos.ts. The host serves plain files, and WhatsApp
// reads only the HTML, so each project needs a file of its own.
export function paginasDeProjeto(): Plugin {
  let raiz = ''
  return {
    name: 'paginas-de-projeto',
    enforce: 'post',
    configResolved(config) {
      raiz = config.root
    },
    // Development server: every address answers with the home's HTML, so only the head changes
    transformIndexHtml(html, ctx) {
      const slug = ctx.originalUrl?.match(/^\/projetos\/([^/?#]+)/)?.[1]
      const ficha = fichas.find((f) => f.slug === slug)
      return ficha ? comCabecalho(html, ficha) : html
    },
    generateBundle(_, arquivos) {
      const inicio = arquivos['index.html']
      if (inicio?.type !== 'asset') this.error('O build não gerou o index.html, base das páginas de projeto.')
      // /projetos/ without a project's name: the home page, which then opens at the list (useAncora)
      this.emitFile({
        type: 'asset',
        fileName: 'projetos/index.html',
        source: String(inicio.source).replace('</head>', () => `  <link rel="canonical" href="${SITE}/" />\n  </head>`),
      })
      const usados = new Set<string>()
      for (const ficha of fichas) {
        if (!/^[a-z0-9-]+$/.test(ficha.slug)) this.error(`Projeto "${ficha.title}": o slug "${ficha.slug}" só pode ter letras minúsculas sem acento, números e hífen.`)
        if (usados.has(ficha.slug)) this.error(`Dois projetos usam o slug "${ficha.slug}". Cada um precisa do seu.`)
        usados.add(ficha.slug)
        const previa = acharPrevia(raiz, ficha.pasta)
        if (!previa) this.error(`Projeto "${ficha.title}": nenhuma imagem em ${IMAGENS}/${ficha.pasta}.`)
        const source = fs.readFileSync(previa)
        if (source.length > LIMITE_DA_PREVIA) this.warn(`Projeto "${ficha.title}": a imagem da prévia passa de 600 KB, e o WhatsApp pode não mostrar. Ponha uma menor em capa/previa.jpg.`)
        const imagem = this.emitFile({ type: 'asset', name: `${ficha.slug}-previa${path.extname(previa).toLowerCase()}`, source })
        this.emitFile({
          type: 'asset',
          fileName: `projetos/${ficha.slug}/index.html`,
          source: comCabecalho(String(inicio.source), ficha, `${SITE}/${this.getFileName(imagem)}`),
        })
      }
    },
  }
}
