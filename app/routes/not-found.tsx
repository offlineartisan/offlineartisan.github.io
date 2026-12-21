import errorStyles from '~/kit/error-page.module.css';
import {t} from '~/lib/i18n';
import {SITE} from '~/lib/site';

//NOTE: A route rather than a thrown 404, because a static host has no status
//NOTE: codes to throw. The build prerenders this at /404 and copies it to
//NOTE: /404.html, which GitHub Pages serves (with a real 404 status) for every
//NOTE: path it has no file for. The client then matches that path to this
//NOTE: same splat route, so the page hydrates as itself.
export function meta() {
  return [{title: `${SITE.name}: ${t('common.errors.notFoundTitle')}`}];
}

export default function NotFound() {
  return (
    <div className={errorStyles.root}>
      <main className={errorStyles.main} id="content">
        <h1 className={`${errorStyles.title} ${errorStyles.titleNotFound}`}>
          {t('common.errors.notFoundTitle')} 404
        </h1>
        <a className={errorStyles.back} href="/">
          <span aria-hidden="true">⭠</span> {t('common.actionsNav.backHome')}
        </a>
      </main>
    </div>
  );
}
