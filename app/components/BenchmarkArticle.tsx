import {useState} from 'react';
import {Link} from 'react-router';

import {BENCHMARKS_ARTICLE as article} from '~/lib/content/articles';
import data from '~/lib/content/benchmarks.json';
import download from '~/lib/content/benchmarks.json?url';
import {t} from '~/lib/i18n';
import styles from './BenchmarkArticle.module.css';

const {timings, patchSpeedups, veriContestLiteFirstPassByAttempt: passes, verusBench} = data;
type Suite = keyof typeof timings;
type Timing = (typeof timings)[Suite][number];
const speedup = (row: Timing) => row.baselineMs / row.rattlecageMs;
const saved = (row: Timing) => 100 * (1 - row.rattlecageMs / row.baselineMs);
const time = (ms: number) => ms < 1 ? `${(ms * 1000).toFixed(2)} µs` : `${ms.toFixed(3)} ms`;
const ratio = (n: number) => `${n.toFixed(2)}×`;
const suites = (Object.keys(timings) as Suite[]).map(name => {
  const rows = timings[name];
  const mean = Math.exp(rows.reduce((sum, row) => sum + Math.log(speedup(row)), 0) / rows.length);
  return {name, rows, mean};
});

const scope: Record<Suite, string> = {
  'perf-ninja-rs': 'Rust labs · Criterion estimates',
  'perf-ninja': 'C++ labs · Google Benchmark CPU time',
  AlgoTune: '12 of 154 tasks · reference solver',
  'PIE-Perf': '10 Python samples · original submissions',
};

