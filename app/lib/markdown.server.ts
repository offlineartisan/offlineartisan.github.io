import GithubSlugger from 'github-slugger';
import type {Element, ElementContent, Root, RootContent} from 'hast';
import {toHtml} from 'hast-util-to-html';
import {toString} from 'hast-util-to-string';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import {bundledLanguages, createCssVariablesTheme, createHighlighter} from 'shiki';
import type {Highlighter} from 'shiki';
import {unified} from 'unified';
import {SKIP, visit} from 'unist-util-visit';

import {youtubeEmbed} from './youtube';
import readme from '../../content/rattlecage.md?raw';

// Build-time only. Keep the Markdown parser and highlighter out of client bundles.
export async function renderReadme(repository: string, labels: RenderLabels) {
  const tree = await parseMarkdown(readme);
  const sections = indexHeadings(tree);
  embedFilms(tree);

  // Keep fragment links on this page. Relative paths belong to the GitHub checkout.
  visit(tree, 'element', (node) => {
    const {href} = node.properties;
    if (node.tagName !== 'a' || typeof href !== 'string' || /^(#|\/|[a-z]+:)/i.test(href)) return;
    const kind = href.endsWith('/') ? 'tree' : 'blob';
    node.properties.href = `${repository}/${kind}/main/${href}`;
  });

  markInlineCode(tree);
  frameTables(tree, labels);
  await colourCode(tree, labels);
  linkHeadings(tree);
  return {html: toHtml(tree), sections};
}

interface RenderLabels {
  /** The accessible name of a table's scrolling frame. `n` counts from 1. */
  table: (n: number) => string;
  /** The accessible name of a code block's frame. `lang` is the fence's own word. */
  code: (lang: string | undefined) => string;
}

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  //NOTE: Raw HTML is let through, parsed into the tree by `rehype-raw`, and
  //NOTE: then held to GitHub's own allow-list by `rehype-sanitize`. A script
  //NOTE: or an event handler in the markdown does not survive it.
  .use(remarkRehype, {allowDangerousHtml: true})
  .use(rehypeRaw)
  .use(rehypeSanitize);

function isElement(
  node: RootContent | ElementContent | Root,
  tag?: string,
): node is Element {
  return node.type === 'element' && (tag === undefined || node.tagName === tag);
}

/** Parse Markdown into a sanitized HAST root. */
async function parseMarkdown(markdown: string): Promise<Root> {
  return (await processor.run(processor.parse(markdown))) as Root;
}

/**
 * A paragraph that is only a link to a YouTube video becomes the player, with
 * the link's words as its title. GitHub shows the same line as a link.
 *
 * This runs after `rehype-sanitize`, which drops an iframe written by hand.
 */
function embedFilms(root: Root) {
  visit(root, 'element', (node) => {
    if (node.tagName !== 'p' || node.children.length !== 1) return;
    const [link] = node.children;
    if (!isElement(link, 'a')) return;
    const id = /^https:\/\/youtu\.be\/([\w-]{11})$/.exec(String(link.properties.href))?.[1];
    if (!id) return;
    const title = toString(link);
    node.tagName = 'iframe';
    node.properties = {...youtubeEmbed(id, title), dataFilm: ''};
    node.children = [];
    return SKIP;
  });
}

/** Assign GitHub-compatible IDs to headings and collect h2 sections. */
function indexHeadings(tree: Root) {
  const slugger = new GithubSlugger();
  const sections: {id: string; text: string}[] = [];

  visit(tree, 'element', (node) => {
    if (!/^h[1-6]$/.test(node.tagName)) return;
    const text = toString(node);
    const id = slugger.slug(text);
    node.properties.id = id;
    if (node.tagName === 'h2') sections.push({id, text});
  });

  return sections;
}

/**
 * Says which code in a sentence may be broken across lines.
 *
 * A short name is kept whole: `cargo-xwin` cut at its hyphen reads as two
 * things. Code with spaces in it, a command or a signature, wraps at them, and
 * a long path may break anywhere, or on a phone it is wider than the page.
 */
function markInlineCode(root: Root) {
  visit(root, 'element', (node) => {
    if (node.tagName === 'pre') return SKIP;
    if (node.tagName !== 'code') return;
    const text = toString(node);
    if (/\s/.test(text) || text.length > 18) node.properties.dataWrap = '';
  });
}

/**
 * Each table in a frame that scrolls sideways by itself.
 *
 * `--floor` is the narrowest the table may be laid out, in characters: for
 * each column, its longest cell, counted up to twenty-two. Below that the
 * frame scrolls. Without it a table of long code beside prose gives the prose
 * a column one word wide.
 */
function frameTables(root: Root, labels: RenderLabels) {
  let count = 0;

  visit(root, 'element', (node, index, parent) => {
    if (node.tagName !== 'table' || parent === undefined || index === undefined) return;
    count += 1;

    const widths: number[] = [];
    visit(node, 'element', (row) => {
      if (row.tagName !== 'tr') return;
      const cells = row.children.filter((cell): cell is Element => isElement(cell));
      cells.forEach((cell, column) => {
        const {align} = cell.properties;
        if (align) {
          cell.properties.dataAlign = String(align);
          delete cell.properties.align;
        }
        const text = toString(cell);
        //NOTE: A heading cell may wrap, so it asks only for its longest word.
        const wanted =
          cell.tagName === 'th'
            ? Math.max(0, ...text.split(/\s+/).map((word) => word.length))
            : text.length;
        widths[column] = Math.max(widths[column] ?? 0, wanted);
      });
    });

    //NOTE: In a cell a name of any length is kept whole, and one too long for
    //NOTE: its column widens the table. Only code with spaces in it wraps.
    visit(node, 'element', (code) => {
      if (code.tagName !== 'code') return;
      if (/\s/.test(toString(code))) code.properties.dataWrap = '';
      else delete code.properties.dataWrap;
    });

    //NOTE: A table written with an empty heading row, to get a table at all.
    //NOTE: The row stays in the document and is not drawn.
    const head = node.children.find((child): child is Element => isElement(child, 'thead'));
    if (head && toString(head).trim() === '') head.properties.dataEmpty = '';

    const floor = widths.reduce((sum, width) => sum + Math.min(width, 22) + 3, 0);
    node.properties.style = `--floor:${floor}`;

    parent.children[index] = {
      type: 'element',
      tagName: 'div',
      properties: {dataFrame: 'table', role: 'group', ariaLabel: labels.table(count), tabIndex: 0},
      children: [node],
    };
    return SKIP;
  });
}

//NOTE: The colours are not in the markup. Shiki's variables theme names each
//NOTE: token's role, the role becomes a class here, and the stylesheet gives
//NOTE: the class a colour from this site's palette.
const TOKEN_CLASS: Record<string, string> = {
  'token-keyword': 'tk',
  'token-string': 'ts',
  'token-string-expression': 'ts',
  'token-comment': 'tc',
  'token-constant': 'tn',
  'token-function': 'tf',
  'token-parameter': 'tp',
  'token-punctuation': 'tx',
  'token-link': 'tl',
};

const CODE_THEME = createCssVariablesTheme({
  name: 'site',
  variablePrefix: '--shiki-',
  fontStyle: false,
});

let highlighter: Promise<Highlighter> | undefined;

/** The fence's own word for its language: `rust,ignore` is `rust`. */
function fenceLanguage(code: Element): string | undefined {
  const classes = code.properties.className;
  const named = (Array.isArray(classes) ? classes : []).find(
    (name) => typeof name === 'string' && name.startsWith('language-'),
  );
  return typeof named === 'string'
    ? named.slice('language-'.length).split(',')[0] || undefined
    : undefined;
}

/** Each code block coloured, in a frame that scrolls sideways by itself. */
async function colourCode(root: Root, labels: RenderLabels) {
  const blocks: {pre: Element; code: Element; language: string | undefined}[] = [];
  visit(root, 'element', (node) => {
    if (node.tagName !== 'pre') return;
    const code = node.children.find((child): child is Element => isElement(child, 'code'));
    if (code) blocks.push({pre: node, code, language: fenceLanguage(code)});
    return SKIP;
  });
  if (blocks.length === 0) return;

  highlighter ??= createHighlighter({themes: [CODE_THEME], langs: []});
  const shiki = await highlighter;

  for (const {pre, code, language} of blocks) {
    //NOTE: A language Shiki does not know is set as plain text, like a fence
    //NOTE: with no language. The text is the same either way.
    const known = language !== undefined && language in bundledLanguages;
    if (known && !shiki.getLoadedLanguages().includes(language)) {
      await shiki.loadLanguage(language as keyof typeof bundledLanguages);
    }

    const source = toString(code).replace(/\n$/, '');
    const coloured = shiki.codeToHast(source, {lang: known ? language : 'text', theme: 'site'});
    const shikiPre = coloured.children.find((child): child is Element => isElement(child, 'pre'));
    const shikiCode = shikiPre?.children.find((child): child is Element =>
      isElement(child, 'code'),
    );
    if (!shikiCode) throw new Error('The highlighter returned no code block.');

    for (const line of shikiCode.children) {
      if (!isElement(line, 'span')) continue;
      line.children = line.children.map((token) => {
        if (!isElement(token, 'span')) return token;
        const role = /--shiki-([a-z-]+)/.exec(String(token.properties.style ?? ''))?.[1];
        const className = role ? TOKEN_CLASS[role] : undefined;
        //NOTE: Text in the block's own ink needs no span around it.
        if (!className) return {type: 'text', value: toString(token)};
        token.properties = {className: [className]};
        return token;
      });
    }

    pre.properties = {
      dataFrame: 'code',
      ...(language ? {dataLang: language} : {}),
      //NOTE: A block in no language is a diagram or a file tree, and its
      //NOTE: lines are not numbered.
      ...(known ? {} : {dataPlain: ''}),
      role: 'group',
      ariaLabel: labels.code(language),
      tabIndex: 0,
    };
    code.properties = {};
    code.children = shikiCode.children;
  }
}

/**
 * A link around the words of each section heading, to the heading itself, so
 * a reader can copy the address of a section. The h1 is the page: its address
 * is the page's.
 */
function linkHeadings(root: Root) {
  visit(root, 'element', (node) => {
    if (!/^h[2-6]$/.test(node.tagName)) return;
    let linked = false;
    visit(node, 'element', (child) => {
      if (child.tagName === 'a') linked = true;
    });
    //NOTE: A heading that already holds a link keeps it. A link inside a link
    //NOTE: is not HTML.
    if (linked) return SKIP;
    node.children = [
      {
        type: 'element',
        tagName: 'a',
        properties: {href: `#${node.properties.id}`, dataAnchor: ''},
        children: node.children,
      },
    ];
    return SKIP;
  });
}
