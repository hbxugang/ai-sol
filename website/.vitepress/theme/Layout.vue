<script setup>
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import { ref } from 'vue'
import { Clock3, X } from 'lucide-vue-next'

const { frontmatter } = useData()
const preview = ref()
const image = ref('')
function zoom(event) {
  const target = event.target.closest('.vp-doc img, .vp-doc .diagram svg')
  if (!target) return
  if (target.src) {
    image.value = target.src
  } else {
    const svg = target.cloneNode(true)
    svg.setAttribute('width', target.viewBox.baseVal.width)
    svg.setAttribute('height', target.viewBox.baseVal.height)
    image.value = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg))
  }
  preview.value.showModal()
  preview.value.querySelector('.zoom-scroll').scrollTo(0, 0)
}
</script>

<template>
  <DefaultTheme.Layout @click="zoom">
    <template #doc-before>
      <div v-if="frontmatter.category" class="article-info">
        <span>{{ frontmatter.category }}</span>
        <Clock3 :size="15" /> 约 {{ frontmatter.minutes }} 分钟
      </div>
    </template>
    <template #layout-bottom>
      <dialog ref="preview" aria-label="图片预览" @click="preview.close()">
        <button title="关闭预览" aria-label="关闭预览"><X /></button>
        <div class="zoom-scroll"><img v-if="image" :src="image" alt="放大预览" /></div>
      </dialog>
    </template>
  </DefaultTheme.Layout>
</template>
