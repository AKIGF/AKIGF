import { nextTick, onBeforeUnmount, onMounted, provide, ref } from 'vue'
import { onContentUpdated, useData, useRouter } from 'vitepress'

/*
 * 动效中由脚本实现的部分，样式见 motion.css。
 * html 的 data-motion 由 config.mts 中的一段脚本在页面显示之前设置：
 * on   全部动效
 * less 系统要求减少动态效果，或访问者已选择暂停。所有内容均不移动，仅有淡入和变色
 */

const html = () => document.documentElement
const moving = () => html().dataset.motion === 'on'

/* 动效的多少。不少 Windows 用户为求流畅关闭了系统动画，浏览器会视为要求减少动态效果，因此首页的横条上设有播放按钮 */

const system = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'less' : 'on')

/** 访问者的选择保存于此，由 config.mts 中的脚本读取。浏览器不允许保存时，仅对当前打开的页面有效 */
const choice = {
  key: 'akigf-motion',
  get storage() {
    try {
      return localStorage
    } catch {}
  },
}

function use(motion: string) {
  // 滚动时已出现过的内容留在原处，不再重复出现
  document.querySelectorAll<HTMLElement>('[data-reveal="in"]').forEach((el) => (el.dataset.reveal = 'done'))
  html().dataset.motion = motion
}

/** 暂停或播放全站的动效。选择与系统设置一致时无须保存，此后随系统设置变化 */
export function toggleMotion() {
  const motion = moving() ? 'less' : 'on'
  use(motion)
  if (motion === system()) choice.storage?.removeItem(choice.key)
  else choice.storage?.setItem(choice.key, motion)
}

/* 换页和切换深浅色 */

let latest: ViewTransition | undefined

/** 以浏览器的视图过渡更新页面，不支持的浏览器则直接更新。kind 为 docs 时，左侧目录留在原处；减少动效时，整页淡入 */
function change(kind: 'page' | 'docs' | 'theme', update: () => Promise<unknown>) {
  if (!document.startViewTransition) return void update()
  html().dataset.transition = moving() ? kind : 'fade'
  html().dataset.leaving = ''
  const view: ViewTransition = (latest = document.startViewTransition(() => {
    if (view === latest) delete html().dataset.leaving // 旧页面的画面已经留存，此后均为新页面
    return update()
  }))
  view.ready.catch(() => {}) // 连续点击时，前一次会被跳过，不视为错误
  view.finished.finally(() => {
    if (view === latest) delete html().dataset.transition
  })
}

/* 英文小标签：初为乱码，再自左至右逐个字母还原 */

const letters = 'ABCDEFGHJKLMNPRSTUVXYZ0123456789/'
const decoding = new WeakSet<HTMLElement>()

