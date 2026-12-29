import { ArrowRight } from 'lucide-react';
import { DesenhoEm3D } from '../components/DesenhoEm3D';
import { enderecoDoProjeto, projetos, type Projeto } from '../data';
import { Contato, FichaDoProjeto, ProgramasDoProjeto, type Abrir } from './Secoes';

// A project's own page, /projetos/<slug>/. It reads from the same data as the home page.
export function PaginaProjeto({ projeto, abrir }: { projeto: Projeto; abrir: Abrir }) {
  const { title, images, desenho, tresD } = projeto;
  const proximo = projetos[(projetos.indexOf(projeto) + 1) % projetos.length];
  // Without the pair in the capa folder, the page opens with the first picture of the gallery
  const abertura = desenho && tresD ? [{ src: desenho, legenda: 'Desenho' }, { src: tresD, legenda: '3D' }] : [{ src: images[0], legenda: '' }];

  return (
    <main id="conteudo">
      {/* This id keeps Projetos marked in the bar while the project is on screen */}
      <article id="projetos">
        <header className="section section--caju pagina__topo">
          <div className="container">
            <nav className="trilha" aria-label="Você está em">
              <ol>
                <li><a href="/#projetos">Projetos</a></li>
                <li aria-current="page">{title}</li>
              </ol>
            </nav>
            <h1>{title}</h1>
            <div className={`par${abertura.length === 1 ? ' par--uma' : ''}`}>
              {abertura.map(({ src, legenda }, index) => (
                <figure key={src}>
                  <button
                    type="button"
                    className="frame zoom"
                    aria-label={`Ampliar ${legenda || 'imagem'} de ${title}`}
                    onClick={(e) => abrir({ images: abertura.map((a) => a.src), index, title, origem: e.currentTarget })}
                  >
                    {desenho && src === tresD ? (
                      <DesenhoEm3D desenho={desenho} tresD={src} alt={`${title}, ${legenda}`} />
                    ) : (
                      <img src={src} alt={`${title}${legenda && `, ${legenda}`}`} />
                    )}
                  </button>
                  {legenda && <figcaption>{legenda}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </header>

        <section className="section">
          <div className="container">
            <div className="pagina__dados">
              <FichaDoProjeto projeto={projeto} />
              <div className="pagina__texto">
                <p>{projeto.description}</p>
                <ProgramasDoProjeto projeto={projeto} />
                <a href="#contato" className="button">
                  Solicitar orçamento
                </a>
              </div>
            </div>

            <h2 className="sr-only">Imagens do projeto</h2>
            <ul className="pranchas">
              {images.map((src, index) => (
                <li key={src}>
                  <button
                    type="button"
                    className="frame zoom"
                    aria-label={`Ampliar imagem ${index + 1} de ${title}`}
                    onClick={(e) => abrir({ images, index, title, origem: e.currentTarget })}
                  >
                    <img src={src} alt={`${title}, imagem ${index + 1}`} className="fit-contain" loading="lazy" />
                  </button>
                </li>
              ))}
            </ul>

            {proximo !== projeto && (
              <a className="proximo" href={enderecoDoProjeto(proximo)}>
                Próximo projeto: {proximo.title} <ArrowRight size={24} aria-hidden="true" />
              </a>
            )}
          </div>
        </section>
      </article>
      <Contato referencia={title} />
    </main>
  );
}
