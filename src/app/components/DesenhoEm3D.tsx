import { useEffect, useRef, useState } from 'react';
import { semMovimento } from '../movimento';

const PAUSA = 500; // time to recognise the drawing before it changes
const PASSAGEM = 1200; // same duration as .vira--passando in site.css

// The studio's work in one gesture: a dimension line crosses the drawing and leaves the 3D of the same view behind it.
// Plays once, when half of the picture is on screen. With less movement, the 3D is simply there.
export function DesenhoEm3D({ desenho, tresD, alt, loading }: { desenho: string; tresD: string; alt: string; loading?: 'lazy' }) {
  const [fase, setFase] = useState<'desenho' | 'passando' | 'pronto'>(() => (semMovimento() ? 'pronto' : 'desenho'));
  const quadro = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = quadro.current;
    if (!el || semMovimento()) return;
    if (!('IntersectionObserver' in window)) return setFase('pronto');
    let relogio = 0;
    let saiu = false;
    const esperar = (ms: number) => new Promise<void>((pronto) => (relogio = window.setTimeout(pronto, ms)));
    const tocar = async () => {
      // A picture that fails to load does not hold the other one back
      await Promise.allSettled([...el.querySelectorAll('img')].map((img) => img.decode()));
      await esperar(PAUSA);
      if (saiu) return;
      setFase('passando');
      await esperar(PASSAGEM);
      if (!saiu) setFase('pronto');
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || (e.intersectionRatio < 0.5 && e.intersectionRect.height < innerHeight / 2)) return;
        io.disconnect();
        tocar();
      },
      { threshold: [0, 0.25, 0.5] },
    );
    io.observe(el);
    return () => {
      saiu = true;
      io.disconnect();
      window.clearTimeout(relogio);
    };
  }, []);

  return (
    <span ref={quadro} className={`vira vira--${fase}`}>
      {/* The 3D stays whole underneath: browsers never load a lazy picture that is entirely clipped */}
      <img src={tresD} alt={alt} loading={loading} />
      <span className="vira__desenho">
        <img src={desenho} alt="" loading={loading} />
      </span>
      <span className="vira__cota" aria-hidden="true" />
    </span>
  );
}
