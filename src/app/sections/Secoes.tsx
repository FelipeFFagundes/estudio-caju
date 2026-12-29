import { useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight, Maximize2 } from 'lucide-react';
import { contato, enderecoDoProjeto, iconeDoPrograma, imagens, linkDoWhatsApp, programas, projetos, servicos, sobre, socias, type Projeto } from '../data';
import { saudacao } from '../orcamento';
import { Algarismos } from '../components/Algarismos';
import { DesenhoEm3D } from '../components/DesenhoEm3D';
import type { Galeria } from '../components/Lightbox';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from '../components/ui/carousel';
import { Orcamento } from './Orcamento';

export type Abrir = (g: Galeria) => void;

// Opens in solid caju, and the photo comes through once it has loaded. If it never does, the orange stays.
export function Hero() {
  const [comFoto, setComFoto] = useState(false);
  return (
    <header id="inicio" className={`hero${comFoto ? ' hero--foto' : ''}`}>
      <img
        ref={(img) => {
          if (img?.complete && img.naturalWidth) setComFoto(true);
        }}
        onLoad={() => setComFoto(true)}
        className="hero__img"
        src={imagens.quarto01}
        alt="Render de quarto com bancada iluminada, prateleiras e quadro abstrato"
        fetchPriority="high"
      />
      <div className="hero__content">
        <h1>Otimizando processos no seu escritório</h1>
        <p>Detalhamento de obra, detalhamento de marcenaria, modelagem 3D e render.</p>
        <div className="hero__acoes">
          <a href="#contato" className="button button--light">
            Solicitar orçamento
          </a>
          <a href="#projeto-caju" className="button button--contorno">
            Conheça nossos serviços
          </a>
        </div>
      </div>
    </header>
  );
}

// Marks the name of each front, so it can take a colour of its own. The words stay as written.
const destacarFrente = (texto: string) =>
  texto
    .split(/(Projeto Caju|Projeto Castanha)/)
    .map((parte, i) => (i % 2 ? <strong key={parte}>{parte}</strong> : parte));