function Timings() {
  const [suite, setSuite] = useState(suites[0]);
  const [selected, setSelected] = useState(0);
  const {name, rows} = suite;
  const row = rows[selected];
  const delta = saved(row);
  return (
    <section className={styles.panel} id="timings">
      <div className={styles.heading}>
        <h2><span>01</span> Runtime by task</h2>
        <span>Geometric mean speedup</span>
      </div>
      <div className={styles.suites} role="group" aria-label="Choose a benchmark suite">
        {suites.map(item => (
          <button key={item.name} aria-pressed={suite === item}
            onClick={() => {setSuite(item); setSelected(0);}}>
            {item.name}
            <strong>{ratio(item.mean)}</strong>
          </button>
        ))}
      </div>
      <div className={styles.instrument}>
        <div className={styles.readout} aria-live="polite" aria-atomic="true">
          <div className={styles.stepper}>
            <button aria-label="Previous task"
              onClick={() => setSelected((selected + rows.length - 1) % rows.length)}>←</button>
            <span>Task {selected + 1} of {rows.length}</span>
            <button aria-label="Next task"
              onClick={() => setSelected((selected + 1) % rows.length)}>→</button>
          </div>
          <h3>{row.task}</h3>
          <strong>{ratio(speedup(row))}</strong>
          <p>{Math.abs(delta).toFixed(1)}% {delta < 0 ? 'more' : 'less'} time</p>
          <dl>
            <div><dt>Baseline</dt><dd>{time(row.baselineMs)}</dd></div>
            <div><dt>Rattlecage</dt><dd>{time(row.rattlecageMs)}</dd></div>
          </dl>
        </div>
        <div className={styles.graph}>
          <div className={styles.heading}>
            <strong>Time saved</strong>
            <span>Choose a bar to inspect</span>
          </div>
          <div className={styles.plot} role="group" aria-label={`Time saved by task in ${name}, highest first`}>
            {[100, 75, 50, 25, 0].map(tick => (
              <span key={tick} className={styles.tick} style={{bottom: tick + '%'}} aria-hidden="true">
                <span>{tick}%</span>
              </span>
            ))}
            {rows.map((r, i) => (
              <button key={name + r.task} title={r.task} aria-pressed={i === selected}
                aria-label={`${r.task}, ${ratio(speedup(r))} speedup, ${saved(r).toFixed(1)}% time saved`}
                onClick={() => setSelected(i)}>
                <span className={styles.bar} data-loss={saved(r) < 0}
                  style={{height: Math.abs(saved(r)) + '%', animationDelay: i * 22 + 'ms'}} />
                <span className={styles.index}>{i + 1}</span>
              </button>
            ))}
          </div>
          <p>{scope[name]}</p>
        </div>
      </div>
      <details>
        <summary>All {rows.length} timings for {name}</summary>
        <div className={styles.scroll} tabIndex={0} role="region" aria-label="Task timings">
          <table>
            <thead><tr><th>Task</th><th>Baseline</th><th>Rattlecage</th><th>Speedup</th></tr></thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.task}>
                  <th scope="row">{r.task}</th><td>{time(r.baselineMs)}</td>
                  <td>{time(r.rattlecageMs)}</td><td>{ratio(speedup(r))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

function Patches() {
  return (
    <section className={styles.panel} id="patches">
      <h2><span>02</span> Five patches against the human fixes</h2>
      <p>Rattlecage ran faster on four of the five tasks we sampled. On GSO’s NumPy task,
        its patch passed the tests but ran slower than the original code.</p>
      <div className={styles.legend}>
        <span>Rattlecage</span><span>Human patch</span><span>1× = original code</span>
      </div>
      {patchSpeedups.map(patch => (
        <div className={styles.patch} key={patch.id}>
          <h3>{patch.project} <small>{patch.suite} / {patch.id}</small></h3>
          <div className={styles.tracks}>
            {(['rattlecage', 'human'] as const).map(key => (
              <div key={key}>
                <span style={{width: (patch[key] / 6 * 100) + '%'}} />
                <strong><span className={styles.sr}>{key} </span>{ratio(patch[key])}</strong>
              </div>
            ))}
          </div>
        </div>
      ))}
      <details>
        <summary>How we compared the patches</summary>
        <p>Each pair uses the same unpatched code as its baseline. GSO reports geometric means
          across tests (2 of 102 tasks sampled). SWE-fficiency reports runtime ratios (2 of 498).
          For SWE-Perf (1 of 140), a 77.5% reduction leaves 22.5% of the original runtime,
          or 4.44× speedup. The human patch cut runtime by 73.3%.</p>
      </details>
    </section>
  );
}

const total = passes.reduce((sum, count) => sum + count, 0);

function Proofs() {
  const [attempt, setAttempt] = useState(passes.length);
  const solved = passes.slice(0, attempt).reduce((sum, count) => sum + count, 0);
  return (
    <section className={styles.panel} id="proofs">
      <h2><span>03</span> How many proofs passed on the first try?</h2>
      <p>On VeriContest Lite, {passes[0]} of {total} proofs passed on the first check.
        The agent used verifier feedback to revise the rest. Each square represents one problem,
        ordered by its first successful check.</p>
      <div className={styles.progress}>
        <h3>VeriContest Lite <small>ProofGen · Agent Track</small></h3>
        <strong aria-live="polite">{solved} / {total}</strong>
      </div>
      <div className={styles.matrix} aria-hidden="true">
        {Array.from({length: total}, (_, i) => (
          <span key={i} data-pass={i < solved ? i < passes[0] ? 'first' : 'repair' : undefined} />
        ))}
      </div>
      <div className={styles.legend}>
        <span>{passes[0]} first try</span><span>{solved - passes[0]} after revision</span>
        <span>{total - solved} remaining</span>
      </div>
      <div className={styles.attempts} role="group" aria-label="Show proofs passed by attempt">
        <span>By attempt</span>
        {passes.map((_, i) => (
          <button key={i} aria-pressed={attempt === i + 1} aria-label={`Attempt ${i + 1}`}
            onClick={() => setAttempt(i + 1)}>{i + 1}</button>
        ))}
      </div>
      <p>All 300 final programs passed the official scorer with <code>--no-cheating</code>.
        A later revision to one passing proof took the run to eight checks for that problem.</p>
      <div className={styles.links}>
        <a href="https://github.com/HIPREL-Group/VeriContest/pull/9">Submission #9 ↗</a>
        <a href="https://github.com/offlineartisan/VeriContest/tree/49919a995303fcc995ed570b2a53e7e42acb7cbd">Proofs and traces ↗</a>
      </div>
      <div className={styles.progress}>
        <h3>Verus-Bench <small>Full split</small></h3>
        <strong>{verusBench.solved} / {verusBench.total}</strong>
      </div>
      <p>All {verusBench.total} passed Verus and Lynette. With <code>--no-cheating</code>,
        {' '}{verusBench.strictSolved} passed. The remaining benchmark input already contained
        two assumptions. The agent added none.</p>
      <div className={styles.links}>
        <a href="https://github.com/microsoft/verus-proof-synthesis/pull/54">Submission #54 ↗</a>
        <a href="https://github.com/offlineartisan/verus-proof-synthesis/tree/511ea017327dde0026c1024d3404ef3829338c36/solutions">Proofs and verifier ↗</a>
      </div>
    </section>
  );
}

export function BenchmarkArticle() {
  return (
    <div className={styles.root}>
      <main className={styles.main} id="content">
        <header className={styles.panel}>
          <div className={styles.heading}>
            <Link to="/articles">← {t('articles.back')}</Link>
            <time dateTime={article.date}>{article.date}</time>
          </div>
          <h1>{article.title}</h1>
          <p>Rattlecage cut sequence alignment from 2.72 ms to 37 µs by vectorizing the Rust loop.
            Across 13 Rust labs, the geometric mean speedup was {ratio(suites[0].mean)}.</p>
          <nav className={styles.links} aria-label="Benchmark sections">
            <a href="#timings">45 timings ↓</a><a href="#patches">5 patches ↓</a>
            <a href="#proofs">2 proof suites ↓</a><a href={download} download="rattlecage-benchmarks.json">Download JSON ↓</a>
          </nav>
        </header>
        <Timings />
        <Patches />
        <Proofs />
        <section className={styles.panel} id="method">
          <h2>What we measured</h2>
          <p>We ran the performance tests on Linux with a Ryzen 9 7900X3D. Speedup divides
            baseline time by optimized time. Each suite gives every measured task equal weight
            in its geometric mean. Small differences near 1× may be timing noise.</p>
          <p>The C++ chart uses 10 of 12 labs. The saved log lacks a baseline for
            {' '}<code>false_sharing_1</code>, and the recorded baseline for
            {' '}<code>compiler_intrinsics_2</code> conflicts with the run summary.</p>
          <p>Rattlecage Agent used Gemini 4 Neon for both proof suites. We submitted the local scores for leaderboard review.
            The benchmark tests check native patches. Separate Rattle proofs cover five
            standalone kernels only.</p>
          <div className={styles.links}>
            <a href="https://github.com/offlineartisan/rattlecage">Rattlecage on GitHub ↗</a>
            <a href="#content">Back to top ↑</a>
          </div>
        </section>
      </main>
    </div>
  );
}
