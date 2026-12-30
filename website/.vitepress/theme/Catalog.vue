<script setup>
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { ArrowRight, Clock3, LayoutGrid, List, BookOpen } from 'lucide-vue-next'

const { theme } = useData()
const articles = theme.value.articles
const categories = ['全部', ...new Set(articles.map(a => a.category))]
const active = ref('全部')
const list = ref(false)
const shown = computed(() => articles.filter(a => active.value === '全部' || a.category === active.value))
const articleLink = article => withBase(article.link + '.html')
const covers = import.meta.glob('./covers/*.png', { eager: true, import: 'default' })
const articleCover = article => covers[`./covers/${article.slug}.png`] || withBase('/ai-after-sales.png')
</script>

<template>
  <main class="catalog">
    <header class="masthead">
      <div class="wrap">
        <h1>企业 <span>AI</span> 解决方案白皮书</h1>
        <p>从业务场景出发，<span>拆解企业 AI 的应用方案与实施路径。</span></p>
        <a v-if="articles.length" :href="articleLink(articles[0])" class="read">
          开始阅读 <ArrowRight :size="18" />
        </a>
      </div>
    </header>
    <section class="wrap" aria-label="白皮书目录">
      <div class="tools">
        <div class="filters" role="group" aria-label="分类">
          <button v-for="item in categories" :key="item" :aria-pressed="active === item" @click="active = item">
            {{ item }}
          </button>
        </div>
        <div class="modes" role="group" aria-label="显示方式">
          <button title="网格视图" aria-label="网格视图" :aria-pressed="!list" @click="list = false"><LayoutGrid :size="18" /></button>
          <button title="列表视图" aria-label="列表视图" :aria-pressed="list" @click="list = true"><List :size="19" /></button>
        </div>
      </div>
      <div class="entries" :class="{ list }">
        <a v-for="a in shown" :key="a.slug" :href="articleLink(a)" class="entry" :data-topic="a.slug">
          <div class="cover">
            <img :src="articleCover(a)" alt="" />
          </div>
          <div class="copy">
            <h2>{{ a.title }} <ArrowRight :size="20" /></h2>
            <p>{{ a.description }}</p>
            <div class="meta">
              <BookOpen :size="15" /> {{ a.category }}
              <i></i><Clock3 :size="14" /> {{ a.minutes }} 分钟阅读
            </div>
          </div>
        </a>
      </div>
    </section>
  </main>
  <footer class="wrap signature">© {{ new Date().getFullYear() }} 企业 AI 解决方案白皮书</footer>
</template>
