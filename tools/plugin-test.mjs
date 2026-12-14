// 插件 v2.0.0 全工具冒烟测试（模拟 DSH registry）
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');

// 自建工程体检 fixture（不依赖上一台机器的临时目录残留）
const fixture = join(tmpdir(), 'fixture-neoforge');
mkdirSync(join(fixture, 'src', 'main', 'resources', 'META-INF'), { recursive: true });
mkdirSync(join(fixture, 'src', 'main', 'java', 'com', 'example', 'fixture'), { recursive: true });
writeFileSync(join(fixture, 'gradle.properties'), 'minecraft_version=1.21.1\nneoforge_version=21.1.80\nmod_version=1.0.0\n', 'utf8');
writeFileSync(
  join(fixture, 'build.gradle'),
  "plugins {\n    id 'net.neoforged.moddev' version '2.0.78'\n}\n\njava {\n    toolchain {\n        languageVersion = JavaLanguageVersion.of(21)\n    }\n}\n",
  'utf8',
);
writeFileSync(
  join(fixture, 'src', 'main', 'resources', 'META-INF', 'neoforge.mods.toml'),
  'modLoader="javafml"\nloaderVersion="[1,)"\nlicense="MIT"\n[[mods]]\nmodId="fixture"\nversion="1.0.0"\ndisplayName="Fixture"\n',
  'utf8',
);
writeFileSync(
  join(fixture, 'src', 'main', 'java', 'com', 'example', 'fixture', 'FixtureMod.java'),
  'package com.example.fixture;\n\nimport net.neoforged.fml.common.Mod;\n\n@Mod("fixture")\npublic class FixtureMod {\n}\n',
  'utf8',
);

const mod = await import(pathToFileURL(repo + '/dsh-plugin/besson-tools.mjs').href);
const registered = new Map();
const ctx = { tools: { register: (def) => { registered.set(def.name, def); return () => registered.delete(def.name); } } };
mod.apply(ctx);
console.log('registered:', [...registered.keys()].join(', '), '| name:', mod.name);

const call = async (name, args) => {
  const def = registered.get(name);
  if (!def) throw new Error('missing tool ' + name);
  const out = await def.execute(args || {});
  return out.value !== undefined ? out.value : out;
};
let fail = 0;
const check = (cond, label) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + label); if (!cond) fail++; };

const look = await call('besson_tutorial_lookup', { query: '附魔', limit: 3 });
check(look.total >= 1, 'lookup total=' + look.total);
const idx = await call('besson_tutorial_index', {});
check(idx.dataHealth.totalChapters === 212, 'index dataHealth=' + idx.dataHealth.totalChapters);
const ser = await call('besson_tutorial_series', { series: 'D' });
check(ser.meta.id === 'D' && ser.chapters.length === 32, 'series D len=' + ser.chapters.length);
const one = await call('besson_tutorial_series', { series: 'D', chapter: '44' });
check(!!one.chapter && one.chapter.title, 'D#44=' + one.chapter.title);
const ftc = await call('besson_tutorial_fetch', { query: '第一个物品', maxChars: 3000 });
check(ftc.text && ftc.text.length > 100, 'fetch chars=' + (ftc.text || '').length);
const ftb = await call('besson_tutorial_fetch', { url: 'https://example.com/evil', maxChars: 300 });
check(!!ftb.error, 'fetch evil rejected');
const plan = await call('besson_tutorial_plan', { goal: 'NeoForge 进阶 网络包' });
check(plan.route.length >= 2, 'plan steps=' + plan.route.length);
const cmp = await call('besson_tutorial_compare', { a: 'A', b: 'D' });
check(cmp.diffCount >= 5 && cmp.javaSteps === 'Java 17 → Java 21', 'compare javaSteps=' + cmp.javaSteps);
const env = await call('besson_tutorial_env', { mcVersion: '26.1', loader: 'fabric' });
check(env.series === 'E' && env.jdk === '25', 'env series=' + env.series);
const empt = await call('besson_tutorial_lookup', { query: '' });
check(empt.hint === '请输入查询关键词', 'empty query hint=' + JSON.stringify(empt.hint));
const mig = await call('besson_mod_migrate', { from: 'A', to: 'D' });

const scaf = await call('besson_mod_scaffold', { loader: 'neoforge', mcVersion: '1.21.1', modId: 'mysword', name: 'My Sword' });
check(scaf && scaf.ok === true && scaf.series === 'D' && Array.isArray(scaf.files) && scaf.files.length === 5, 'scaffold 生成 5 个文件（D 系列）');
check(scaf.files.some((f) => /mysword\/MyswordMod\.java$/.test(f.path)), 'scaffold 主类路径正确');

const map = await call('besson_mod_mapping', { keyword: '方块实体' });
check(map && map.ok === true && map.matched >= 1 && map.entries[0].zh.includes('方块实体'), 'mapping 中文命中');
const mapAll = await call('besson_mod_mapping', {});
check(mapAll && mapAll.matched >= 20, 'mapping 全表 >= 20 条');
check(mig.steps.length === 8 && mig.javaSteps === 'Java 17 → Java 21', 'migrate steps=' + mig.steps.length + ' java=' + mig.javaSteps);
const proj = await call('besson_mod_project', { path: fixture });
check(proj.matchedSeries && proj.matchedSeries.id === 'D' && proj.ok === true, 'project matched=' + (proj.matchedSeries && proj.matchedSeries.id));

// v2.7.0：26.1 新工程（无 mappings / 无 Yarn）
const scafE = await call('besson_mod_scaffold', { loader: 'fabric', mcVersion: '26.1.2', modId: 'mysword', name: 'My Sword' });
check(scafE && scafE.ok === true && scafE.series === 'E', 'scaffold E 匹配 26.1.2');
const gE = (scafE.files || []).find((f) => /gradle\.properties$/.test(f.path));
const bE = (scafE.files || []).find((f) => /build\.gradle$/.test(f.path));
check(!!gE && /minecraft_version=26\.1\.2/.test(gE.content) && /loader_version=0\.19\.3/.test(gE.content) && /loom_version=1\.15-SNAPSHOT/.test(gE.content) && /fabric_api_version=0\.151\.0\+26\.1\.2/.test(gE.content), 'scaffold E 版本 = 26.1.2 / 0.19.3 / 1.15-SNAPSHOT / 0.151.0+26.1.2');
check(!!bE && !/^\s*mappings\s*"/m.test(bE.content) && !/yarn_mappings/.test(bE.content) && /id 'net\.fabricmc\.fabric-loom'/.test(bE.content) && /implementation "net\.fabricmc:fabric-loader/.test(bE.content), 'scaffold E 无 mappings 依赖，用 implementation');
// v2.7.0：面板离线索引（宿主路由数据源）
const tix = mod.getTutorialIndex();
check(tix.version === '2.7.0' && tix.chapters.length === 212 && tix.standalones.length === 4 && tix.totalArticles === 217, 'getTutorialIndex 212 章 / 4 独立 / 217');
check(tix.series.find((s) => s.id === 'E').chapters === 30, 'getTutorialIndex E=30');
check(tix.chapters.some((c) => c.st === '开发环境配置 1.20 Fabric 长线教程计划'), 'getTutorialIndex 含 siteTitle');
process.exitCode = fail ? 1 : 0;
