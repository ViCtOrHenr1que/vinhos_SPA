import { useEffect, useRef, type MouseEvent } from 'react';
import { Outlet, useLocation } from 'react-router';
import { Footer } from './Footer';
import { Header } from './Header';

export function Layout() {
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);

  // Ao trocar de página, volta ao topo, como numa navegação tradicional.
  useEffect(() => {
    window.scrollTo(0, 0);
    // `pathname` não é usado no corpo do efeito: ele está nas dependências justamente
    // para disparar o efeito a cada troca de rota.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [pathname]);

  // Com HashRouter, um href="#conteudo" trocaria a rota; por isso o foco é feito via JS.
  const skipToContent = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    mainRef.current?.focus();
  };

  return (
    <>
      <a href="#conteudo" className="skip-link" onClick={skipToContent}>
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" ref={mainRef} tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
