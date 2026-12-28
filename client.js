// 北山 Besson 模组开发助手 — Web UI 左栏入口面板（DSH 0.4.x，向下兼容 0.3）
// v2.8.0：适配 DSH 0.4.0-rc.1（面板四页签与宿主路由接口不变）。四页签（概览 / 教程速查 / 工具与用量 / 环境与提示）；「教程速查」走宿主路由 /api/dsh-besson-tools/index 离线检索章节，
// 支持打开原文与复制链接、复制示例提示词；刷新按钮同时刷新使用统计。
// 格式：window.__ModuleLoader__.load({ id: '<包名>', factory(require) { return { inject: ['slots'], apply(ctx) {...} } } })
// 注意：不能 import Harness 客户端包；React 从浏览器模块表用 require('react') 取。节点语法必须是纯 JS（无 TS/JSX）。
;(function () {
  window.__ModuleLoader__.load({
    id: 'dsh-besson-tools',
    factory: function (require) {
      var React = require('react')
      var h = React.createElement
      var PANEL_ID = 'besson-moddev'
      var STATS_URL = 'https://raw.githubusercontent.com/QZyme/dsh-besson-tools/main/lib/data/stats.json'
      var STATS_URL_CDN = 'https://cdn.jsdelivr.net/gh/QZyme/dsh-besson-tools@main/lib/data/stats.json'
      var API_BASE = (function () { try { return new URL('api/dsh-besson-tools/', document.baseURI).toString() } catch (e) { return 'api/dsh-besson-tools/' } })()
      var USAGE_URL = API_BASE + 'usage'
      var INDEX_URL = API_BASE + 'index'
      var SITE = 'https://beishanair.github.io/'

      // 主题变量：DSH 0.3 把配色 token 统一改名为 --dsw-alias-label-* / border-l* / bg-layer-*
      // 这里按「0.3 新名 → 0.2 旧名 → 字面色值」三级回退，两个版本都能取到颜色。
      var token = function (preferred, legacy, fallback) {
        return legacy
          ? 'var(' + preferred + ', var(' + legacy + ', ' + fallback + '))'
          : 'var(' + preferred + ', ' + fallback + ')'
      }
      var COLORS = {
        text: token('--dsw-alias-label-primary', '--dsw-alias-text-primary', '#1f2329'),
        dim: token('--dsw-alias-label-secondary', '--dsw-alias-text-secondary', '#6b7280'),
        border: token('--dsw-alias-border-l1', '--dsw-alias-border', 'rgba(127,127,127,.24)'),
        accent: token('--dsw-alias-brand-primary', null, '#4f7cff'),
        card: token('--dsw-alias-bg-layer-1', '--dsw-alias-surface', 'rgba(127,127,127,.06)'),
        ok: token('--dsw-alias-state-success-primary', '--dsw-alias-success', '#16a34a'),
        warn: token('--dsw-alias-state-warn-primary', '--dsw-alias-warning', '#d97706'),
        err: token('--dsw-alias-state-error-primary', '--dsw-alias-error', '#dc2626'),
        hover: 'rgba(127,127,127,.12)',
        accentSoft: 'rgba(79,124,255,.12)',
      }

      var S = {
        root: { padding: '22px 26px 44px', color: COLORS.text, fontSize: 14, lineHeight: 1.6, overflowY: 'auto', height: '100%', boxSizing: 'border-box' },
        wrap: { maxWidth: 1080, margin: '0 auto' },
        h1: { fontSize: 21, fontWeight: 680, margin: 0, letterSpacing: '.2px' },
        sub: { color: COLORS.dim, margin: '4px 0 0', fontSize: 13 },
        header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 18 },
        badge: { display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 9px', borderRadius: 999, fontSize: 12, border: '1px solid ' + COLORS.border, color: COLORS.dim, whiteSpace: 'nowrap', lineHeight: 1.55, fontWeight: 400 },
        card: { border: '1px solid ' + COLORS.border, borderRadius: 12, padding: '16px 18px', background: COLORS.card, marginBottom: 14 },
        h2: { fontSize: 15, fontWeight: 650, margin: '0 0 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' },
        h3: { fontSize: 13, fontWeight: 600, margin: '0 0 8px', color: COLORS.dim },
        grid4: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(132px, 1fr))', gap: 10 },
        grid3: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 },
        num: { fontSize: 24, fontWeight: 680, lineHeight: 1.2, fontVariantNumeric: 'tabular-nums' },
        small: { color: COLORS.dim, fontSize: 12 },
        table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
        th: { borderBottom: '1px solid ' + COLORS.border, padding: '5px 8px', textAlign: 'left', color: COLORS.dim, fontWeight: 500, whiteSpace: 'nowrap' },
        td: { borderBottom: '1px solid ' + COLORS.border, padding: '6px 8px', verticalAlign: 'top' },
        tdName: { borderBottom: '1px solid ' + COLORS.border, padding: '6px 8px', fontFamily: 'var(--dsw-alias-font-mono, ui-monospace, monospace)', whiteSpace: 'nowrap', verticalAlign: 'top', fontSize: 12.5 },
        btn: { border: '1px solid ' + COLORS.border, background: 'transparent', color: COLORS.dim, borderRadius: 7, padding: '3px 10px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', lineHeight: 1.6, display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap', textDecoration: 'none' },
        link: { color: COLORS.accent, textDecoration: 'none' },
        bar: { height: 8, borderRadius: 4, background: COLORS.accent, opacity: 0.9 },
        barTrack: { height: 8, borderRadius: 4, background: 'rgba(127,127,127,.15)', flex: 1, overflow: 'hidden' },
        tabs: { display: 'inline-flex', gap: 2, padding: 3, borderRadius: 10, background: COLORS.card, border: '1px solid ' + COLORS.border, marginBottom: 16, flexWrap: 'wrap' },
        tab: { border: 0, background: 'transparent', color: COLORS.dim, padding: '5px 14px', borderRadius: 7, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 6 },
        chip: { border: '1px solid ' + COLORS.border, background: 'transparent', color: COLORS.dim, borderRadius: 999, padding: '2px 11px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', lineHeight: 1.7 },
        input: { width: '100%', padding: '8px 12px', borderRadius: 9, border: '1px solid ' + COLORS.border, background: 'transparent', color: COLORS.text, fontSize: 13, fontFamily: 'inherit', boxSizing: 'border-box' },
        seriesBadge: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 22, height: 22, padding: '0 6px', borderRadius: 6, fontSize: 12, fontWeight: 650, color: COLORS.accent, background: COLORS.accentSoft, flexShrink: 0 },
        listRow: { display: 'flex', alignItems: 'center', gap: 10, padding: '7px 8px', borderRadius: 8 },
        kbd: { fontFamily: 'var(--dsw-alias-font-mono, ui-monospace, monospace)', fontSize: 12, color: COLORS.text },
      }

      var CSS = [
        '.bw-root * { box-sizing: border-box; }',
        '.bw-btn:not(:disabled):hover { border-color: ' + COLORS.accent + '; color: ' + COLORS.accent + '; }',
        '.bw-btn:disabled { opacity: .5; cursor: default; }',
        '.bw-btn:focus-visible, .bw-tab:focus-visible, .bw-chip:focus-visible, .bw-input:focus-visible { outline: 2px solid ' + COLORS.accent + '; outline-offset: 1px; }',
        '.bw-tab:hover { color: ' + COLORS.text + '; background: ' + COLORS.hover + '; }',
        '.bw-tab[data-active="true"] { color: ' + COLORS.accent + '; background: ' + COLORS.accentSoft + '; font-weight: 600; }',
        '.bw-chip:hover { border-color: ' + COLORS.accent + '; color: ' + COLORS.text + '; }',
        '.bw-chip[data-active="true"] { border-color: ' + COLORS.accent + '; color: ' + COLORS.accent + '; background: ' + COLORS.accentSoft + '; }',
        '.bw-row:hover { background: ' + COLORS.hover + '; }',
        '.bw-input::placeholder { color: ' + COLORS.dim + '; opacity: .8; }',
        '.bw-input:focus { outline: none; border-color: ' + COLORS.accent + '; }',
        '.bw-link:hover { text-decoration: underline; }',
        '.bw-pick { border: 1px solid ' + COLORS.border + '; background: transparent; color: inherit; text-align: left; cursor: pointer; font-family: inherit; transition: border-color .12s; }',
        '.bw-pick:hover { border-color: ' + COLORS.accent + '; }',
        '.bw-pick:focus-visible { outline: 2px solid ' + COLORS.accent + '; outline-offset: 1px; }',
      ].join('\n')

      // 工具目录：名称 / 能力 / 典型上下文占用（粗略 token 估计，1 token ≈ 2.5 汉字或 4 字符）
      var TOOLS = [
        ['besson_tutorial_lookup', '关键词检索教程章节（系列/Loader/版本/章节号）', '~0.3–1 KB'],
        ['besson_tutorial_index', '系列总览 + 数据健康（全量，较重）', '~5–7 KB'],
        ['besson_tutorial_series', '单系列全部章节 / 单章详情', '~2–6 KB'],
        ['besson_tutorial_fetch', '抓取文章正文（可限长）', '≤ maxChars（默认 6 KB）'],
        ['besson_tutorial_plan', '按目标生成学习路线', '~1–3 KB'],
        ['besson_tutorial_compare', '两系列/版本工程差异对比', '~2–4 KB'],
        ['besson_tutorial_env', '环境搭建清单（JDK/Gradle/命令/坑）', '~2–3 KB'],
        ['besson_mod_project', '工程体检（版本/清单/主类/问题清单）', '~1–2 KB'],
        ['besson_mod_migrate', '版本迁移清单（A→D、C→D 等）', '~2–4 KB'],
        ['besson_mod_scaffold', '骨架生成（gradle.properties/build.gradle/主类/清单）', '~6–9 KB'],
        ['besson_mod_mapping', '中文概念 ↔ 官方映射名对照', '~0.5–1.5 KB'],
      ]

      var PITFALLS = [
        'JAVA_HOME 指错版本 → Gradle 报 class 版本不匹配（1.20.1=17 · 1.21.x=21 · 26.1=25）',
        'gradle.properties 版本与系列不匹配 → 依赖解析失败或游戏起不来',
        'fabric.mod.json / neoforge.mods.toml 缺 depends → 不加载或加载即崩',
        '改完注册代码没重启客户端 → 看不到新内容（注册发生在启动期）',
        '跨版本迁移只改 Java 版本、不改依赖与 API → 大面积编译错误（26.1 起已无 mappings）',
      ]

      // 26.1 现状（E#1 开发环境配置 / Tutorial-Mod-26.1-Fab）
      var E_FACTS = [
        '从 26.1 起 Minecraft 移除代码混淆：类名、方法名、字段名都是官方名称，不再有映射选项（Yarn R.I.P.）。',
        'E 系列基准：minecraft_version=26.1.2 · loader_version=0.19.3 · loom_version=1.15-SNAPSHOT · fabric_api_version=0.151.0+26.1.2',
        "E 的 build.gradle：id 'net.fabricmc.fabric-loom' version \"${loom_version}\"；依赖用 implementation，且没有 mappings 行。",
        '注册：Registry.register(BuiltInRegistries.ITEM, Identifier.fromNamespaceAndPath(MOD_ID, "example"), item)。',
      ]

      var ENV_ROWS = [
        ['A · Fabric 1.20.1', '1.20.1', '17', 'fabric-loom'],
        ['B · Fabric 1.21.X', '1.21 ~ 1.21.2', '21', 'fabric-loom'],
        ['C · Forge 1.20.1', '1.20.1', '17', 'ForgeGradle'],
        ['D · NeoForge 1.21.1', '1.21.1', '21', 'ModDevGradle'],
        ['E · Fabric 26.1', '26.1.2（基准）', '25', 'fabric-loom 1.15'],
        ['F · NeoForge 26.1', '26.1（站内待开）', '25', 'ModDevGradle'],
      ]

      var PROMPTS = [
        'NeoForge 1.21.1 的自定义方块怎么做？先告诉我该看哪章。',
        '我的工程是 Fabric 1.20.1，帮我体检一下，再告诉我怎么迁移到 26.1。',
        '给我生成一个 NeoForge 1.21.1 模组骨架（modId: mymod）。',
        '26.1 的 Fabric 工程 gradle.properties 现在怎么写？有哪些变化？',
      ]

      var TABS = [
        ['overview', '概览'],
        ['explore', '教程速查'],
        ['tools', '工具与用量'],
        ['guide', '环境与提示'],
      ]

      var SNAP = {
        version: '2.8.0', synced: '2026-12-13', updatedAt: '2026-12-14',
        totalArticles: 217, siteFound: 217, chapters: 212, standalone: 4,
        series: [
          { id: 'A', name: 'Fabric 1.20.1 长线教程计划', loader: 'Fabric', mc: '1.20.1', java: 'Java 17', count: 55, gaps: [] },
          { id: 'B', name: 'Fabric 1.21.X 长线教程计划', loader: 'Fabric', mc: '1.21.X', java: 'Java 21', count: 57, gaps: ['54'] },
          { id: 'C', name: 'Forge 1.20.1 长线教程计划', loader: 'Forge', mc: '1.20.1', java: 'Java 17', count: 38, gaps: ['22-27'] },
          { id: 'D', name: 'NeoForge 1.21.1 长线教程计划', loader: 'NeoForge', mc: '1.21.1', java: 'Java 21', count: 32, gaps: ['13-24'] },
          { id: 'E', name: 'Fabric 26.1 教程计划', loader: 'Fabric', mc: '26.1', java: 'Java 25', count: 30, gaps: ['9-21'] },
          { id: 'F', name: 'NeoForge 26.1 教程计划', loader: 'NeoForge', mc: '26.1', java: 'Java 25', count: 0, gaps: ['全系列待开'] },
        ],
      }

      function daysSince(iso) {
        var t = Date.parse(iso)
        if (isNaN(t)) return null
        return Math.max(0, Math.floor((Date.now() - t) / 86400000))
      }

      function useStats() {
        var st = React.useState({ data: SNAP, live: false, loading: true, error: '' })
        var s = st[0], set = st[1]
        var load = React.useCallback(function () {
          set(function (p) { return Object.assign({}, p, { loading: true, error: '' }) })
          var urls = [STATS_URL + '?t=' + Date.now(), STATS_URL_CDN + '?t=' + Date.now()]
          var tryUrl = function (i) {
            if (i >= urls.length) { set(function (p) { return Object.assign({}, p, { loading: false, live: false, error: '实时数据不可达，显示内置快照' }) }); return }
            fetch(urls[i], { cache: 'no-store' })
              .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json() })
              .then(function (j) { set({ data: j, live: true, loading: false, error: '' }) })
              .catch(function () { tryUrl(i + 1) })
          }
          tryUrl(0)
        }, [])
        React.useEffect(function () { load() }, [load])
        return [s.data, s.loading, s.live, s.error, load]
      }

      function useUsage() {
        var st = React.useState({ data: null, loading: true, err: '' })
        var s = st[0], set = st[1]
        var loadU = React.useCallback(function () {
          set(function (p) { return Object.assign({}, p, { loading: true, err: '' }) })
          fetch(USAGE_URL, { cache: 'no-store' })
            .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json() })
            .then(function (j) { set({ data: j, loading: false, err: '' }) })
            .catch(function () { set({ data: null, loading: false, err: '统计端点不可达：确认 dsh-besson-tools 已启用；首次调用 besson_* 工具后会有数据。' }) })
        }, [])
        React.useEffect(function () { loadU() }, [loadU])
        return [s.data, s.loading, s.err, loadU]
      }

      function useIndex() {
        var st = React.useState({ data: null, loading: true, err: '' })
        var s = st[0], set = st[1]
        var loadI = React.useCallback(function () {
          set(function (p) { return Object.assign({}, p, { loading: true, err: '' }) })
          fetch(INDEX_URL, { cache: 'no-store' })
            .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json() })
            .then(function (j) {
              if (!j || !Array.isArray(j.chapters)) throw new Error('bad payload')
              set({ data: j, loading: false, err: '' })
            })
            .catch(function () { set({ data: null, loading: false, err: '速查索引端点不可达：请确认插件为 v2.8.0 且已重启 DSH（宿主路由 /api/dsh-besson-tools/index）。' }) })
        }, [])
        React.useEffect(function () { loadI() }, [loadI])
        return [s.data, s.loading, s.err, loadI]
      }

      function fallbackCopy(text) {
        try {
          var ta = document.createElement('textarea')
          ta.value = text
          ta.setAttribute('readonly', '')
          ta.style.position = 'fixed'
          ta.style.top = '-1000px'
          ta.style.opacity = '0'
          document.body.appendChild(ta)
          ta.select()
          var ok = document.execCommand('copy')
          document.body.removeChild(ta)
          return ok
        } catch (e) { return false }
      }

      function copyText(text) {
        return new Promise(function (resolve, reject) {
          var done = function (ok) { if (ok) resolve(); else reject(new Error('copy failed')) }
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(text).then(function () { resolve() }, function () { done(fallbackCopy(text)) })
            } else { done(fallbackCopy(text)) }
          } catch (e) { done(fallbackCopy(text)) }
        })
      }

      // 复制按钮：三态提示（复制 → 已复制 ✓ → 1.5s 复原）
      function CopyBtn(props) {
        var st = React.useState(0)
        var state = st[0], setState = st[1]
        var timer = React.useRef(null)
        React.useEffect(function () { return function () { if (timer.current) clearTimeout(timer.current) } }, [])
        var onClick = function (e) {
          if (e && e.stopPropagation) e.stopPropagation()
          copyText(String(props.text || '')).then(function () {
            setState(1)
          }, function () { setState(2) })
          if (timer.current) clearTimeout(timer.current)
          timer.current = setTimeout(function () { setState(0) }, 1500)
        }
        var label = state === 1 ? '已复制 ✓' : state === 2 ? '复制失败' : (props.label || '复制')
        var style = Object.assign({}, S.btn, state === 1 ? { color: COLORS.ok, borderColor: COLORS.ok } : null, state === 2 ? { color: COLORS.err, borderColor: COLORS.err } : null, props.style || null)
        return h('button', { type: 'button', className: 'bw-btn', style: style, onClick: onClick, title: props.title || '复制到剪贴板', 'aria-label': props.title || '复制到剪贴板' }, label)
      }

      function BarChart(props) {
        var items = props.items || []
        var max = Math.max.apply(null, items.map(function (x) { return x.count || 0 }).concat([1]))
        return h('div', null, items.map(function (it) {
          var pct = Math.round((it.count || 0) / max * 100)
          return h('button', {
            key: it.id, type: 'button', className: 'bw-row',
            title: it.id + ' ' + it.name + '：' + (it.count || 0) + ' 章' + (it.gaps && it.gaps.length ? '（缺 ' + it.gaps.join('、') + '）' : ''),
            style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, width: '100%', border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer', padding: '3px 6px', borderRadius: 8, fontFamily: 'inherit', fontSize: 13, textAlign: 'left' },
            onClick: function () { if (props.onPick) props.onPick(it.id) },
          },
            h('span', { style: Object.assign({}, S.dim, { width: 132, fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flexShrink: 0 }) }, it.id + ' · ' + it.name.replace(/ 长线教程计划| 教程计划/g, '')),
            h('span', { style: S.barTrack }, h('span', { style: Object.assign({}, S.bar, { display: 'block', width: pct + '%' }) })),
            h('span', { style: Object.assign({}, S.small, { width: 40, textAlign: 'right', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }) }, String(it.count || 0))
          )
        }))
      }

      function Stat(label, num, hint) {
        return h('div', { key: label, style: { padding: '10px 12px', border: '1px solid ' + COLORS.border, borderRadius: 10 } },
          h('div', { style: S.num }, String(num)),
          h('div', { style: { fontSize: 12.5, marginTop: 2 } }, label),
          h('div', { style: S.small }, hint || ''))
      }

      // ── 页签 1：概览 ──
      function Overview(props) {
        var data = props.data
        var age = daysSince(data.synced)
        var ageText = age === null ? '未知' : age === 0 ? '今天' : age + ' 天前'
        var series = data.series || []
        var starts = [
          ['A', '新手入门', 'Fabric 1.20.1 · 资料最全，先跑通再加功能'],
          ['D', 'NeoForge 主流', '1.21.1 · 目前 NeoForge 的主流版本'],
          ['E', '追新版本 26.1', 'Fabric + JDK 25 · 共 30 章'],
        ]
        return h('div', null,
          h('div', { style: S.card },
            h('div', { style: S.h2 }, '数据统计',
              h('span', { style: S.small }, '数据同步 ' + data.synced + '（' + ageText + '）· 站点文章 ' + (data.siteFound || data.totalArticles) + ' 篇')),
            h('div', { style: S.grid4 },
              Stat('已索引章节', data.chapters, '五个已开系列合计'),
              Stat('独立文章', data.standalone, 'FAQ / 总汇 / 粒子等'),
              Stat('站点文章', data.siteFound || data.totalArticles, '全站抓取口径'),
              Stat('系列数', series.length, 'F 系列待开更')
            )
          ),
          h('div', { style: S.card },
            h('div', { style: S.h2 }, '章节分布（按系列）', h('span', { style: S.small }, '点任意一行 → 速查该系列')) ,
            h(BarChart, { items: series, onPick: props.onPickSeries })
          ),
          h('div', { style: S.card },
            h('div', { style: S.h2 }, '从这里开始'),
            h('div', { style: S.grid3 }, starts.map(function (s) {
              var info = series.filter(function (x) { return x.id === s[0] })[0] || { id: s[0], count: 0 }
              return h('button', {
                key: s[0], type: 'button', className: 'bw-pick',
                style: { padding: '12px 14px', borderRadius: 10, background: 'transparent', color: COLORS.text },
                onClick: function () { props.onPickSeries(s[0]) },
              },
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: 13.5 } },
                  h('span', { style: S.seriesBadge }, s[0]), s[1]),
                h('div', { style: Object.assign({}, S.small, { marginTop: 5 }) }, s[2]),
                h('div', { style: Object.assign({}, S.small, { marginTop: 6, color: COLORS.accent }) }, info.count + ' 章 → 查看速查'))
            }))
          ),
          h('div', { style: S.card },
            h('div', { style: S.h2 }, '这个插件能做什么'),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '4px 16px' } },
              ['教程检索（lookup / series / fetch / plan）', '版本对比与迁移清单（compare / migrate）', '环境搭建清单（env）', '本地工程体检（mod_project）', '骨架生成（mod_scaffold，含 26.1 新版配置）', '中文概念 ↔ 官方名对照（mod_mapping）'].map(function (t, i) {
                return h('div', { key: i }, '· ' + t)
              })
            ),
            h('div', { style: Object.assign({}, S.small, { marginTop: 10 }) },
              '所有入口在「工具与用量」页签有说明与上下文开销；在任意会话里直接说「用北山教程查……」即可触发。')
          )
        )
      }

      // ── 页签 2：教程速查 ──
      function Explore(props) {
        var idx = props.idx, loading = props.loading, err = props.err
        if (err) return h('div', { style: S.card }, h('div', { style: { color: COLORS.warn } }, '⚠ ' + err), h('div', { style: { marginTop: 10 } }, h('button', { type: 'button', className: 'bw-btn', style: S.btn, onClick: props.reload }, '重试')))
        if (loading || !idx) return h('div', { style: S.card }, h('div', { style: S.small }, '正在加载教程索引…'))
        var q = props.q
        var filter = props.filter
        var tokens = String(q || '').trim().toLowerCase().split(/\s+/).filter(Boolean)
        var chapters = idx.chapters || []
        var list = chapters.filter(function (c) {
          if (filter !== 'ALL' && c.s !== filter) return false
          if (!tokens.length) return true
          var hay = (c.s + ' ' + c.n + ' ' + c.t + ' ' + (c.st || '') + ' ' + c.s + c.n + ' ' + c.s + '#' + c.n).toLowerCase()
          for (var i = 0; i < tokens.length; i++) { if (hay.indexOf(tokens[i]) < 0) return false }
          return true
        })
        var LIMIT = 80
        var shown = list.slice(0, LIMIT)
        var series = idx.series || []
        var seriesFilter = [{ id: 'ALL', count: chapters.length }].concat(series.map(function (s) { return { id: s.id, count: s.chapters, loader: s.loader, mc: s.mc } }))
        return h('div', null,
          h('div', { style: S.card },
            h('div', { style: S.h2 }, '教程速查',
              h('span', { style: S.small }, '内置索引 · 离线可用 · 数据同步 ' + idx.synced)),
            h('input', {
              className: 'bw-input', style: S.input, type: 'search', value: q,
              placeholder: '搜索章节标题 / 站点原标题 / 系列与章节号：如「流体」「D 6」「26.1 方块」',
              'aria-label': '搜索教程章节',
              onChange: function (e) { props.setQ(e.target.value) },
            }),
            h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 } },
              seriesFilter.map(function (s) {
                var text = s.id === 'ALL' ? '全部 · ' + s.count : s.id + ' · ' + (series.filter(function (x) { return x.id === s.id })[0] || {}).mc + ' ' + s.loader + ' · ' + s.count
                return h('button', {
                  key: s.id, type: 'button', className: 'bw-chip',
                  'data-active': filter === s.id ? 'true' : 'false',
                  style: S.chip,
                  onClick: function () { props.setFilter(s.id) },
                }, text)
              })
            ),
            h('div', { style: Object.assign({}, S.small, { margin: '12px 0 2px' }) },
              '匹配 ' + list.length + ' 章' + (list.length > LIMIT ? '（显示前 ' + LIMIT + ' 条，请输入关键词缩小范围）' : '') + (filter !== 'ALL' ? ' · 当前系列 ' + filter : '')),
            shown.length === 0
              ? h('div', { style: Object.assign({}, S.small, { padding: '18px 0' }) }, '没有匹配的章节。换个关键词，或切回「全部」。')
              : h('div', null, shown.map(function (c) {
                  return h('div', { key: c.s + '#' + c.n + '|' + c.u, className: 'bw-row', style: S.listRow },
                    h('span', { style: S.seriesBadge }, c.s),
                    h('span', { style: Object.assign({}, S.small, { width: 42, textAlign: 'right', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }) }, '#' + c.n),
                    h('div', { style: { flex: 1, minWidth: 0 } },
                      h('div', { style: { fontSize: 13.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, c.t),
                      c.st ? h('div', { style: Object.assign({}, S.small, { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }) }, '站点标题：' + c.st) : null
                    ),
                    h('a', { className: 'bw-btn bw-link', style: S.btn, href: c.u, target: '_blank', rel: 'noreferrer' }, '打开 ↗'),
                    h(CopyBtn, { text: c.u, label: '复制链接', title: '复制本章链接' })
                  )
                }))
          ),
          (idx.standalones && idx.standalones.length) ? h('div', { style: S.card },
            h('div', { style: S.h2 }, '独立文章', h('span', { style: S.small }, idx.standalones.length + ' 篇 · 不在系列编号里')),
            idx.standalones.map(function (c) {
              return h('div', { key: c.u, className: 'bw-row', style: S.listRow },
                h('span', { style: { flex: 1 } }, c.t),
                h('a', { className: 'bw-btn bw-link', style: S.btn, href: c.u, target: '_blank', rel: 'noreferrer' }, '打开 ↗'),
                h(CopyBtn, { text: c.u, label: '复制链接' })
              )
            })
          ) : null,
          h('div', { style: Object.assign({}, S.small, { marginTop: 2 }) },
            '数据来自插件内置索引（' + chapters.length + ' 章 · 同步 ' + idx.synced + '）；标题以教程站原文为准，站点原标题带版本/加载器后缀。')
        )
      }

      // ── 页签 3：工具与用量 ──
      function Tools(props) {
        var ud = props.usage, uLoading = props.uLoading, uErr = props.uErr, uReload = props.uReload
        return h('div', null,
          h('div', { style: S.card },
            h('div', { style: S.h2 }, '工具调用统计（本机）',
              h('button', { type: 'button', className: 'bw-btn', style: S.btn, onClick: uReload, disabled: uLoading }, uLoading ? '读取中…' : '刷新')),
            ud ? h('div', null,
              h('div', { style: S.grid3 },
                Stat('总调用', ud.total.calls, '本机累计'),
                Stat('失败', ud.total.errors, '失败调用次数'),
                Stat('平均耗时', ud.total.avgMs + ' ms', '含全部工具')
              ),
              h('div', { style: { marginTop: 12, overflowX: 'auto' } },
                h('table', { style: S.table },
                  h('thead', null, h('tr', null,
                    h('th', { style: S.th }, '工具'), h('th', { style: S.th }, '调用'), h('th', { style: S.th }, '平均耗时'),
                    h('th', { style: S.th }, '失败'), h('th', { style: S.th }, '最近使用'))),
                  h('tbody', null, (ud.tools || []).map(function (t) {
                    return h('tr', { key: t.name },
                      h('td', { style: S.tdName }, t.name),
                      h('td', { style: S.td }, String(t.calls)),
                      h('td', { style: Object.assign({}, S.td, S.small) }, t.avgMs + ' ms'),
                      h('td', { style: Object.assign({}, S.td, S.small, t.errors ? { color: COLORS.err } : null) }, t.errors ? String(t.errors) : '—'),
                      h('td', { style: Object.assign({}, S.td, S.small) }, t.last ? t.last.replace('T', ' ').slice(5, 16) : '—'))
                  }))
                )
              ),
              (ud.tools || []).length === 0
                ? h('div', { style: Object.assign({}, S.small, { marginTop: 8 }) }, '还没有调用记录：在任意会话中使用 besson_* 工具后回到这里刷新。')
                : null,
              h('div', { style: Object.assign({}, S.small, { marginTop: 8 }) },
                '数据文件 ~/.dsh/storages/besson-tools/usage.json（本机保存，不联网）')
            ) : h('div', { style: Object.assign({}, S.small, { color: COLORS.warn }) }, '⚠ ' + uErr)
          ),
          h('div', { style: S.card },
            h('div', { style: S.h2 }, '工具与上下文开销（' + TOOLS.length + ' 个）'),
            h('div', { style: { overflowX: 'auto' } },
              h('table', { style: S.table },
                h('thead', null, h('tr', null,
                  h('th', { style: S.th }, '工具'), h('th', { style: S.th }, '能力'), h('th', { style: S.th }, '典型返回规模'))),
                h('tbody', null, TOOLS.map(function (t) {
                  return h('tr', { key: t[0] },
                    h('td', { style: S.tdName }, t[0]),
                    h('td', { style: S.td }, t[1]),
                    h('td', { style: Object.assign({}, S.td, S.small) }, t[2]))
                }))
              )
            ),
            h('div', { style: Object.assign({}, S.small, { marginTop: 10 }) },
              '提示：上下文紧张时优先用 lookup / series / plan（轻），避免连续 index / fetch 全量输出；fetch 可用 maxChars 限长。')
          )
        )
      }

      // ── 页签 4：环境与提示 ──
      function Guide() {
        return h('div', null,
          h('div', { style: S.card },
            h('div', { style: S.h2 }, '版本环境矩阵', h('span', { style: S.small }, 'JDK 1.20.1=17 · 1.21.x=21 · 26.1=25')),
            h('div', { style: { overflowX: 'auto' } },
              h('table', { style: S.table },
                h('thead', null, h('tr', null,
                  h('th', { style: S.th }, '系列'), h('th', { style: S.th }, 'MC 版本'), h('th', { style: S.th }, 'JDK'), h('th', { style: S.th }, '构建插件'))),
                h('tbody', null, ENV_ROWS.map(function (r) {
                  return h('tr', { key: r[0] },
                    h('td', { style: S.td, whiteSpace: 'nowrap', fontWeight: 500 }, r[0]),
                    h('td', { style: S.td }, r[1]), h('td', { style: S.td }, r[2]), h('td', { style: Object.assign({}, S.td, S.small) }, r[3]))
                }))
              )
            )
          ),
          h('div', { style: S.card },
            h('div', { style: S.h2 }, '26.1 有什么新变化', h('span', { style: S.small }, '按教程 E#1「开发环境配置」')),
            E_FACTS.map(function (t, i) {
              return h('div', { key: i, style: { display: 'flex', gap: 8, marginBottom: 5 } },
                h('span', { style: { color: COLORS.accent, fontWeight: 600, flexShrink: 0 } }, String(i + 1) + '.'),
                h('span', { style: { fontSize: 13.5 } }, t))
            }),
            h('div', { style: Object.assign({}, S.small, { marginTop: 8 }) },
              '其它系列的 Yarn / Official 映射说明见「教程速查」对应章节；26.1 迁移请先跑 besson_mod_migrate。')
          ),
          h('div', { style: S.card },
            h('div', { style: S.h2 }, '常见坑'),
            PITFALLS.map(function (p, i) { return h('div', { key: i, style: { marginBottom: 4, fontSize: 13.5 } }, '· ' + p) })
          ),
          h('div', { style: S.card },
            h('div', { style: S.h2 }, '示例提示词', h('span', { style: S.small }, '点击「复制」贴进会话即可')),
            PROMPTS.map(function (p, i) {
              return h('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 10, padding: '5px 0', borderBottom: i < PROMPTS.length - 1 ? '1px solid ' + COLORS.border : 'none' } },
                h('span', { style: { flex: 1, fontSize: 13.5 } }, '「' + p + '」'),
                h(CopyBtn, { text: p, label: '复制', title: '复制提示词' }))
            })
          ),
          h('div', { style: S.card },
            h('div', { style: S.h2 }, '链接与来源'),
            h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px 16px', fontSize: 13 } },
              [
                ['教程站 Tomorrow-Land', SITE],
                ['FAQ', SITE + '2024/09/04/faq/'],
                ['教程总集（更新滞后，以实际文章为准）', SITE + '2099/12/31/sum/'],
                ['GitHub 主仓库 Besson-Tools', 'https://github.com/QZyme/Besson-Tools'],
                ['插件仓库 dsh-besson-tools', 'https://github.com/QZyme/dsh-besson-tools'],
              ].map(function (x) {
                return h('a', { key: x[1], className: 'bw-link', style: S.link, href: x[1], target: '_blank', rel: 'noreferrer' }, x[0] + ' ↗')
              })
            ),
            h('div', { style: Object.assign({}, S.small, { marginTop: 10 }) },
              '教程内容作者 BeiShan_Besson，CC BY-NC-SA 4.0；插件由 QZyme 维护，适配 DeepSeek Harness 0.4。')
          )
        )
      }

      function Page() {
        var d = useStats()
        var data = d[0], loading = d[1], live = d[2], err = d[3], reload = d[4]
        var u = useUsage()
        var ud = u[0], uLoading = u[1], uErr = u[2], uReload = u[3]
        var ix = useIndex()
        var idx = ix[0], idxLoading = ix[1], idxErr = ix[2], idxReload = ix[3]
        var tabState = React.useState('overview')
        var tab = tabState[0], setTab = tabState[1]
        var filterState = React.useState('ALL')
        var filter = filterState[0], setFilter = filterState[1]
        var qState = React.useState('')
        var q = qState[0], setQ = qState[1]

        var pickSeries = function (id) {
          setFilter(id)
          setTab('explore')
        }
        var refreshAll = function () {
          reload()
          uReload()
          idxReload()
        }

        var body
        if (tab === 'explore') body = h(Explore, { idx: idx, loading: idxLoading, err: idxErr, reload: idxReload, q: q, setQ: setQ, filter: filter, setFilter: setFilter })
        else if (tab === 'tools') body = h(Tools, { usage: ud, uLoading: uLoading, uErr: uErr, uReload: uReload })
        else if (tab === 'guide') body = h(Guide)
        else body = h(Overview, { data: data, onPickSeries: pickSeries })

        return h('div', { className: 'bw-root', style: S.root },
          h('style', null, CSS),
          h('div', { style: S.wrap },
            h('div', { style: S.header },
              h('div', { style: { minWidth: 0 } },
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } },
                  h('div', { style: S.h1 }, '北山 Besson 模组开发助手'),
                  h('span', { style: S.badge }, 'v' + data.version),
                  live
                    ? h('span', { style: Object.assign({}, S.badge, { color: COLORS.ok, borderColor: COLORS.ok }) }, '● 实时数据')
                    : h('span', { style: Object.assign({}, S.badge, { color: COLORS.warn, borderColor: COLORS.warn }) }, '○ 离线快照')
                ),
                h('div', { style: S.sub }, '教程速查 · 学习路线 · 版本对比 · 环境搭建 · 工程体检 · 迁移清单 · 骨架生成 · 中文映射')
              ),
              h('div', { style: { display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' } },
                h('button', { type: 'button', className: 'bw-btn', style: S.btn, onClick: refreshAll, disabled: loading || idxLoading }, (loading || idxLoading) ? '刷新中…' : '刷新数据'),
                h('a', { className: 'bw-btn bw-link', style: S.btn, href: SITE, target: '_blank', rel: 'noreferrer' }, '教程站 ↗')
              )
            ),
            err ? h('div', { style: Object.assign({}, S.small, { color: COLORS.warn, margin: '0 0 10px' }) }, '⚠ ' + err) : null,
            h('div', { style: S.tabs, role: 'tablist' },
              TABS.map(function (t) {
                var label = t[1] + (t[0] === 'explore' && idx ? ' · ' + (idx.chapters || []).length : '')
                return h('button', {
                  key: t[0], type: 'button', role: 'tab', className: 'bw-tab', style: S.tab,
                  'aria-selected': tab === t[0],
                  'data-active': tab === t[0] ? 'true' : 'false',
                  onClick: function () { setTab(t[0]) },
                }, label)
              })
            ),
            body
          )
        )
      }

      function Icon(props) {
        var size = (props && props.size) || 20
        return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' },
          h('path', { d: 'M3 5.5 12 2l9 3.5v7c0 5-4 8.5-9 10-5-1.5-9-5-9-10z' }),
          h('path', { d: 'M9 12.5 11 14.5 15.5 10' }))
      }

      return {
        inject: ['slots'],
        apply: function (ctx) {
          ctx.slots.inject('main', function () {
            ctx.slots.register({ name: 'main', key: PANEL_ID }, Page)
          })
          ctx.slots.inject('sidebar.panellist', function () {
            ctx.slots.register({ name: 'sidebar.panellist', id: PANEL_ID, order: 10, label: function () { return '北山 Besson 模组助手' } }, Icon)
          })
        }
      }
    }
  })
})()
