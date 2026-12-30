/* global React, BAG_DATA, BAG_BUSCADOR */

const BUSCA_POR_PAGINA = 24;

/* Selector de talle: lo usan el buscador y la página de Botines */
function TallePicker({ talles, value, onPick, hay }) {
  const fila = React.useRef(null);
  // En el celular la fila se desliza: dejar a la vista el talle elegido
  React.useLayoutEffect(() => {
    const el = fila.current, b = el.querySelector('.is-active');
    if (b) el.scrollLeft = b.offsetLeft - el.offsetLeft - (el.clientWidth - b.offsetWidth) / 2;
  }, [value]);
  return (
    <div className="bag-talles" ref={fila} role="group" aria-label="Talle US">
      {talles.map(t => (
        <button key={t} type="button" className={`bag-talle ${value === t ? 'is-active' : ''}`} aria-pressed={value === t}
          disabled={hay ? !hay(t) && value !== t : false} onClick={() => onPick(value === t ? '' : t)}>
          <b>{t.replace('.', ',')}</b>
          {BAG_BUSCADOR.ARG[t] && <span>ARG {BAG_BUSCADOR.ARG[t].replace('.', ',')}</span>}
        </button>
      ))}
    </div>
  );
}

function TalleStrip({ navigate }) {
  const talles = React.useMemo(() => BAG_BUSCADOR.talles(BAG_BUSCADOR.lista(BAG_DATA)), []);
  return (
    <section className="bag-talle-strip">
      <div className="bag-talle-strip__head">
        <h2>¿Qué talle US usás?</h2>
        <a href="/buscar" onClick={(e) => { e.preventDefault(); navigate('/buscar'); }}>Abrir el buscador →</a>
      </div>
      <TallePicker talles={talles} value={BAG_BUSCADOR.guardado()} onPick={(t) => { if (t) BAG_BUSCADOR.guardar(t); navigate('/buscar'); }} />
    </section>
  );
}