export function Sobre({ abrir }: { abrir: Abrir }) {
  return (
    <section id="sobre" className="section">
      <div className="container">
        <div className="section__intro" data-reveal>
          <h2>Sobre nós</h2>
        </div>
        <div className="sobre">
          <p className="sobre__abertura">{sobre.abertura}</p>
          <p>{sobre.nome}</p>
          <div className="frentes" data-reveal="0.5">
            {sobre.frentes.map((p) => (
              <p key={p} className="sobre__frente">
                {destacarFrente(p)}
              </p>
            ))}
          </div>
          <p>{sobre.fecho}</p>
        </div>
        <ul className="equipe">
          {socias.map((s) => (
            <li key={s.name}>
              <button
                type="button"
                className="zoom"
                aria-label={`Ampliar foto de ${s.name}`}
                onClick={(e) => abrir({ images: [s.image], index: 0, title: s.name, origem: e.currentTarget })}
              >
                <img src={s.image} alt={`${s.name}, sentada ao lado de um piano`} loading="lazy" />
              </button>
              <div>
                <h3>{s.name}</h3>
                <p>{s.bio}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ProjetoCaju({ abrir }: { abrir: Abrir }) {
  return (
    <section id="projeto-caju" className="section">
      <div className="container">
        <div className="section__intro" data-reveal>
          <h2>Serviços</h2>
          <p>
            Com o Projeto Caju, você ganha mais tempo para focar na captação de novos clientes,
            enquanto cuidamos do desenvolvimento técnico dos seus projetos.
          </p>
        </div>
        <ul className="servicos">
          {servicos.map((s) => (
            <li key={s.title}>
              <button
                type="button"
                className="frame zoom"
                aria-label={`Ampliar imagem de ${s.title}`}
                onClick={(e) =>
                  abrir({ images: s.desenho ? [s.image, s.desenho] : [s.image], index: 0, title: s.title, origem: e.currentTarget })
                }
              >
                {s.desenho ? (
                  <DesenhoEm3D desenho={s.desenho} tresD={s.image} alt={s.title} loading="lazy" />
                ) : (
                  <img src={s.image} alt={s.title} className={s.prancha ? 'fit-contain' : undefined} loading="lazy" />
                )}
              </button>
              <h3>{s.title}</h3>
              <p>{s.description}</p>
            </li>
          ))}
        </ul>
        <div className="servicos__base">
          <ul className="programas" aria-label="Programas que usamos">
            {programas.map((p) => {
              const icone = iconeDoPrograma(p);
              return (
                <li key={p}>
                  {icone && <img src={icone} alt="" />}
                  {p}
                </li>
              );
            })}
          </ul>
          <a href="#contato" className="button">
            Solicitar orçamento
          </a>
        </div>
      </div>
    </section>
  );
}

// One project's pictures. Each sheet shows whole, and the controls sit below it so nothing covers the drawing.
function GaleriaProjeto({ projeto, abrir }: { projeto: Projeto; abrir: Abrir }) {
  const { title, images } = projeto;
  const [api, setApi] = useState<CarouselApi>();
  const [atual, setAtual] = useState(0);
  const botao = useRef<HTMLButtonElement>(null);
  const ampliar = (index: number) => abrir({ images, index, title, origem: botao.current });

  useEffect(() => {
    if (!api) return;
    const aoMudar = () => setAtual(api.selectedScrollSnap());
    aoMudar();
    api.on('select', aoMudar).on('reInit', aoMudar);
    return () => {
      api.off('select', aoMudar).off('reInit', aoMudar);
    };
  }, [api]);

  return (
    <Carousel className="projeto__galeria" opts={{ loop: true, breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } } }} setApi={setApi} aria-label={`Imagens de ${title}`}>
      <CarouselContent>
        {images.map((img, i) => (
          <CarouselItem key={img} aria-hidden={i !== atual || undefined}>
            {/* Shortcut for mouse and touch: the keyboard uses the Ampliar button */}
            <div className="projeto__slide" onClick={() => ampliar(i)}>
              <img src={img} alt={`${title}, imagem ${i + 1}`} loading="lazy" />
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="projeto__controles">
        <CarouselPrevious className="projeto__seta" />
        <CarouselNext className="projeto__seta" />
        <p className="projeto__conta" aria-live="polite">
          <span className="sr-only">Imagem </span>
          <Algarismos>{`${atual + 1} de ${images.length}`}</Algarismos>
        </p>
        <button
          ref={botao}
          type="button"
          className="projeto__ampliar"
          aria-label={`Ampliar imagem ${atual + 1} de ${title}`}
          onClick={() => ampliar(atual)}
        >
          <Maximize2 size={18} aria-hidden="true" /> Ampliar
        </button>
      </div>
    </Carousel>
  );
}

// On phones the description starts cut to a few lines (site.css) and opens in place.
// The button only exists while there is text left to show.
function Descricao({ projeto }: { projeto: Projeto }) {
  const [aberta, setAberta] = useState(false);
  const [cortada, setCortada] = useState(false);
  const texto = useRef<HTMLParagraphElement>(null);
  const id = useId();

  useEffect(() => {
    const el = texto.current;
    if (!el || aberta) return;
    const medidor = new ResizeObserver(() => setCortada(el.scrollHeight > el.clientHeight + 1));
    medidor.observe(el);
    return () => medidor.disconnect();
  }, [aberta]);

  const alternar = () => {
    setAberta(!aberta);
    // Closing pulls the button up the page: bring the start of the text back into view with it
    if (aberta) requestAnimationFrame(() => texto.current?.scrollIntoView({ block: 'nearest' }));
  };

  return (
    <>
      <p ref={texto} id={id} className={`projeto__descricao${aberta ? ' is-aberta' : ''}`}>
        {projeto.description}
      </p>
      {cortada && (
        <button type="button" className="projeto__mais" aria-expanded={aberta} aria-controls={id} onClick={alternar}>
          {aberta ? 'Ler menos' : 'Ler mais'}
          <span className="sr-only"> sobre {projeto.title}</span>
        </button>
      )}
    </>
  );
}

export function FichaDoProjeto({ projeto: p }: { projeto: Projeto }) {
  return (
    <dl className="projeto__ficha">
      <div><dt>Tipo</dt><dd>{p.category}</dd></div>
      <div><dt>Localização</dt><dd>{p.location}</dd></div>
      <div><dt>Área</dt><dd><Algarismos>{p.area}</Algarismos></dd></div>
      <div><dt>Ano</dt><dd><Algarismos>{p.year}</Algarismos></dd></div>
      <div><dt>Cliente</dt><dd>{p.client}</dd></div>
    </dl>
  );
}

export function ProgramasDoProjeto({ projeto }: { projeto: Projeto }) {
  return (
    <ul className="projeto__tools" aria-label="Programas usados">
      {projeto.tools.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

export function Projetos({ abrir }: { abrir: Abrir }) {
  return (
    <section id="projetos" className="section section--caju">
      <div className="container">
        <div className="section__intro" data-reveal>
          <h2>Nossos projetos</h2>
          <p>Uma vitrine das nossas últimas realizações.</p>
        </div>
        <ul className="projetos">
          {projetos.map((p) => (
            <li key={p.title} className="projeto">
              <GaleriaProjeto projeto={p} abrir={abrir} />

              <h3>{p.title}</h3>

              <FichaDoProjeto projeto={p} />

              <div className="projeto__texto">
                <Descricao projeto={p} />
                <ProgramasDoProjeto projeto={p} />
                <a href={enderecoDoProjeto(p)} className="button projeto__link">
                  Ver projeto<span className="sr-only"> {p.title}</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// `referencia` is the project whose page is open: the quote form cites it.
export function Contato({ referencia }: { referencia?: string }) {
  const [usuario, dominio] = contato.email.split('@');
  return (
    <section id="contato" className="section section--blush">
      <div className="container">
        <div className="section__intro" data-reveal>
          <h2>Entre em contato</h2>
          <p>Pronto para começar? Vamos conversar sobre como podemos ajudar no seu próximo projeto.</p>
        </div>
        <div className="contato-area">
          <Orcamento referencia={referencia} />
          <div className="contato-area__direto">
            <ul className="contatos">
              <li>
                <a className="contato" href={linkDoWhatsApp(saudacao)} target="_blank" rel="noopener noreferrer">
                  <h3>WhatsApp</h3>
                  <span className="contato__valor">{contato.telefone}</span>
                  <span className="contato__acao">Iniciar conversa <ArrowUpRight size={16} aria-hidden="true" /></span>
                </a>
              </li>
              <li>
                <a className="contato" href={`mailto:${contato.email}`}>
                  <h3>E-mail</h3>
                  <span className="contato__valor">
                    {usuario}
                    <wbr />@{dominio}
                  </span>
                  <span className="contato__acao">Enviar e-mail <ArrowUpRight size={16} aria-hidden="true" /></span>
                </a>
              </li>
            </ul>
            <div className="contatos__local">
              <h3>Localização</h3>
              <p className="contato__valor">{contato.cidade}, Brasil</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
