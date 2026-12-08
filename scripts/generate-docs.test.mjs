import { test } from 'node:test';
import assert from 'node:assert/strict';

import { parseFrontmatter } from './lib/frontmatter.mjs';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { buildModel, commandName, isDeprecated, firstSentence, pluginFolder } from './lib/collect.mjs';
import { makeReadPlugin } from './generate-docs.mjs';
import { cliOneLiner, settingsSnippet, installOne, updateAllCli } from './lib/install.mjs';
import { renderCatalog } from './lib/render-catalog.mjs';
import { buildSiteData } from './lib/site-data.mjs';
import { pickFreshTranslations } from './lib/zh-tw.mjs';
import { renderInline, renderBlocks } from './lib/markdown.mjs';

const marketplace = {
  name: 'cc-plugins',
  owner: { name: '21-BreakinCode' },
  metadata: { version: '1.7.4' },
  plugins: [
    { name: 'alpha', source: { source: 'github', repo: 'Org/alpha' }, description: 'Alpha one-liner' },
    { name: 'hh', source: { source: 'github', repo: 'Org/handover-handler' }, description: 'HH one-liner' },
  ],
};

const categories = [{ id: 'cat', label: 'Cat' }];

const catalogContent = {
  alpha: { tagline: 'A tag', summary: 'A summary', category: 'cat', dependsOn: [], config: [] },
  hh: { tagline: 'H tag', summary: 'H summary', category: 'cat', dependsOn: [], config: [] },
};

const fakeRead = (name) => ({
  alpha: { commands: [{ name: '/alpha:run', description: 'Run it' }], skills: [], manifest: { version: '1.0.0' }, content: catalogContent.alpha },
  hh: { commands: [{ name: '/hh:new', description: 'New doc' }], skills: [], manifest: { version: '0.1.5' }, content: catalogContent.hh },
}[name]);

const model = () => buildModel({ marketplace, categories, readPlugin: fakeRead });

// --- frontmatter ---
test('parseFrontmatter extracts quoted and bare scalars', () => {
  const fm = parseFrontmatter('---\ndescription: "Hi there"\nname: x\n---\nbody text');
  assert.equal(fm.description, 'Hi there');
  assert.equal(fm.name, 'x');
});

test('parseFrontmatter returns {} when no frontmatter', () => {
  assert.deepEqual(parseFrontmatter('# no frontmatter here'), {});
});

// --- small helpers ---
test('commandName composes slash form', () => {
  assert.equal(commandName('harness', 'check'), '/harness:check');
});

test('isDeprecated detects the marker', () => {
  assert.equal(isDeprecated('[DEPRECATED] moved to /harness:check'), true);
  assert.equal(isDeprecated('Run the thing'), false);
});

test('firstSentence shortens long descriptions', () => {
  assert.equal(firstSentence('One sentence. Two sentence.', 160), 'One sentence.');
  assert.ok(firstSentence('x'.repeat(500), 140).length <= 141);
});

// --- buildModel ---
test('buildModel derives repo from owner + marketplace name', () => {
  assert.equal(model().marketplace.repo, '21-BreakinCode/cc-plugins');
  assert.equal(model().marketplace.version, '1.7.4');
});

test('buildModel honors an explicit metadata.repo, decoupled from the @name', () => {
  const mp = {
    ...marketplace,
    name: '21-breakincode',
    metadata: { version: '1.7.4', repo: '21-BreakinCode/cc-plugins' },
  };
  const m = buildModel({ marketplace: mp, categories, readPlugin: fakeRead });
  assert.equal(m.marketplace.repo, '21-BreakinCode/cc-plugins');
  assert.equal(m.plugins.find((p) => p.name === 'alpha').install, 'claude plugin install alpha@21-breakincode');
});

test('buildModel produces per-plugin install commands using published name', () => {
  const m = model();
  const alpha = m.plugins.find((p) => p.name === 'alpha');
  const hh = m.plugins.find((p) => p.name === 'hh');
  assert.equal(alpha.install, 'claude plugin install alpha@cc-plugins');
  assert.equal(hh.install, 'claude plugin install hh@cc-plugins');
});

