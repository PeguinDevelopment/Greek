// Einfacher Hash-Router (funktioniert auf GitHub Pages ohne Server-Konfiguration).
//   #/                    Start
//   #/areas               Bereiche
//   #/area/<areaId>       Übersicht eines Bereichs
//   #/lesson/<id>?test=1  Lektion (optional als Kurztest)
//   #/round/today/<modus> Heute lernen (recommended, new, solo, sentences)
//   #/round/learn/<lektion>, #/round/review/<lektion>/<solo|sentences>
//   #/round/due/<modus>, #/round/problems/<modus>
//   #/words, #/words-test/<stufe>, #/listen, #/progress, #/memory
//   #/verbs, #/verb/<id>, #/conjugate?weak=1

export interface Route {
  path: string;
  parts: string[];
  query: URLSearchParams;
}

function parse(): Route {
  const hash = location.hash.replace(/^#/, '') || '/';
  const [path = '/', query = ''] = hash.split('?');
  return { path, parts: path.split('/').filter(Boolean), query: new URLSearchParams(query) };
}

class Router {
  current = $state<Route>(parse());
  /** Wie viele Schritte innerhalb der App zurückgegangen werden kann */
  private depth = 0;

  constructor() {
    window.addEventListener('hashchange', () => {
      this.current = parse();
    });
  }

  go(path: string, opts: { replace?: boolean } = {}): void {
    if (opts.replace) {
      history.replaceState(null, '', `#${path}`);
      this.current = parse();
    } else {
      this.depth++;
      location.hash = path;
    }
  }

  back(fallback = '/'): void {
    if (this.depth > 0) {
      this.depth--;
      history.back();
    } else this.go(fallback, { replace: true });
  }
}

export const router = new Router();

export const lessonPath = (id: string, test = false) => `/lesson/${id}${test ? '?test=1' : ''}`;
