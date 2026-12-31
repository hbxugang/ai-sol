import { defineConfig } from 'vitepress'
import { collect } from './content.mjs'

const { articles, catalog, sources } = collect()
const groups = Object.entries(Object.groupBy(articles, a => a.category)).map(([text, pages]) => ({
  text, items: pages.map(a => ({ text: a.title, link: a.link }))
}))

export default defineConfig({
  base: '/ai-sol/',
  outDir: '../docs',
  title: '企业 AI 解决方案白皮书',
  description: '从真实业务场景出发，拆解企业 AI 的应用方案与实施路径。',
  lang: 'zh-CN',
  srcDir: '.content',
  cleanUrls: false,
  head: [['link', { rel: 'icon', href: '/ai-sol/book.png' }]],
  vite: {
    publicDir: '../public',
    plugins: [{
      name: 'watch-articles',
      apply: 'serve',
      configResolved(config) {
        config.vitepress.configDeps.push(...sources)
      }
    }]
  },
  themeConfig: {
    siteTitle: '企业 AI 白皮书',
    logo: '/book.png',
    articles: catalog,
    nav: [
      { text: '首页', link: '/' },
      ...groups.map(group => group.items.length > 1 ? group : { text: group.text, link: group.items[0].link }),
    ],
    sidebar: groups,
    outline: { label: '本页目录', level: 2 },
    sidebarMenuLabel: '文档目录',
    outlineTitle: '本页目录',
    returnToTopLabel: '回到顶部',
    darkModeSwitchLabel: '深色模式',
    lightModeSwitchTitle: '切换至浅色模式',
    darkModeSwitchTitle: '切换至深色模式',
    docFooter: { prev: '上一篇', next: '下一篇' },
    search: {
      provider: 'local',
      options: {
        miniSearch: {
          options: {
            tokenize: text => {
              const words = text.match(/[\p{Script=Han}]|[a-zA-Z0-9]+/gu) || []
              const pairs = Array.from(text.matchAll(/(?=(\p{Script=Han}{2}))/gu), m => m[1])
              return words.concat(pairs)
            }
          },
          searchOptions: { combineWith: 'AND', fuzzy: false }
        },
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            displayDetails: '显示详细内容', resetButtonTitle: '清空', backButtonTitle: '返回',
            noResultsText: '未找到相关内容',
            footer: { selectText: '打开', navigateText: '切换', closeText: '关闭' }
          }
        }
      }
    }
  },
  markdown: {
    config(md) {
      const fence = md.renderer.rules.fence
      md.renderer.rules.fence = (tokens, idx, ...rest) => {
        const token = tokens[idx]
        if (token.info.trim() !== 'mermaid') return fence(tokens, idx, ...rest)
        return '<Diagram source="' + encodeURIComponent(token.content) + '" />\n'
      }
    }
  }
})
