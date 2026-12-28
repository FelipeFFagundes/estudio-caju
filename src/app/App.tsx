import { useState } from 'react';
import { Lightbox, type Galeria } from './components/Lightbox';
import { NavBar } from './components/NavBar';
import { projetoAberto } from './data';
import { useAncora } from './hooks/useAncora';
import { useReveal } from './hooks/useReveal';
import { PaginaProjeto } from './sections/PaginaProjeto';
import { Rodape } from './sections/Rodape';
import { Contato, Hero, ProjetoCaju, Projetos, Sobre } from './sections/Secoes';

export default function App() {
  const [galeria, setGaleria] = useState<Galeria | null>(null);
  useAncora();
  useReveal();

  return (
    <>
      <a href="#conteudo" className="skip">
        Pular para o conteúdo
      </a>
      <NavBar />
      {projetoAberto ? (
        <PaginaProjeto projeto={projetoAberto} abrir={setGaleria} />
      ) : (
        <>
          <Hero />
          <main id="conteudo">
            <ProjetoCaju abrir={setGaleria} />
            <Projetos abrir={setGaleria} />
            <Sobre abrir={setGaleria} />
            <Contato />
          </main>
        </>
      )}
      <Rodape />
      <Lightbox galeria={galeria} onChange={setGaleria} />
    </>
  );
}
