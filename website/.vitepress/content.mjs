import { copyFileSync, globSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, extname, resolve } from 'node:path'
import matter from 'gray-matter'

const root = resolve('..')
const output = resolve('.content')

export function collect() {
  const articles = []
  const names = new Map()
  const slugs = new Set(['index', 'about', '404'])
  const files = globSync('**/*.md', {
    cwd: root, exclude: ['website/**', 'docs/**', 'tools/**', 'output/**', '**/*.excalidraw.md', '**/node_modules/**']
  })
  for (const file of files) {
    const raw = readFileSync(resolve(root, file), 'utf8')
    if (!raw.startsWith('---')) continue
    const { data, content } = matter(raw)
    if (data.publish !== true) continue
    const { title, description, category, slug, order = 100 } = data
    if (!title || !description || !category || !slug || !/^[a-z0-9-]+$/.test(slug) || slugs.has(slug)) {
      throw Error(file + ' 的标题、描述、分类或网址缺失，或网址无效、重复')
    }
    slugs.add(slug)
    const link = '/' + slug
    names.set(file.slice(0, -3), link)
    const short = basename(file, '.md')
    names.set(short, names.has(short) && names.get(short) !== link ? null : link)
    const minutes = Math.ceil(content.replace(/\s/g, '').length / 350)
    // 首次部署前还没有成功时间，新文先排在首页最前。
    const publishedAt = data.publishedAt == null ? Infinity : Date.parse(data.publishedAt)
    if (Number.isNaN(publishedAt)) throw Error(file + ' 的 publishedAt 无效')
    articles.push({ file, content, publishedAt, meta: { title, description, category, link, slug, order, minutes } })
  }
  articles.sort((a, b) => a.meta.order - b.meta.order)

  // 只将收录的正文与其引用的图片放进独立的构建目录。
  rmSync(output, { recursive: true, force: true })
  mkdirSync(resolve(output, 'images'), { recursive: true })
  writeFileSync(resolve(output, 'index.md'), '---\nlayout: page\nsidebar: false\nsearch: false\n---\n\n<Catalog />\n')
  for (const { file, content, meta } of articles) {
    let count = 0
    function image(path, alt) {
      const src = realpathSync(resolve(root, dirname(file), decodeURI(path)))
      const ext = extname(src).toLowerCase()
      if (!src.startsWith(root + '/') || !/^\.(png|svg|jpe?g|webp|gif)$/.test(ext)) {
        throw Error(file + ' 引用了无效图片 ' + path)
      }
      const dest = 'images/' + meta.slug + '-' + ++count + ext
      copyFileSync(src, resolve(output, dest))
      return '![' + alt + '](./' + dest + ')'
    }
    const body = content
      .replace(/!\[([^\]]*)\]\((?!https?:\/\/)([^)]+)\)/g, (_, alt, path) => image(path, alt))
      .replace(/!\[\[([^|\]]+)(?:\|([^\]]+))?\]\]/g, (_, path, alt) => image(path, alt || basename(path)))
      .replace(/\[\[([^|\]]+)(?:\|([^\]]+))?\]\]/g, (_, target, label) => {
        const [note, section] = target.split('#')
        const link = note ? names.get(note.replace(/\.md$/, '')) : meta.link
        if (!link) throw Error(file + ' 引用了未收录或重名的笔记 ' + note)
        const hash = section ? '#' + section.trim().toLowerCase().replace(/\s+/g, '-') : ''
        return '[' + (label || section || basename(note)) + '](' + link + hash + ')'
      })
    writeFileSync(resolve(output, meta.slug + '.md'), '---\n' + JSON.stringify(meta) + '\n---\n' + body)
  }
  return {
    articles: articles.map(a => a.meta),
    catalog: [...articles].sort((a, b) => b.publishedAt - a.publishedAt).map(a => a.meta),
    sources: articles.map(a => resolve(root, a.file))
  }
}
