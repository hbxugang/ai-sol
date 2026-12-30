import DefaultTheme from 'vitepress/theme'
import Catalog from './Catalog.vue'
import Diagram from './Diagram.vue'
import Layout from './Layout.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('Catalog', Catalog)
    app.component('Diagram', Diagram)
  }
}
