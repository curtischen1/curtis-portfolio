import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Timeline } from './components/Timeline';
import { Work } from './components/Work';
import { About } from './components/About';
import { ArticleView } from './components/Article';
import { articles, type Article } from './data/articles';
import { Footer } from './components/Footer';

type Page = 'home' | 'writing' | 'about';

// After the first page view, page switches use a gentler entrance (see
// [data-nav="repeat"] in index.css). Set before the next page renders.
function markRepeatNavigation() {
  document.documentElement.dataset.nav = 'repeat';
}

// URL is the source of truth: /, /about, /writing, /writing/<article id>.
function getRouteFromPath(): { page: Page; article: Article | null } {
  const [first, second] = window.location.pathname.replace(/^\/|\/$/g, '').split('/');
  if (first === 'writing') {
    const article = articles.find((a) => a.id === second) ?? null;
    // Unknown article id: show the list and tidy the URL instead of a broken page.
    if (second && !article) window.history.replaceState(null, '', '/writing');
    return { page: 'writing', article };
  }
  if (first === 'about') return { page: 'about', article: null };
  return { page: 'home', article: null };
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>(() => getRouteFromPath().page);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(() => getRouteFromPath().article);

  useEffect(() => {
    const onPopState = () => {
      markRepeatNavigation();
      const route = getRouteFromPath();
      setCurrentPage(route.page);
      setSelectedArticle(route.article);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Two responsive scales driven off window width:
  //  --canvas-scale: 1 at >=1280px, shrinks to a 0.5 floor below that so the
  //    visually-composed sections (Hero/About) stay pixel-correct on small screens.
  //  --up-scale: 1 up to 1536px (every laptop renders the "design" layout
  //    unchanged), then grows so big monitors scale the whole home page up
  //    uniformly instead of stranding the timeline on the left. Applied via
  //    CSS `zoom` (not transform) so the timeline's scroll math keeps working.
  useEffect(() => {
    const DESIGN_WIDTH = 1280;
    const MIN_SCALE = 0.5;
    const UP_THRESHOLD = 1536;
    const MAX_UP = 1.75;
    const updateScale = () => {
      const w = window.innerWidth;
      const scale = Math.max(MIN_SCALE, Math.min(1, w / DESIGN_WIDTH));
      document.documentElement.style.setProperty('--canvas-scale', String(scale));
      const upScale = Math.max(1, Math.min(MAX_UP, w / UP_THRESHOLD));
      document.documentElement.style.setProperty('--up-scale', String(upScale));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  function handleNavigate(page: Page) {
    markRepeatNavigation();
    const url = page === 'home' ? '/' : `/${page}`;
    window.history.pushState(null, '', url);
    setCurrentPage(page);
    setSelectedArticle(null);
  }

  function openArticle(article: Article) {
    markRepeatNavigation();
    window.history.pushState(null, '', `/writing/${article.id}`);
    setSelectedArticle(article);
  }

  function closeArticle() {
    markRepeatNavigation();
    window.history.pushState(null, '', '/writing');
    setSelectedArticle(null);
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F1EEE1' }}>
      <Header currentPage={currentPage} onNavigate={handleNavigate} />

      <main className="px-6 py-4">
        {currentPage === 'home' && (
          <div key="home" className="home-stage max-w-5xl mx-auto">
            <div className="page-enter">
              <Hero onNavigate={handleNavigate} />
            </div>
            <div className="page-enter-delayed">
              <Timeline />
            </div>
          </div>
        )}

        {currentPage === 'writing' && !selectedArticle && (
          <div key="writing" className="max-w-4xl mx-auto">
            <Work onSelectArticle={openArticle} />
          </div>
        )}

        {currentPage === 'writing' && selectedArticle && (
          <div key={`article-${selectedArticle.id}`} className="max-w-6xl mx-auto page-enter">
            <ArticleView
              article={selectedArticle}
              onBack={closeArticle}
            />
          </div>
        )}

        {currentPage === 'about' && (
          <div key="about" className="max-w-4xl mx-auto">
            <About />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}