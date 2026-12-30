/**
 * GEDK Atlas: 150 VST3 and CLAP plugins, one public repository each.
 *
 * `atlas.json` is the catalog the release scripts generate. Screenshots live in
 * `public/atlas/screenshots/` and are served from `/atlas/screenshots/`.
 */
import catalog from './atlas.json';

export type AtlasGroup = 'synth' | 'fx' | 'lab';
export type AtlasPlugin = Omit<(typeof catalog)[number], 'group'> & {group: AtlasGroup};

export const ATLAS_VERSION = 'v0.5.0';
export const ATLAS_PLUGINS = catalog as AtlasPlugin[];

const OWNER = 'https://github.com/offlineartisan';
export const ATLAS_LINKS = {
  gedk: `${OWNER}/gedk`,
  hub: `${OWNER}/gedk-atlas`,
  qa: `${OWNER}/gedk-atlas/blob/main/QA.md`,
};

export const GROUP_LABELS: Record<AtlasGroup, string> = {
  synth: 'Instruments',
  fx: 'Effects',
  lab: 'Samplers, MIDI and lab',
};

export const GROUP_TAGS: Record<AtlasGroup, string> = {
  synth: 'Synth',
  fx: 'Effect',
  lab: 'Lab',
};

export const number = (plugin: AtlasPlugin) => `#${String(plugin.id).padStart(3, '0')}`;
export const repository = (plugin: AtlasPlugin) => `${OWNER}/${plugin.package}`;
export const platforms = [
  {target: 'linux-x86_64', label: 'Linux'},
  {target: 'macos-arm64', label: 'macOS'},
] as const;
type Target = (typeof platforms)[number]['target'];
export const download = (plugin: AtlasPlugin, target: Target, format: 'vst3' | 'clap') =>
  `${repository(plugin)}/releases/download/${ATLAS_VERSION}/${plugin.package}-${target}.${format}.tar.gz`;
export const suiteDownload = (target: Target) =>
  `${ATLAS_LINKS.hub}/releases/download/${ATLAS_VERSION}/gedk-atlas-${target}.vst3.tar.gz`;
//NOTE: The query busts the 10-minute Pages cache when a release redraws the editors.
export const screenshot = (plugin: AtlasPlugin) =>
  `/atlas/${plugin.screenshot}?v=${ATLAS_VERSION.slice(1)}`;
