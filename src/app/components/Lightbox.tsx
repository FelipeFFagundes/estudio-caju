import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { Algarismos } from './Algarismos';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './ui/dialog';
import { semMovimento } from '../movimento';

// `origem` is the control that opened the viewer: it gets the keyboard focus back on closing.
export type Galeria = { images: string[]; index: number; title: string; origem?: HTMLElement | null };

const SETAS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

const CHEGADA = 'cubic-bezier(0.22, 1, 0.36, 1)'; // --ease-out in site.css

// The same picture on the page: inside the control that opened the viewer, or in the gallery that control belongs to.
function miniatura({ images, index, origem }: Galeria) {
  const { href } = new URL(images[index], location.href);
  const quadro = origem?.closest('.projeto__galeria') ?? origem;
  return [...(quadro?.querySelectorAll('img') ?? [])].find((img) => img.src === href);
}

// Takes the picture from its place on the page to its place in the viewer, so it reads as the same sheet brought closer.
function trazer(img: HTMLImageElement, mini: HTMLImageElement, palco: HTMLElement) {
  const de = mini.getBoundingClientRect();
  const para = img.getBoundingClientRect();
  const estilo = getComputedStyle(mini);
  const corta = estilo.objectFit === 'cover';
  const largura = de.width - 2 * parseFloat(estilo.paddingLeft);
  const altura = de.height - 2 * parseFloat(estilo.paddingTop);
  const escala = Math[corta ? 'max' : 'min'](largura / para.width, altura / para.height);
  // Where the page crops the picture, it starts cropped and opens up on the way
  const sobra = (total: number, visivel: number) => Math.max(0, (total - visivel / escala) / 2);
  const x = de.left + de.width / 2 - (para.left + para.width / 2);
  const y = de.top + de.height / 2 - (para.top + para.height / 2);
  // The place it left stays empty meanwhile: there is only one sheet
  mini.style.visibility = 'hidden';
  palco.setAttribute('data-abrindo', '');
  img.animate(
    [
      { transform: `translate(${x}px, ${y}px) scale(${escala})`, clipPath: `inset(${sobra(para.height, altura)}px ${sobra(para.width, largura)}px)` },
      { transform: 'none', clipPath: 'inset(0px 0px)' },
    ],
    { duration: 420, easing: CHEGADA },
  ).finished.catch(() => {}).then(() => {
    mini.style.removeProperty('visibility');
    palco.removeAttribute('data-abrindo');
  });
}

