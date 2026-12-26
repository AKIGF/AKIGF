import DefaultTheme from 'vitepress/theme-without-fonts'
import type { Theme } from 'vitepress'
import Apps from './Apps.vue'
import Credit from './Credit.vue'
import FileBlock from './FileBlock.vue'
import Home from './Home.vue'
import Join from './Join.vue'
import Keys from './Keys.vue'
import Layout from './Layout.vue'
import './style.css'
import './motion.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('Home', Home)
    app.component('Apps', Apps)
    app.component('Join', Join)
    app.component('Keys', Keys)
    app.component('Credit', Credit)
    app.component('FileBlock', FileBlock)
  },
} satisfies Theme
