import { isPlainClick } from './isPlainClick';

type Page = 'home' | 'writing' | 'about';

interface HeaderProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export function Header({ currentPage, onNavigate }: HeaderProps) {
  return (
    <header className="site-header">
      <nav className="site-header__nav">
        {(['home', 'about', 'writing'] as Page[]).map((page) => (
          <a
            key={page}
            href={page === 'home' ? '/' : `/${page}`}
            aria-current={currentPage === page ? 'page' : undefined}
            onClick={(e) => {
              if (!isPlainClick(e)) return; // let Cmd/Ctrl-click open a new tab
              e.preventDefault();
              onNavigate(page);
            }}
            className={`site-header__link${currentPage === page ? ' site-header__link--active' : ''}`}
          >
            {page}
          </a>
        ))}
      </nav>
    </header>
  );
}