// Full-screen viewer. Pictures open whole and grow up to real size: click, tap, pinch, Ctrl + wheel or the button.
export function Lightbox({ galeria, onChange }: { galeria: Galeria | null; onChange: (g: Galeria | null) => void }) {
  // Width of the enlarged picture in px, or null while it fits the screen.
  const [largura, setLargura] = useState<number | null>(null);
  const [palco, setPalco] = useState<HTMLDivElement | null>(null);
  const imagem = useRef<HTMLImageElement>(null);
  const inteira = useRef(0);
  const alvo = useRef({ fx: 0, fy: 0, x: 0, y: 0 });
  const gesto = useRef<{ id: number; x: number; y: number; left: number; top: number } | null>(null);
  const arrastou = useRef(false);
  const ultimoClique = useRef(0);
  const sentido = useRef(0);

  // The last gallery stays on screen while the viewer fades out.
  const ultima = useRef<Galeria | null>(null);
  if (galeria) ultima.current = galeria;
  const g = galeria ?? ultima.current;
  const total = g?.images.length ?? 0;

  const fechar = () => {
    setLargura(null);
    onChange(null);
  };

  const mover = (passo: number) => {
    if (!galeria || total < 2) return;
    sentido.current = passo;
    setLargura(null);
    onChange({ ...galeria, index: (galeria.index + passo + total) % total });
  };

  // Resizes the picture around the point (x, y) of the screen, from whole up to real size.
  const redimensionar = (nova: number, x: number, y: number) => {
    const img = imagem.current;
    if (!img?.naturalWidth || !palco) return;
    for (const animacao of img.getAnimations()) animacao.cancel();
    const r = img.getBoundingClientRect();
    const area = palco.getBoundingClientRect();
    if (!largura) inteira.current = r.width;
    const maxima = Math.max(img.naturalWidth, inteira.current * 1.6);
    alvo.current = { fx: (x - r.left) / r.width, fy: (y - r.top) / r.height, x: x - area.left, y: y - area.top };
    setLargura(nova > inteira.current + 1 ? Math.min(nova, maxima) : null);
  };

  const alternarZoom = (x = innerWidth / 2, y = innerHeight / 2) => redimensionar(largura ? 0 : Infinity, x, y);

  // Keeps that point in place once the picture has its new size.
  useLayoutEffect(() => {
    const img = imagem.current;
    if (!largura || !palco || !img) return;
    const { fx, fy, x, y } = alvo.current;
    palco.scrollLeft = img.offsetLeft + img.offsetWidth * fx - x;
    palco.scrollTop = img.offsetTop + img.offsetHeight * fy - y;
  }, [largura, palco]);

  // Opening: only when the viewer appears, not when the picture changes inside it.
  useLayoutEffect(() => {
    const img = imagem.current;
    const mini = ultima.current && miniatura(ultima.current);
    if (!palco) return;
    if (img?.complete && mini?.offsetWidth && !semMovimento()) trazer(img, mini, palco);
    else palco.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
  }, [palco]);

  // Moving on: the next picture arrives from the side it was asked from.
  useLayoutEffect(() => {
    const passo = sentido.current;
    sentido.current = 0;
    if (!passo) return;
    const de = semMovimento() ? { opacity: 0 } : { opacity: 0, transform: `translateX(${passo * 48}px)` };
    imagem.current?.animate([de, { opacity: 1, transform: 'none' }], { duration: 260, easing: CHEGADA });
  }, [galeria?.index]);

  // The neighbours load ahead, so moving on does not wait for the network.
  useEffect(() => {
    if (!galeria || total < 2) return;
    for (const passo of [1, -1]) new Image().src = galeria.images[(galeria.index + passo + total) % total];
  }, [galeria, total]);

  const soltar = (trocar = 0) => {
    gesto.current = null;
    palco?.removeAttribute('data-arrastando');
    imagem.current?.style.removeProperty('translate');
    if (trocar) mover(trocar);
  };

  // Pinch and Ctrl + wheel need listeners that can cancel the browser's own zoom, which React's cannot.
  const atual = useRef({ redimensionar, soltar });
  atual.current = { redimensionar, soltar };
  useEffect(() => {
    if (!palco) return;
    let pinca: { distancia: number; largura: number } | null = null;
    const medir = (toques: TouchList) => {
      const a = toques[0];
      const b = toques[1];
      return {
        distancia: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
        x: (a.clientX + b.clientX) / 2,
        y: (a.clientY + b.clientY) / 2,
      };
    };
    const aoTocar = (e: TouchEvent) => {
      pinca = null;
      if (e.touches.length !== 2 || !imagem.current) return;
      atual.current.soltar();
      arrastou.current = true;
      pinca = { distancia: medir(e.touches).distancia, largura: imagem.current.offsetWidth };
    };
    const aoMover = (e: TouchEvent) => {
      if (!pinca || e.touches.length !== 2) return;
      e.preventDefault();
      const { distancia, x, y } = medir(e.touches);
      atual.current.redimensionar(pinca.largura * (distancia / pinca.distancia), x, y);
    };
    const aoRolar = (e: WheelEvent) => {
      if (!e.ctrlKey || !imagem.current) return;
      e.preventDefault();
      atual.current.redimensionar(imagem.current.offsetWidth * Math.exp(-e.deltaY / 200), e.clientX, e.clientY);
    };
    palco.addEventListener('touchstart', aoTocar, { passive: true });
    palco.addEventListener('touchmove', aoMover, { passive: false });
    palco.addEventListener('wheel', aoRolar, { passive: false });
    return () => {
      palco.removeEventListener('touchstart', aoTocar);
      palco.removeEventListener('touchmove', aoMover);
      palco.removeEventListener('wheel', aoRolar);
    };
  }, [palco]);

  return (
    <Dialog open={galeria !== null} onOpenChange={(open) => !open && fechar()}>
      <DialogContent
        showCloseButton={false}
        className="lightbox"
        // Focus starts on the viewer itself: arrow keys work at once and no button looks selected
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          ultima.current?.origem?.focus({ preventScroll: true });
        }}
        onKeyDown={(e) => {
          const seta = SETAS[e.key];
          if (!seta) return;
          e.preventDefault();
          if (largura) palco?.scrollBy(seta[0] * 120, seta[1] * 120);
          else if (seta[0]) mover(seta[0]);
        }}
      >
        <div className="lightbox__topo">
          <DialogTitle className="lightbox__titulo">{g?.title}</DialogTitle>
          <DialogDescription className={total > 1 ? 'lightbox__conta' : 'sr-only'} aria-live="polite">
            <Algarismos>{g && total > 1 ? `${g.index + 1} de ${total}` : 'Imagem ampliada'}</Algarismos>
          </DialogDescription>
        </div>

        <div className="lightbox__controles">
          {total > 1 && (
            <>
              <button type="button" className="lightbox__botao" aria-label="Imagem anterior" onClick={() => mover(-1)}>
                <ChevronLeft size={22} aria-hidden="true" />
              </button>
              <button type="button" className="lightbox__botao" aria-label="Próxima imagem" onClick={() => mover(1)}>
                <ChevronRight size={22} aria-hidden="true" />
              </button>
            </>
          )}
          <button type="button" className="lightbox__botao lightbox__zoom" onClick={() => alternarZoom()}>
            {largura ? <ZoomOut size={20} aria-hidden="true" /> : <ZoomIn size={20} aria-hidden="true" />}
            {largura ? 'Ver inteira' : 'Aproximar'}
          </button>
          <button type="button" className="lightbox__botao" aria-label="Fechar imagem" onClick={fechar}>
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        {/* Enlarged: the mouse drags, one finger scrolls natively. Whole: a sideways drag changes the picture. */}
        <div
          ref={setPalco}
          className={`lightbox__palco${largura ? ' is-perto' : ''}`}
          onPointerDown={(e) => {
            if (!e.isPrimary) return;
            arrastou.current = false;
            if (e.button !== 0 || (largura && e.pointerType !== 'mouse')) return;
            const p = e.currentTarget;
            gesto.current = { id: e.pointerId, x: e.clientX, y: e.clientY, left: p.scrollLeft, top: p.scrollTop };
          }}
          onPointerMove={(e) => {
            const inicio = gesto.current;
            if (!inicio || inicio.id !== e.pointerId) return;
            const dx = e.clientX - inicio.x;
            const dy = e.clientY - inicio.y;
            const p = e.currentTarget;
            if (!arrastou.current) {
              if (Math.hypot(dx, dy) < 6) return;
              arrastou.current = true;
              p.setPointerCapture(e.pointerId);
              p.setAttribute('data-arrastando', '');
            }
            if (largura) p.scrollTo(inicio.left - dx, inicio.top - dy);
            else if (total > 1) imagem.current?.style.setProperty('translate', `${dx}px`);
          }}
          onPointerUp={(e) => {
            const inicio = gesto.current;
            if (!inicio || inicio.id !== e.pointerId) return;
            const dx = e.clientX - inicio.x;
            soltar(!largura && Math.abs(dx) > 60 ? -Math.sign(dx) : 0);
          }}
          onPointerCancel={() => soltar()}
          onLostPointerCapture={() => soltar()}
          onClick={(e) => {
            // The second half of a double click or double tap does not undo the first
            if (arrastou.current || e.timeStamp - ultimoClique.current < 350) return;
            ultimoClique.current = e.timeStamp;
            if (e.target === imagem.current) alternarZoom(e.clientX, e.clientY);
            else if (largura) setLargura(null);
            else fechar();
          }}
        >
          {g && (
            <img
              key={g.index}
              ref={imagem}
              src={g.images[g.index]}
              alt={total > 1 ? `${g.title}, imagem ${g.index + 1} de ${total}` : g.title}
              style={largura ? { width: largura } : undefined}
              draggable={false}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