function SearchScreen({ navigate }) {
  const B = BAG_BUSCADOR;
  const items = React.useMemo(() => B.lista(BAG_DATA), []);
  const talles = React.useMemo(() => B.talles(items), [items]);
  const precios = React.useMemo(() => {
    const v = items.map(x => x.precio), paso = 10000;
    return { min: Math.ceil(Math.min(...v) / paso) * paso, max: Math.ceil(Math.max(...v) / paso) * paso, paso };
  }, [items]);
  const marcas = BAG_DATA.brands.filter(b => items.some(x => x.marca === b.slug));

  const [f, setF] = React.useState(() => {
    const url = B.leer(window.location.search);
    // Sin búsqueda en la dirección: arranca con el talle de la última visita
    if (!window.location.search) url.talle = B.guardado();
    if (!talles.includes(url.talle)) url.talle = '';
    return url;
  });
  const [cuantos, setCuantos] = React.useState(() => (window.history.state && window.history.state.cuantos) || BUSCA_POR_PAGINA);
  const [abierto, setAbierto] = React.useState(false);

  const cambiar = (c) => {
    if ('talle' in c) B.guardar(c.talle);
    setF(x => ({ ...x, ...c }));
    setCuantos(BUSCA_POR_PAGINA);
  };
  const limpiar = () => cambiar({ q: '', talle: '', marca: '', suela: '', precio: 0 });

  React.useEffect(() => { window.history.replaceState(window.history.state, '', '/buscar' + B.escribir(f)); }, [f]);

  // Al volver desde un botín, quedar a la misma altura de la lista
  React.useLayoutEffect(() => {
    const y = window.history.state && window.history.state.y;
    if (y) requestAnimationFrame(() => window.scrollTo(0, y));
  }, []);
  const abrir = (e, ruta) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    window.history.replaceState({ y: window.scrollY, cuantos }, '', window.location.href);
    navigate(ruta);
  };

  const res = React.useMemo(() => B.buscar(items, f), [items, f]);
  const hay = (c) => B.buscar(items, { ...f, ...c }).length > 0;
  const sinTalle = f.talle ? B.buscar(items, { ...f, talle: '' }).filter(x => !x.talles.length).length : 0;
  const extras = [f.marca, f.suela, f.precio].filter(Boolean).length;
  const alguno = extras || f.talle || f.q.trim();
  const opcion = (campo, valor, texto) => (
    <button key={valor} type="button" className={`bag-chip ${f[campo] === valor ? 'is-active' : ''}`} aria-pressed={f[campo] === valor}
      disabled={f[campo] !== valor && !hay({ [campo]: valor })} onClick={() => cambiar({ [campo]: f[campo] === valor ? '' : valor })}>{texto}</button>
  );

  return (
    <main className="bag-search">
      <header className="bag-search__head">
        <h1 className="bag-search__title">Buscá tu botín</h1>
        <div className="bag-search__box">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 L21 21"/></svg>
          <input type="search" value={f.q} placeholder="Modelo, color o marca" aria-label="Buscar botines por modelo, color o marca" enterKeyHint="search"
            onChange={(e) => cambiar({ q: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); }} />
        </div>
      </header>

      <section className="bag-search__filters">
        <div className="bag-search__label">¿Qué talle US usás?</div>
        <TallePicker talles={talles} value={f.talle} onPick={(t) => cambiar({ talle: t })} hay={(t) => hay({ talle: t })} />
        <p className="bag-search__hint">La equivalencia ARG es aproximada y sale de la tabla de Nike. En otras marcas, mirá la tabla de talles del botín.</p>

        <button type="button" className="bag-search__more" aria-expanded={abierto} onClick={() => setAbierto(v => !v)}>
          Marca, césped y precio{extras ? ` (${extras})` : ''}
          <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M2 4 L6 8 L10 4"/></svg>
        </button>
        <div className={`bag-search__row ${abierto ? 'is-open' : ''}`}>
          <div role="group" aria-label="Marca"><div className="bag-search__label">Marca</div>
            <div className="bag-chips">{marcas.map(b => opcion('marca', b.slug, b.name))}</div></div>
          <div role="group" aria-label="Tipo de césped"><div className="bag-search__label">Césped natural</div>
            <div className="bag-chips">{opcion('suela', 'FG', 'Firme (FG)')}{opcion('suela', 'SG', 'Blando (SG)')}</div></div>
          <div className="bag-search__price"><label className="bag-search__label" htmlFor="bag-precio">Precio: {f.precio ? `hasta ${window.formatPrice(f.precio)}` : 'todos'}</label>
            <input id="bag-precio" type="range" min={precios.min} max={precios.max} step={precios.paso} value={f.precio || precios.max}
              onChange={(e) => { const v = Number(e.target.value); cambiar({ precio: v >= precios.max ? 0 : v }); }} /></div>
        </div>
      </section>

      <div className="bag-search__bar">
        <div role="status"><b>{res.length}</b> {res.length === 1 ? 'botín' : 'botines'}{f.talle ? ` en US ${f.talle.replace('.', ',')}` : ''}</div>
        {alguno ? <button type="button" className="bag-search__clear" onClick={limpiar}>Limpiar</button> : null}
        <label className="bag-search__sort"><span>Ordenar</span>
          <select value={f.orden} onChange={(e) => cambiar({ orden: e.target.value })}>
            <option value="">Más nuevos</option><option value="menor">Menor precio</option><option value="mayor">Mayor precio</option>
          </select></label>
      </div>

      {res.length === 0 && (
        <div className="bag-empty-state">
          <p>No encontramos botines con esa combinación. Probá sacando algún filtro o escribinos y te ayudamos a buscarlo.</p>
          <div className="bag-search__empty-actions">
            <button type="button" className="bag-btn bag-btn--primary" onClick={limpiar}>VER TODOS</button>
            <a className="bag-btn bag-btn--ghost" href="https://ig.me/m/botinesaltagamacba" target="_blank" rel="noreferrer">CONSULTAR POR INSTAGRAM</a>
          </div>
        </div>
      )}

      <section className="bag-products-grid" aria-label="Resultados">
        {res.slice(0, cuantos).map(({ p, ruta, talles: ts }) => (
          <a className="bag-product-grid-card bag-search__card" key={p.id} href={ruta} onClick={(e) => abrir(e, ruta)}>
            <div className="bag-product-grid-card__media"><img src={'/' + ((p.images && p.images[0]) || '').replace(/^\//, '')} alt="" loading="lazy" decoding="async" /></div>
            <div className="bag-product-grid-card__body">
              <div className="bag-tag">{(p.colorway || '').toUpperCase()}</div>
              <div className="bag-product-grid-card__name">{p.name}</div>
              <div className="bag-product-grid-card__price">{window.formatPrice(p.price)}</div>
              <div className="bag-search__sizes">{ts.length ? `US ${ts.slice().sort((a, b) => a - b).map(t => t.replace('.', ',')).join(' · ')}` : 'Consultá talles'}</div>
            </div>
          </a>
        ))}
      </section>

      {res.length > cuantos && (
        <div className="bag-search__next"><button type="button" className="bag-btn bag-btn--ghost" onClick={() => setCuantos(n => n + BUSCA_POR_PAGINA)}>VER MÁS BOTINES ({res.length - cuantos})</button></div>
      )}
      {sinTalle > 0 && (
        <p className="bag-search__note">Hay {sinTalle} {sinTalle === 1 ? 'botín más que todavía no tiene' : 'botines más que todavía no tienen'} los talles cargados. <a href="https://ig.me/m/botinesaltagamacba" target="_blank" rel="noreferrer">Consultanos por Instagram</a>.</p>
      )}
    </main>
  );
}

Object.assign(window, { SearchScreen, TalleStrip });
