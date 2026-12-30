import {useEffect, useMemo, useRef, useState, type MouseEvent} from 'react';

import {
  ATLAS_LINKS,
  ATLAS_PLUGINS as plugins,
  ATLAS_VERSION,
  GROUP_LABELS,
  GROUP_TAGS,
  download,
  platforms,
  suiteDownload,
  number,
  repository,
  screenshot,
  type AtlasGroup,
  type AtlasPlugin,
} from '~/lib/content/atlas';
import styles from './AtlasPage.module.css';

type Group = 'all' | AtlasGroup;
type Tier = 'all' | 'top' | 'gems';
interface Filters {
  q: string;
  use: string;
  design: string;
  group: Group;
  tier: Tier;
}

const NONE: Filters = {q: '', use: '', design: '', group: 'all', tier: 'all'};

const designs = [...new Map(plugins.map(p => [p.design, p.designName]))]
  .map(([id, name]) => ({id, name, count: plugins.filter(p => p.design === id).length}))
  .sort((a, b) => a.name.localeCompare(b.name));
const useCases = [...new Set(plugins.map(p => p.useCase))].sort();
const groups: {id: Group; label: string; count: number}[] = [
  {id: 'all', label: 'All plugins', count: plugins.length},
  ...(Object.keys(GROUP_LABELS) as AtlasGroup[]).map(id => ({
    id,
    label: GROUP_LABELS[id],
    count: plugins.filter(p => p.group === id).length,
  })),
];
const tiers: {id: Tier; label: string}[] = [
  {id: 'all', label: 'All'},
  {id: 'top', label: 'Top 100'},
  {id: 'gems', label: 'Hidden gems'},
];

/** Filters from a query string. Unknown values fall back to showing everything. */
function parse(search: string): Filters {
  const params = new URLSearchParams(search);
  const pick = <T extends string>(key: string, allowed: readonly T[], fallback: T) => {
    const value = params.get(key) as T | null;
    return value !== null && allowed.includes(value) ? value : fallback;
  };
  return {
    q: params.get('q') ?? '',
    use: pick('use', useCases, ''),
    design: pick('design', designs.map(d => d.id), ''),
    group: pick('group', groups.map(g => g.id), 'all'),
    tier: pick('tier', tiers.map(t => t.id), 'all'),
  };
}

function serialize(filters: Filters) {
  const params = new URLSearchParams();
  for (const key of Object.keys(NONE) as (keyof Filters)[]) {
    if (filters[key] !== NONE[key]) params.set(key, filters[key]);
  }
  const query = params.toString();
  return query ? `?${query}` : '';
}

function matches(p: AtlasPlugin, f: Filters, q: string) {
  if (f.design && p.design !== f.design) return false;
  if (f.use && p.useCase !== f.use) return false;
  if (f.group !== 'all' && p.group !== f.group) return false;
  if (f.tier === 'top' && p.id > 100) return false;
  if (f.tier === 'gems' && p.id <= 100) return false;
  if (!q) return true;
  return [number(p), p.title, p.useCase, p.purpose, p.package, p.designName, p.repo, p.desc, p.license]
    .some(value => value.toLowerCase().includes(q));
}

const plain = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