function decode(el: HTMLElement) {
  if (!moving() || decoding.has(el)) return
  decoding.add(el)
  const text = el.textContent!
  const start = performance.now()
  let last = 0
  el.style.width = `${el.getBoundingClientRect().width}px` // 字母宽窄不一，须先固定宽度，以免相邻的文字随之抖动
  const frame = (now: number) => {
    const done = Math.floor((now - start - 160) / 35)
    if (done >= text.length) {
      el.textContent = text
      el.style.width = ''
      decoding.delete(el)
      return
    }
    if (now - last > 45) {
      last = now
      el.textContent = [...text]
        .map((letter, i) => (i < done || letter === ' ' ? letter : letters[Math.floor(Math.random() * letters.length)]))
        .join('')
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}

/* 鼠标移至首页的卡片和标志时：笔画穿出后返回，卡片上划过一道光 */

/** 叠加于 motion.css 的动画之上，鼠标移开后仍会播放完毕。前一次尚未结束时，不重新开始 */
function play(link: Element) {
  if (!moving() || link.getAnimations({ subtree: true }).some(({ id }) => id === 'play')) return
  const curve = (name: string) => getComputedStyle(link).getPropertyValue(name)
  const options = { id: 'play', duration: 900 }
  const easing = curve('--settle')
  for (const stroke of link.querySelectorAll('.stroke, .cuts')) {
    if (parseFloat(getComputedStyle(stroke).translate)) continue // 正在播放自身的循环动画
    stroke.animate(
      [
        { translate: '0 0', easing },
        { translate: 'var(--out)', offset: 0.45 },
        { translate: 'var(--back)', offset: 0.4501, easing },
      ],
      options,
    )
  }
  if (link.matches('.game'))
    link.animate({ translate: ['-100% 0', '100% 0'] }, { ...options, easing: curve('--sweep'), pseudoElement: '::after' })
}

/* 搜索框，见 SearchBox.vue */

let closed: Promise<unknown> | undefined

/** 将打开时的动画倒放至结束。尚未完全打开即关闭时，自当时的状态倒放 */
export function rewind(opening: Animation[]) {
  for (const animation of opening) {
    animation.playbackRate = -Number(animation.effect!.getComputedTiming().endTime) / 250
    animation.play()
  }
  return (closed = Promise.allSettled(opening.map(({ finished }) => finished)))
}

/* 滚动至可见时才出现的内容 */

const blocks =
  '.entry, .notice, .apps li, .credit, .vp-doc > div > :not(h1, [data-game], .credits), .vp-doc [data-game] > :not(h1), .VPDocFooter, .site-footer'

/** 同时出现的各部分按 --n 依次错开，表格和代码的各行按 --row 错开 */
const show = (entries: IntersectionObserverEntry[], observer: IntersectionObserver) =>
  entries
    .filter((entry) => entry.isIntersecting)
    .forEach(({ target }, n) => {
      const el = target as HTMLElement
      observer.unobserve(el)
      el.style.setProperty('--n', `${Math.min(n, 10)}`)
      el.querySelectorAll<HTMLElement>('tr, .line').forEach((row, i) => row.style.setProperty('--row', `${Math.min(i, 16)}`))
      el.dataset.reveal = 'in'
    })

/** 仅在最外层的布局中调用一次 */
export function useMotion() {
  const { isDark, site } = useData()
  const router = useRouter()

  /** 等候片刻后，新页面仍未打开 */
  const waiting = ref(false)

  provide('toggle-appearance', ({ currentTarget }: MouseEvent) => {
    const { x, y, width, height } = (currentTarget as HTMLElement).getBoundingClientRect()
    html().style.setProperty('--x', `${x + width / 2}px`)
    html().style.setProperty('--y', `${y + height / 2}px`)
    change('theme', async () => {
      isDark.value = !isDark.value
      await nextTick()
    })
  })

  let first = true
  let blockObserver: IntersectionObserver
  let captionObserver: IntersectionObserver
  let loopObserver: IntersectionObserver

  onContentUpdated(() => {
    blockObserver ??= new IntersectionObserver(show)
    captionObserver ??= new IntersectionObserver((entries, observer) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        decode(target as HTMLElement)
      }
    })
    // 不可见的循环动画予以暂停，以节省电量
    loopObserver ??= new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) target.toggleAttribute('data-away', !isIntersecting)
    })

    // 首次打开时，屏幕内的内容已经显示，仅处理尚未显示的部分
    const hidden = [...document.querySelectorAll<HTMLElement>(blocks)].filter(
      (el) => !el.dataset.reveal && !(first && el.getBoundingClientRect().top < innerHeight),
    )
    first = false
    for (const el of hidden) {
      el.dataset.reveal = 'wait'
      blockObserver.observe(el)
    }
    document.querySelectorAll('.decode').forEach((el) => captionObserver.observe(el))
    document.querySelectorAll('[data-loop]').forEach((el) => loopObserver.observe(el))
  })

  /* 鼠标：首页的卡片随之倾斜；移至链接时，小标签重新还原一次，笔画也移动一次 */

  let tilted: HTMLElement | null = null

  function tilt({ target, clientX, clientY, pointerType }: PointerEvent) {
    const card = moving() && pointerType === 'mouse' ? (target as Element).closest<HTMLElement>('.game') : null
    if (tilted && tilted !== card) {
      tilted.style.removeProperty('--px')
      tilted.style.removeProperty('--py')
    }
    tilted = card
    if (!card) return
    const { left, top, width, height } = card.getBoundingClientRect()
    card.style.setProperty('--px', (((clientX - left) / width) * 2 - 1).toFixed(3))
    card.style.setProperty('--py', (((clientY - top) / height) * 2 - 1).toFixed(3))
  }

  function enter({ target, relatedTarget }: PointerEvent) {
    const link = (target as Element).closest('a')
    if (!link || link.contains(relatedTarget as Node | null)) return
    link.querySelectorAll<HTMLElement>('.decode').forEach(decode)
    play(link)
  }

  /** 以键盘选中时，效果与鼠标移入相同 */
  function focus({ target }: FocusEvent) {
    if ((target as Element).matches('a:focus-visible')) play(target as Element)
  }

  /** 换页动画尚未结束时，屏幕上仅为画面，无法点击下方的链接：此时立即结束动画，并将本次点击转交该处的链接或按钮 */
  function pass({ target, clientX, clientY }: MouseEvent) {
    if (target !== html() || !html().dataset.transition) return
    latest!.skipTransition()
    latest!.finished.then(() => document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>('a, button')?.click())
  }

  onMounted(() => {
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => {
      if (!choice.storage?.getItem(choice.key)) use(system())
    })
    document.body.addEventListener('pointermove', tilt, { passive: true })
    document.body.addEventListener('pointerover', enter, { passive: true })
    document.body.addEventListener('focusin', focus)
    document.addEventListener('click', pass)

    let timer = 0
    const arrived = () => {
      clearTimeout(timer)
      waiting.value = false
    }
    router.onBeforePageLoad = () => {
      arrived()
      timer = window.setTimeout(() => (waiting.value = true), 400)
    }
    const sidebars = Object.keys(site.value.locales.root.themeConfig.sidebar)
    router.onAfterPageLoad = async (to) => {
      arrived()
      await closed // 经由搜索结果进入时，须等待搜索框收起
      const docs = [router.route.path, to].every((path) => sidebars.some((base) => path.startsWith(base)))
      return new Promise<void>((show) =>
        change(docs ? 'docs' : 'page', async () => {
          show() // 此时旧页面的画面已经留存，由 VitePress 换入新页面
          await new Promise((done) => setTimeout(done)) // 等待替换完成
        }),
      )
    }
    router.onAfterRouteChange = arrived // 新页面未能打开时，onAfterPageLoad 不会执行
  })

  onBeforeUnmount(() => {
    document.body.removeEventListener('pointermove', tilt)
    document.body.removeEventListener('pointerover', enter)
    document.body.removeEventListener('focusin', focus)
    document.removeEventListener('click', pass)
  })

  return { waiting }
}
