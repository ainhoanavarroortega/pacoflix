export function HomeHeader({ profile }) {
  const isAdmin = profile?.role === 'admin'

  return <header className="pf-navbar">
    <div className="container-fluid px-4 px-md-5 d-flex flex-wrap align-items-center justify-content-between gap-3">
      <a href="#/" className="pf-brand">
        <img src="/pacoflix/img/favicon.png" alt="" />
        <span>PACOFLIX</span>
      </a>
      <nav className="pf-nav-links pf-home-nav" aria-label="Navegación principal">
        <a href="#/" className="d-none d-md-inline-flex">Inicio</a>
        <a href="#/catalogo">Catálogo</a>
        {isAdmin && <a href="#/sobres">Mis sobres</a>}
        {isAdmin && <a href="#/admin" className="pf-admin-link">Admin</a>}
      </nav>
      <span className="pf-birthday-pill">🎂 Cumpleaños de Paco</span>
    </div>
  </header>
}