/** `/atlas`: every GEDK Atlas plugin, searchable and filterable. */
export function AtlasPage() {
  const [filters, setFilters] = useState(NONE);
  const [viewing, setViewing] = useState<number | null>(null);
  const loaded = useRef(false);
  const browse = useRef<HTMLElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);

  //NOTE: The page is prerendered with no query, so filters from the address
  //NOTE: are read after hydration rather than during it.
  useEffect(() => {
    setFilters(parse(window.location.search));
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    const url = window.location.pathname + serialize(filters) + window.location.hash;
    window.history.replaceState(window.history.state, '', url);
  }, [filters]);

  const results = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return plugins.filter(p => matches(p, filters, q));
  }, [filters]);

  const set = (patch: Partial<Filters>) => setFilters(current => ({...current, ...patch}));
  const filtered = serialize(filters) !== '';
  const shown = viewing === null ? null : results[viewing];

  const show = (index: number) => {
    setViewing((index + results.length) % results.length);
    if (!viewer.current?.open) viewer.current?.showModal();
  };

  const browseDesign = (event: MouseEvent, design: string) => {
    if (!plain(event)) return;
    event.preventDefault();
    setFilters({...NONE, design});
    browse.current?.scrollIntoView({block: 'start'});
  };

  return (
    <div className={styles.root}>
      <main className={styles.main} id="content">
        <header className={styles.panel}>
          <div className={styles.heading}>
            <span>GEDK · {ATLAS_VERSION}</span>
            <span>Linux x86-64 · macOS arm64</span>
          </div>
          <h1>GEDK Atlas</h1>
          <p>
            {plugins.length} stereo instruments, effects and MIDI tools for VST3 and CLAP.
            Browse individual downloads by sound, use case or one of {designs.length} GEDK design systems.
          </p>
          <div className={styles.suite}>
            <strong>Complete VST3 suite</strong>
            {platforms.map(({target, label}) => (
              <a key={target} href={suiteDownload(target)} aria-label={`Download the VST3 suite for ${label}`}>
                {label} ↓
              </a>
            ))}
          </div>
          <p className={styles.note}>One bundle adds all {plugins.length} devices to your host. Choose the suite or individual VST3s to avoid duplicates. CLAP can coexist with either.</p>
          <details className={styles.guide}>
            <summary>Installation and compatibility</summary>
            <p>Extract the archive, copy the entire plug-in file or bundle to the matching folder, then rescan your host. Remove the old VST3 Atlas suite before installing its replacement.</p>
            <dl className={styles.install}>
              <div><dt>Linux</dt><dd>VST3 <code>~/.vst3/</code><br />CLAP <code>~/.clap/</code></dd></div>
              <div><dt>macOS</dt><dd>VST3 <code>~/Library/Audio/Plug-Ins/VST3/</code><br />CLAP <code>~/Library/Audio/Plug-Ins/CLAP/</code></dd></div>
            </dl>
            <p>Linux uses X11 or XWayland. Mac builds are ad hoc signed and unnotarized. Gatekeeper may block downloaded bundles.</p>
            <a href={ATLAS_LINKS.hub + '/blob/main/SHA256SUMS'}>Archive checksums ↗</a>
          </details>
          <nav className={styles.links} aria-label="Atlas links">
            <a href="#browse">Browse {plugins.length} plugins ↓</a>
            <a href={ATLAS_LINKS.gedk}>GEDK on GitHub ↗</a>
            <a href={ATLAS_LINKS.hub}>Kitchen sink ↗</a>
            <a href={ATLAS_LINKS.qa}>QA report ↗</a>
          </nav>
        </header>

        <section className={styles.panel} id="browse" ref={browse} aria-label="Find a plugin">
          <div className={styles.groups} role="group" aria-label="Filter by kind">
            {groups.map(g => (
              <button key={g.id} type="button" aria-pressed={filters.group === g.id}
                onClick={() => set({group: g.id})}>
                {g.label}
                <strong>{g.count}</strong>
              </button>
            ))}
          </div>

          <div className={styles.fields}>
            <label className={styles.search}>
              <span>Search</span>
              <input type="search" value={filters.q} autoComplete="off" spellCheck={false}
                placeholder="Sound, task, plugin, upstream or design"
                onChange={e => set({q: e.target.value})} />
            </label>
            <label>
              <span>Use case</span>
              <select value={filters.use} onChange={e => set({use: e.target.value})}>
                <option value="">All use cases</option>
                {useCases.map(use => <option key={use} value={use}>{use}</option>)}
              </select>
            </label>
            <label>
              <span>Design system</span>
              <select value={filters.design} onChange={e => set({design: e.target.value})}>
                <option value="">All design systems</option>
                {designs.map(d => <option key={d.id} value={d.id}>{d.name} ({d.count})</option>)}
              </select>
            </label>
          </div>

          <div className={styles.status}>
            <div className={styles.tiers} role="group" aria-label="Filter by list">
              {tiers.map(tier => (
                <button key={tier.id} type="button" aria-pressed={filters.tier === tier.id}
                  onClick={() => set({tier: tier.id})}>
                  {tier.label}
                </button>
              ))}
            </div>
            <p aria-live="polite">
              Showing {results.length} of {plugins.length}
              {filtered ? (
                <button type="button" className={styles.reset} onClick={() => setFilters(NONE)}>
                  Clear filters
                </button>
              ) : null}
            </p>
          </div>
        </section>

        {results.length ? (
          <ul className={styles.grid}>
            {results.map((p, index) => (
              <li key={p.id} className={styles.card}>
                <div className={styles.cardTop}>
                  <span className={styles.number}>{number(p)}</span>
                  <span className={styles.tags}>
                    <span>{GROUP_TAGS[p.group]}</span>
                    {p.id > 100 ? <span>Gem</span> : null}
                  </span>
                </div>
                <h2>
                  <a href={repository(p)}>{p.title}</a>
                  <small>{p.package}</small>
                </h2>
                <button type="button" className={styles.shot} onClick={() => show(index)}
                  aria-label={`Enlarge the ${p.title} editor`}>
                  <img src={screenshot(p)} width={752} height={346} loading="lazy" decoding="async"
                    alt={`Atlas ${number(p)}, ${p.title}, plugin editor`} />
                </button>
                <div className={styles.facts}>
                  <span>{p.useCase}</span>
                  <a href={`/atlas?design=${p.design}`} onClick={e => browseDesign(e, p.design)}
                    aria-label={`Browse ${p.designName} editors`}>
                    {p.designName}
                  </a>
                </div>
                <p>{p.purpose}.</p>
                <p className={styles.origin}>
                  Built from <a href={`https://github.com/${p.repo}`}>{p.repo}</a> · {p.license}
                </p>
                <div className={styles.downloads}>
                  {(['vst3', 'clap'] as const).map(format => (
                    <div key={format}>
                      <strong>{format.toUpperCase()}</strong>
                      {platforms.map(({target, label}) => (
                        <a key={target} href={download(p, target, format)}
                          aria-label={`Download ${p.title} ${format.toUpperCase()} for ${label}`}>{label} ↓</a>
                      ))}
                    </div>
                  ))}
                  <a href={repository(p)}>Repository ↗</a>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <section className={`${styles.panel} ${styles.empty}`}>
            <p>No plugins match these filters.</p>
            <button type="button" className={styles.reset} onClick={() => setFilters(NONE)}>
              Clear filters
            </button>
          </section>
        )}
      </main>

      <dialog ref={viewer} className={styles.viewer} aria-label={shown ? shown.title : 'Editor'}
        onClose={() => setViewing(null)}
        onClick={e => { if (e.target === e.currentTarget) viewer.current?.close(); }}
        onKeyDown={e => {
          if (viewing === null) return;
          if (e.key === 'ArrowLeft') show(viewing - 1);
          if (e.key === 'ArrowRight') show(viewing + 1);
        }}>
        {shown && viewing !== null ? (
          <>
            <div className={styles.heading}>
              <h2><span>{number(shown)}</span> {shown.title}</h2>
              <button type="button" className={styles.close} onClick={() => viewer.current?.close()}
                autoFocus>
                Close
              </button>
            </div>
            <img src={screenshot(shown)} width={752} height={346}
              alt={`Atlas ${number(shown)}, ${shown.title}, plugin editor`} />
            <div className={styles.stepper}>
              <button type="button" aria-label="Previous plugin" disabled={results.length < 2}
                onClick={() => show(viewing - 1)}>←</button>
              <span>
                {viewing + 1} of {results.length} · {shown.designName} ·{' '}
                <a href={repository(shown)}>Repository ↗</a>
              </span>
              <button type="button" aria-label="Next plugin" disabled={results.length < 2}
                onClick={() => show(viewing + 1)}>→</button>
            </div>
          </>
        ) : null}
      </dialog>
    </div>
  );
}
