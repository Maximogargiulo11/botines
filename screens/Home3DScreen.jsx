/* global React, BAG_DATA */

/* Primera pantalla del sitio (/): el Mambacurial gira con el scroll.
   El movimiento está en components/giro3d.js y los estilos en home3d.css. */
function Home3DScreen({ navigate }) {
  const raiz = React.useRef(null);
  React.useLayoutEffect(() => window.iniciarGiro3D(raiz.current), []);

  const todos = Object.values(BAG_DATA.products || {}).flat();
  const precio = (id) => {
    const p = todos.find(x => x.id === id);
    return p && p.price ? '$ ' + Number(p.price).toLocaleString('es-AR') : 'Ver precio';
  };
  const ir = (path) => ({
    href: path,
    onClick: (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); navigate(path);
    },
  });

  return (
    <main className="m3d" ref={raiz}>
      <section id="m3d-historia" aria-label="El Mambacurial en 360 grados">
        <div id="m3d-escena">
          <div id="m3d-botin" aria-hidden="true">
            <picture><source media="(max-width:860px)" srcSet="hero3d/mambacurial-2/m/000.webp" /><img id="m3d-poster" src="hero3d/mambacurial-2/d/000.webp" alt="" style={{ width: '100%', height: '100%' }} /></picture>
            <canvas id="m3d-lienzo" />
          </div>

          <div className="paso" id="m3d-p1" data-cuadro="0">
            <h1>Mambacurial</h1>
            <div className="pie">
              <p>Nike Mercurial Superfly 11 Elite FG,<br />edición especial Kobe Bryant.</p>
              <span className="baja" aria-hidden="true"><i />Deslizá para girarlo</span>
            </div>
          </div>

          <div className="paso" id="m3d-p2" data-cuadro="60">
            <h2>Del parquet al césped</h2>
            <p>En 2013, Nike llevó los colores del Mercurial Vapor IX a las Kobe 8. Trece años después, el diseño vuelve al fútbol.</p>
          </div>

          <div className="paso" id="m3d-p3" data-cuadro="106">
            <h2>Su nombre, bien grande</h2>
            <p>Kobe en el lateral interno, sobre un rosa inspirado en el “Fireberry” original.</p>
          </div>

          <div className="paso" id="m3d-p4" data-cuadro="246">
            <h2>Dalo vuelta</h2>
            <p>Placa de suela brillante con tapones FG, para césped natural firme.</p>
          </div>

          <div className="paso" id="m3d-p6" data-cuadro="324">
            <h2>Kobe, también adentro</h2>
            <p>Su logo en verde, en la lengüeta y en la plantilla.</p>
          </div>

          <div className="paso" id="m3d-p5" data-cuadro="286">
            <h2>Llevalo a la cancha</h2>
            <div className="compra">
              <p className="modelo">Nike Mercurial Superfly 11 Elite FG SE ‘Mambacurial’</p>
              <div className="precio">{precio('ua9bn38')}</div>
              <p>10% OFF pagando por transferencia. Envíos a todo el país.</p>
              <a className="btn" {...ir('/marcas/nike/mercurial/ua9bn38')}>Ver talles y comprar</a>
            </div>
          </div>

          <div id="m3d-avance" aria-hidden="true" />
        </div>
      </section>

      <section id="m3d-versiones">
        <h2>Elegí tu Mambacurial</h2>
        <div className="par">
          <a {...ir('/marcas/nike/mercurial/ua9bn38')}>
            <div className="foto"><img src="hero3d/mambacurial/superfly.webp" loading="lazy" width={900} height={900} alt="Nike Mercurial Superfly 11 Mambacurial" /></div>
            <h3>Superfly 11</h3>
            <p>Para los que viven del ritmo explosivo y la carrera en línea recta.</p>
            <div className="fila"><b>{precio('ua9bn38')}</b><span>Ver ficha</span></div>
          </a>
          <a {...ir('/marcas/nike/mercurial/sg06kak')}>
            <div className="foto"><img src="hero3d/mambacurial/vapor.webp" loading="lazy" width={900} height={900} alt="Nike Mercurial Vapor 17 Mambacurial, caña baja" /></div>
            <h3>Vapor 17</h3>
            <p>Más ligero y ágil, para cambios rápidos de dirección en espacios reducidos.</p>
            <div className="fila"><b>{precio('sg06kak')}</b><span>Ver ficha</span></div>
          </a>
        </div>
      </section>

      <section id="m3d-fotos" aria-label="Fotos del lanzamiento">
        <img src="hero3d/mambacurial/foto-1.webp" loading="lazy" width={900} height={1200} alt="Suela iridiscente del Mambacurial rodeada por una serpiente verde" />
        <img src="hero3d/mambacurial/foto-2.webp" loading="lazy" width={900} height={1200} alt="Puntera del Mambacurial con el logo verde texturado" />
        <img src="hero3d/mambacurial/foto-3.webp" loading="lazy" width={900} height={1200} alt="Mambacurial con la silueta de Kobe en la suela" />
      </section>

      <section id="m3d-nota">
        <h2>Trece años para cerrar el círculo</h2>
        <div>
          <p>La historia completa del Mambacurial, desde el Vapor IX y las Kobe 8 de 2013 hasta esta edición.</p>
          <a className="btn" {...ir('/lanzamientos/nike-completa-el-circulo-de-mambacurial-con-el-lanzamiento-de-esta-edicion-especial')}>Leer la nota</a>
        </div>
      </section>
    </main>
  );
}

Object.assign(window, { Home3DScreen });
