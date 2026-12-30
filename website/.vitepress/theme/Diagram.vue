<script setup>
import { onMounted, ref } from 'vue'

const props = defineProps({ source: String })
const svg = ref('')
const failed = ref(false)
const source = decodeURIComponent(props.source)
onMounted(async () => {
  try {
    const { default: mermaid } = await import('mermaid')
    mermaid.initialize({
      startOnLoad: false, theme: 'base',
      themeVariables: {
        primaryColor: '#eef5ff', primaryBorderColor: '#7296e2',
        primaryTextColor: '#1b2b43', lineColor: '#64748b', secondaryColor: '#f2fcf5',
        tertiaryColor: '#fff9eb', fontFamily: 'system-ui, sans-serif'
      }
    })
    const result = await mermaid.render('diagram-' + crypto.randomUUID(), source)
    svg.value = result.svg
  } catch (error) {
    console.error(error)
    failed.value = true
  }
})
</script>

<template>
  <pre v-if="failed">{{ source }}</pre>
  <figure v-else class="diagram" aria-label="业务流程图">
    <div v-if="svg" v-html="svg"></div>
    <span v-else>正在绘制流程图…</span>
  </figure>
</template>