test('buildModel throws when a plugin has no catalog/content.json', () => {
  const read = (name) => (name === 'hh' ? { ...fakeRead(name), content: undefined } : fakeRead(name));
  assert.throws(() => buildModel({ marketplace, categories, readPlugin: read }), /"hh" has no external\/hh\/catalog\/content\.json/);
});

test('buildModel reads text from each plugin\'s catalog content', () => {
  const alpha = model().plugins.find((p) => p.name === 'alpha');
  assert.equal(alpha.tagline, 'A tag');
  assert.equal(alpha.summary, 'A summary');
});

test('buildModel takes the version from plugin.json', () => {
  assert.equal(model().plugins.find((p) => p.name === 'alpha').version, '1.0.0');
});

test('buildModel groups plugins under categories', () => {
  const cat = model().categories.find((c) => c.id === 'cat');
  assert.deepEqual(cat.plugins.sort(), ['alpha', 'hh']);
});

// --- install ---
test('cliOneLiner adds the marketplace then installs every plugin', () => {
  const out = cliOneLiner(model());
  assert.match(out, /claude plugin marketplace add 21-BreakinCode\/cc-plugins/);
  assert.match(out, /claude plugin install alpha@cc-plugins/);
  assert.match(out, /claude plugin install hh@cc-plugins/);
});

test('settingsSnippet registers marketplace and enables all plugins', () => {
  const s = settingsSnippet(model());
  assert.equal(s.extraKnownMarketplaces['cc-plugins'].source.repo, '21-BreakinCode/cc-plugins');
  assert.equal(s.extraKnownMarketplaces['cc-plugins'].source.source, 'github');
  assert.equal(s.enabledPlugins['alpha@cc-plugins'], true);
  assert.equal(s.enabledPlugins['hh@cc-plugins'], true);
});

test('installOne builds a single install command', () => {
  assert.equal(installOne('alpha', 'cc-plugins'), 'claude plugin install alpha@cc-plugins');
});

test('updateAllCli refreshes the catalog by name then updates every plugin', () => {
  const out = updateAllCli(model());
  assert.match(out, /claude plugin marketplace update cc-plugins/);
  assert.match(out, /claude plugin update alpha@cc-plugins/);
  assert.match(out, /claude plugin update hh@cc-plugins/);
  assert.doesNotMatch(out, /marketplace add/);
});

// --- render-catalog ---
test('renderCatalog lists every plugin, version and the install-all block', () => {
  const md = renderCatalog(model());
  assert.match(md, /alpha/);
  assert.match(md, /hh/);
  assert.match(md, /1\.7\.4/);
  assert.match(md, /claude plugin marketplace add 21-BreakinCode\/cc-plugins/);
  assert.match(md, /## Update everything/);
  assert.match(md, /claude plugin marketplace update cc-plugins/);
});

// --- site data ---
const siteDataFor = (overrides) =>
  buildSiteData({ plugins: [{ name: 'alpha', tagline: '', summary: '', commands: [], skills: [], config: [], changelog: '', ...overrides }] });

test('buildSiteData parses changelog headings with an em-dash or a hyphen before the date', () => {
  const changelog = [
    '## 0.3.0 - 2026-09-25',
    '- **feat:** newest, hyphen heading',
    '## 0.2.0 — 2026-09-24',
    '- **fix:** middle, em-dash heading',
    '## 0.1.0 - 2026-09-20',
    '- **feat:** oldest, hyphen heading',
  ].join('\n');
  const [plugin] = siteDataFor({ changelog }).plugins;
  assert.deepEqual(plugin.changelog, [
    { version: '0.3.0', date: '2026-09-25', changes: [{ type: 'feat', html: 'newest, hyphen heading' }] },
    { version: '0.2.0', date: '2026-09-24', changes: [{ type: 'fix', html: 'middle, em-dash heading' }] },
    { version: '0.1.0', date: '2026-09-20', changes: [{ type: 'feat', html: 'oldest, hyphen heading' }] },
  ]);
});

test('buildSiteData joins wrapped changelog lines into their bullet and renders inline Markdown', () => {
  const changelog = [
    '## 2.2.0 — 2026-08-10',
    '- **feat:** snapshots into `.autoresearch/snapshot/` instead',
    '  of committing, not just a git repo.',
    '- **test:** a discard reverts to the last *kept* state.',
  ].join('\n');
  const [plugin] = siteDataFor({ changelog }).plugins;
  assert.deepEqual(plugin.changelog[0].changes, [
    { type: 'feat', html: 'snapshots into <code>.autoresearch/snapshot/</code> instead of committing, not just a git repo.' },
    { type: 'test', html: 'a discard reverts to the last <em>kept</em> state.' },
  ]);
});

test('buildSiteData renders prose fields to HTML', () => {
  const [plugin] = siteDataFor({
    tagline: 'Flags **FACT:** claims',
    summary: 'Runs `refresh-policy`.',
    commands: [{ name: '/x:run', description: 'Set to `0`' }],
    config: [{ name: 'X_DIR', default: '—', description: 'Where `distill` writes' }],
  }).plugins;
  assert.equal(plugin.taglineHtml, 'Flags <strong>FACT:</strong> claims');
  assert.equal(plugin.summaryHtml, '<p>Runs <code>refresh-policy</code>.</p>');
  assert.deepEqual(plugin.commands, [{ name: '/x:run', descriptionHtml: 'Set to <code>0</code>' }]);
  assert.deepEqual(plugin.config, [{ name: 'X_DIR', default: '—', descriptionHtml: 'Where <code>distill</code> writes' }]);
});

// --- markdown ---
test('renderInline escapes HTML and never formats inside code spans', () => {
  assert.equal(renderInline('a <b> & `x < **y**`'), 'a &lt;b&gt; &amp; <code>x &lt; **y**</code>');
  assert.equal(renderInline('**FACT:** and *kept*'), '<strong>FACT:</strong> and <em>kept</em>');
  // Stray stars and an unclosed backtick stay literal text.
  assert.equal(renderInline('*.md and *.json, 2 * 3, `open'), '*.md and *.json, 2 * 3, `open');
});

test('renderBlocks builds paragraphs and bullet / numbered lists', () => {
  const md = ['Intro line', 'continues here.', '', '- one', '- two', '  wrapped', '', '1. first', '2. second'].join('\n');
  assert.equal(
    renderBlocks(md),
    '<p>Intro line continues here.</p><ul><li>one</li><li>two wrapped</li></ul><ol><li>first</li><li>second</li></ol>',
  );
  assert.equal(renderBlocks(''), '');
});

// --- zh-TW translations ---
const englishPlugin = (overrides = {}) => ({ name: 'alpha', tagline: 'A tag', summary: 'A summary', ...overrides });
const freshAlpha = {
  tagline: { text: '標語', translatedFrom: 'A tag' },
  summary: { text: '摘要', translatedFrom: 'A summary' },
};

test('pickFreshTranslations keeps a translation whose source still matches the English', () => {
  assert.deepEqual(pickFreshTranslations([englishPlugin()], { plugins: { alpha: freshAlpha } }), {
    byPlugin: { alpha: { tagline: '標語', summary: '摘要' } },
    warnings: [],
  });
});

test('pickFreshTranslations drops and reports a translation whose English changed', () => {
  const zhContent = { plugins: { alpha: { ...freshAlpha, summary: { text: '舊摘要', translatedFrom: 'An old summary' } } } };
  assert.deepEqual(pickFreshTranslations([englishPlugin()], zhContent), {
    byPlugin: { alpha: { tagline: '標語' } },
    warnings: ['zh-TW stale: alpha.summary'],
  });
});

test('pickFreshTranslations reports every field of a plugin with no entry', () => {
  assert.deepEqual(pickFreshTranslations([englishPlugin()], { plugins: {} }), {
    byPlugin: {},
    warnings: ['zh-TW missing: alpha.tagline', 'zh-TW missing: alpha.summary'],
  });
});

test('pickFreshTranslations treats a blank or non-string text as missing', () => {
  const zhContent = {
    plugins: {
      alpha: {
        tagline: { text: '   ', translatedFrom: 'A tag' },
        summary: { text: 42, translatedFrom: 'A summary' },
      },
    },
  };
  assert.deepEqual(pickFreshTranslations([englishPlugin()], zhContent).warnings, [
    'zh-TW missing: alpha.tagline',
    'zh-TW missing: alpha.summary',
  ]);
});

test('pickFreshTranslations reports an entry for a plugin not in the marketplace', () => {
  const zhContent = { plugins: { alpha: freshAlpha, ghost: { tagline: { text: '幽靈', translatedFrom: 'Ghost' } } } };
  assert.deepEqual(pickFreshTranslations([englishPlugin()], zhContent).warnings, ['zh-TW unknown plugin: ghost']);
});

test('pickFreshTranslations expects no entry for an empty English field', () => {
  const zhContent = { plugins: { alpha: { tagline: freshAlpha.tagline } } };
  assert.deepEqual(pickFreshTranslations([englishPlugin({ summary: '' })], zhContent), {
    byPlugin: { alpha: { tagline: '標語' } },
    warnings: [],
  });
});

test('pickFreshTranslations treats a file with no plugins map as empty', () => {
  assert.deepEqual(pickFreshTranslations([englishPlugin()], {}).warnings, [
    'zh-TW missing: alpha.tagline',
    'zh-TW missing: alpha.summary',
  ]);
});

const sitePlugin = (name) => ({ name, tagline: 'T', summary: 'S', commands: [], skills: [], config: [], changelog: '' });

test('buildSiteData renders zhTW fields with the same Markdown escaping as English', () => {
  const siteData = buildSiteData(
    { plugins: [sitePlugin('alpha'), sitePlugin('beta')] },
    { alpha: { tagline: '執行 `run` <b>', summary: '**重點**摘要' } },
  );
  const [alpha, beta] = siteData.plugins;
  assert.deepEqual(alpha.zhTW, {
    taglineHtml: '執行 <code>run</code> &lt;b&gt;',
    summaryHtml: '<p><strong>重點</strong>摘要</p>',
  });
  assert.equal('zhTW' in beta, false);
});

test('buildSiteData leaves a stale field out of zhTW', () => {
  const siteData = buildSiteData({ plugins: [sitePlugin('alpha')] }, { alpha: { tagline: '標語' } });
  assert.deepEqual(siteData.plugins[0].zhTW, { taglineHtml: '標語' });
});

// --- plugins in their own GitHub repository ---
const betaEntry = { name: 'beta', source: { source: 'github', repo: 'Org/beta' } };
const marketplaceWithBeta = { ...marketplace, plugins: [...marketplace.plugins, betaEntry] };
const betaManifest = { name: 'beta', version: '2.0.0', description: 'Beta one-liner' };
const betaContent = { tagline: 'B tag', summary: 'B summary', category: 'cat' };
const readWithBeta = (manifest, content = betaContent, extra = {}) => (name, folder) =>
  name === 'beta' ? { commands: [], skills: [], manifest, content, ...extra } : fakeRead(name, folder);
const modelWithBeta = (manifest = betaManifest, content = betaContent, extra = {}) =>
  buildModel({ marketplace: marketplaceWithBeta, categories, readPlugin: readWithBeta(manifest, content, extra) });
const betaOf = (m) => m.plugins.find((p) => p.name === 'beta');

test('pluginFolder reads a github source from its snapshot in external/', () => {
  assert.equal(pluginFolder(betaEntry), 'external/beta');
  assert.throws(() => pluginFolder({ name: 'alpha', source: './alpha' }), /"alpha" has an unsupported source/);
  assert.throws(() => pluginFolder({ name: 'x', source: { source: 'npm' } }), /"x" has an unsupported source/);
});

test('github plugin takes version and one-liner from its manifest', () => {
  assert.equal(betaOf(modelWithBeta()).version, '2.0.0');
  assert.equal(betaOf(modelWithBeta()).oneLiner, 'Beta one-liner');
});

test('every plugin installs from the hub marketplace', () => {
  assert.equal(betaOf(modelWithBeta()).install, 'claude plugin install beta@cc-plugins');
  const { cli, update } = modelWithBeta().installAll;
  assert.ok(cli.includes('claude plugin install beta@cc-plugins'));
  assert.ok(update.includes('claude plugin update beta@cc-plugins'));
});

test('install-all, update-all, and settings leave out a plugin marked excludeFromInstallAll', () => {
  const { cli, update, settings } = modelWithBeta(betaManifest, { ...betaContent, excludeFromInstallAll: true }).installAll;
  assert.ok(!cli.includes('beta@'));
  assert.ok(!update.includes('beta@'));
  assert.equal(settings.enabledPlugins['beta@cc-plugins'], undefined);
  assert.ok(update.includes('claude plugin update alpha@cc-plugins'));
});

test('plugin without a manifest version throws', () => {
  assert.throws(() => modelWithBeta(null), /"beta" has no version in external\/beta/);
});

test('sourceUrl is the plugin\'s own GitHub repo', () => {
  const plugins = modelWithBeta().plugins;
  assert.equal(plugins.find((p) => p.name === 'hh').sourceUrl, 'https://github.com/Org/handover-handler');
  assert.equal(betaOf(modelWithBeta()).sourceUrl, 'https://github.com/Org/beta');
  assert.equal(buildSiteData(modelWithBeta()).plugins.find((p) => p.name === 'beta').sourceUrl, 'https://github.com/Org/beta');
});

test('update refreshes the hub marketplace, then updates the plugin', () => {
  const plugins = buildSiteData(modelWithBeta()).plugins;
  assert.equal(plugins.find((p) => p.name === 'beta').update, 'claude plugin marketplace update cc-plugins && claude plugin update beta@cc-plugins');
});

test('plugin with no content config lists the userConfig of its manifest', () => {
  const manifest = {
    ...betaManifest,
    userConfig: {
      vault_path: { type: 'directory', title: 'Vault path', description: 'Vault folder.', required: true },
      retry_limit: { type: 'number', title: 'Retry limit', description: 'Fix loops.', default: 3 },
    },
  };
  assert.deepEqual(betaOf(modelWithBeta(manifest)).config, [
    { name: 'vault_path', default: '—', description: 'Vault folder.' },
    { name: 'retry_limit', default: '3', description: 'Fix loops.' },
  ]);
});

test('content config wins over the manifest userConfig', () => {
  const contentConfig = [{ name: 'BETA_DIR', default: '—', description: 'Hand-written.' }];
  const manifest = { ...betaManifest, userConfig: { other: { description: 'Ignored.' } } };
  assert.deepEqual(betaOf(modelWithBeta(manifest, { ...betaContent, config: contentConfig })).config, contentConfig);
});

test('catalog links a github plugin to its repo, not a README', () => {
  const md = renderCatalog(modelWithBeta());
  assert.ok(md.includes('[beta](https://github.com/Org/beta)'));
  assert.ok(!md.includes('/beta/README.md'));
});

test('buildSiteData adds page only for a plugin with page YAML', () => {
  const page = { en: '__HOOK__: h\n', 'zh-TW': '__HOOK__: 鉤\n' };
  const plugins = buildSiteData(modelWithBeta(betaManifest, betaContent, { page })).plugins;
  assert.deepEqual(plugins.find((p) => p.name === 'beta').page, page);
  assert.equal('page' in plugins.find((p) => p.name === 'alpha'), false);
});

test('buildModel throws on an empty page YAML, so an empty page never reaches plugins.json', () => {
  for (const text of ['', '  \n']) {
    assert.throws(() => modelWithBeta(betaManifest, betaContent, { page: { en: '__HOOK__: h\n', 'zh-TW': text } }), /"beta" has an empty external\/beta\/catalog\/page\.zh-TW\.yaml/);
  }
});

// --- makeReadPlugin reads a plugin snapshot from disk ---
function writeSnapshot() {
  const root = mkdtempSync(join(tmpdir(), 'read-plugin-'));
  const dir = join(root, 'external/demo');
  const write = (rel, text) => {
    mkdirSync(join(dir, rel, '..'), { recursive: true });
    writeFileSync(join(dir, rel), text);
  };
  write('.claude-plugin/plugin.json', '{"name":"demo","version":"1.2.3"}');
  write('CHANGELOG.md', '## 1.2.3 - 2026-01-01\n');
  write('commands/run.md', '---\ndescription: Run it\n---\n');
  write('commands/add.md', '---\ndescription: Add it\n---\n');
  write('commands/old.md', '---\ndescription: "[DEPRECATED] Old"\n---\n');
  write('commands/blank.md', '---\nname: blank\n---\n');
  write('skills/go/SKILL.md', '---\nname: go\ndescription: Go now. Then more.\n---\n');
  write('skills/empty/notes.md', 'no SKILL.md here');
  write('catalog/content.json', '{"tagline":"t"}');
  write('catalog/page.en.yaml', '__HOOK__: h\n');
  return root;
}

test('makeReadPlugin reads commands, skills, changelog, manifest, and catalog files', () => {
  const plugin = makeReadPlugin(writeSnapshot())('demo', 'external/demo');
  assert.deepEqual(plugin.commands, [
    { name: '/demo:add', description: 'Add it' },
    { name: '/demo:run', description: 'Run it' },
  ]);
  assert.deepEqual(plugin.skills, [{ name: 'go', description: 'Go now.' }]);
  assert.equal(plugin.changelog, '## 1.2.3 - 2026-01-01\n');
  assert.equal(plugin.manifest.version, '1.2.3');
  assert.deepEqual(plugin.content, { tagline: 't' });
  assert.equal(plugin.zhTW, undefined);
  assert.deepEqual(plugin.page, { en: '__HOOK__: h\n' });
});

test('makeReadPlugin throws when the plugin folder does not exist', () => {
  assert.throws(() => makeReadPlugin(writeSnapshot())('ghost', 'external/ghost'), /Plugin folder not found: external\/ghost \(for "ghost"\)/);
});

test('parseFrontmatter reads literal and folded block scalars', () => {
  const fm = parseFrontmatter('---\nname: x\ndescription: |\n  First line.\n  Second line.\nother: >-\n  folded\n  text\nlast: y\n---\nbody');
  assert.equal(fm.description, 'First line. Second line.');
  assert.equal(fm.other, 'folded text');
  assert.equal(fm.last, 'y');
});

// --- the real marketplace manifest ---
test('marketplace.json is named 21-cc-plugins and keeps every version in plugin.json', async () => {
  const { readFileSync } = await import('node:fs');
  const manifest = JSON.parse(readFileSync(new URL('../.claude-plugin/marketplace.json', import.meta.url), 'utf8'));
  assert.equal(manifest.name, '21-cc-plugins');
  assert.equal(manifest.metadata.repo, '21-BreakinCode/cc-plugins');
  assert.deepEqual(manifest.plugins.filter((p) => 'version' in p).map((p) => p.name), []);
});

test('every plugin in marketplace.json comes from its own GitHub repository', async () => {
  const { readFileSync } = await import('node:fs');
  const manifest = JSON.parse(readFileSync(new URL('../.claude-plugin/marketplace.json', import.meta.url), 'utf8'));
  assert.deepEqual(manifest.plugins.filter((p) => p.source?.source !== 'github').map((p) => p.name), []);
});
