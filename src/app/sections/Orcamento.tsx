import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowUpRight, CircleAlert, CircleCheck } from 'lucide-react';
import { linkDoWhatsApp, servicos } from '../data';
import { conferir, eParaMeuEspaco, montarMensagem, textos, type Erros, type Respostas } from '../orcamento';

function Erro({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="pergunta__erro">
      <CircleAlert size={18} aria-hidden="true" /> {children}
    </p>
  );
}

// One question answered by choosing: a single option (radio) or several (checkbox).
function Escolha({ campo, pergunta, opcoes, marcadas, varias, opcional, erro, aoMudar }: {
  campo: keyof Respostas;
  pergunta: string;
  opcoes: string[];
  marcadas: string[];
  varias?: boolean;
  opcional?: boolean;
  erro?: string;
  aoMudar: (marcadas: string[]) => void;
}) {
  const id = useId();
  return (
    <fieldset className="pergunta" role={varias ? undefined : 'radiogroup'} aria-describedby={erro ? id : undefined}>
      <legend className="pergunta__texto">
        {pergunta}
        {opcional && <span className="pergunta__opcional"> {textos.opcional}</span>}
      </legend>
      <div className="opcoes">
        {opcoes.map((opcao) => {
          const marcada = marcadas.includes(opcao);
          return (
            <label key={opcao} className="opcao">
              <input
                type={varias ? 'checkbox' : 'radio'}
                name={campo}
                value={opcao}
                checked={marcada}
                onChange={() => aoMudar(!varias ? [opcao] : marcada ? marcadas.filter((m) => m !== opcao) : [...marcadas, opcao])}
              />
              <span>{opcao}</span>
            </label>
          );
        })}
      </div>
      <Erro id={id}>{erro}</Erro>
    </fieldset>
  );
}

// Guided quote: the answers become a WhatsApp message, which the visitor checks and sends. Nothing is stored here.
export function Orcamento({ referencia }: { referencia?: string }) {
  const [respostas, setRespostas] = useState<Respostas>({
    quem: '',
    servicos: [],
    metragem: '',
    prazo: '',
    jaTem: [],
    referencia: referencia ? [referencia] : [],
  });
  const [erros, setErros] = useState<Erros>({});
  // The WhatsApp link that was just opened, kept on screen in case the browser blocked it
  const [aberto, setAberto] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const id = useId();

  const listaDeServicos = eParaMeuEspaco(respostas) ? textos.servicos.paraMeuEspaco : servicos.map((s) => s.title);

  const responder = (campo: keyof Respostas, valor: string | string[]) => {
    setRespostas((r) => ({ ...r, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
    setAberto('');
  };

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    // Only the services of the list on screen count: the first answer swaps that list
    const finais = { ...respostas, servicos: listaDeServicos.filter((s) => respostas.servicos.includes(s)) };
    const faltas = conferir(finais);
    // Drawn before the focus moves, so screen readers find the message already there
    flushSync(() => setErros(faltas));
    const primeira = Object.keys(faltas)[0];
    if (primeira) {
      const campo = form.current?.querySelector<HTMLInputElement>(`[name="${primeira}"]`);
      campo?.closest('.pergunta')?.scrollIntoView({ block: 'center' });
      campo?.focus({ preventScroll: true });
      return;
    }
    const link = linkDoWhatsApp(montarMensagem(finais));
    window.open(link, '_blank', 'noopener');
    setAberto(link);
  };

  return (
    <form ref={form} className="orcamento" noValidate onSubmit={enviar} aria-labelledby={`${id}-titulo`}>
      <h3 id={`${id}-titulo`}>{textos.titulo}</h3>

      <Escolha
        campo="quem"
        pergunta={textos.quem.pergunta}
        opcoes={textos.quem.opcoes}
        marcadas={[respostas.quem]}
        erro={erros.quem}
        aoMudar={([quem]) => responder('quem', quem)}
      />

      <Escolha
        campo="servicos"
        varias
        pergunta={textos.servicos.pergunta}
        opcoes={listaDeServicos}
        marcadas={respostas.servicos}
        erro={erros.servicos}
        aoMudar={(marcadas) => responder('servicos', marcadas)}
      />

      <div className="pergunta">
        <label className="pergunta__texto" htmlFor={`${id}-metragem`}>
          {textos.metragem.pergunta}
        </label>
        <div className="medida">
          <input
            id={`${id}-metragem`}
            name="metragem"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            maxLength={24}
            value={respostas.metragem}
            aria-invalid={erros.metragem ? true : undefined}
            aria-describedby={erros.metragem ? `${id}-erro` : `${id}-dica`}
            onChange={(e) => responder('metragem', e.target.value)}
          />
          <span>m²</span>
          <span id={`${id}-dica`} className="medida__dica">
            {textos.metragem.dica}
          </span>
        </div>
        <Erro id={`${id}-erro`}>{erros.metragem}</Erro>
      </div>

      <Escolha
        campo="prazo"
        pergunta={textos.prazo.pergunta}
        opcoes={textos.prazo.opcoes}
        marcadas={[respostas.prazo]}
        erro={erros.prazo}
        aoMudar={([prazo]) => responder('prazo', prazo)}
      />

      <Escolha
        campo="jaTem"
        varias
        opcional
        pergunta={textos.jaTem.pergunta}
        opcoes={textos.jaTem.opcoes}
        marcadas={respostas.jaTem}
        aoMudar={(marcadas) => responder('jaTem', marcadas)}
      />

      {referencia && (
        <Escolha
          campo="referencia"
          varias
          opcional
          pergunta={textos.referencia.pergunta}
          opcoes={[referencia]}
          marcadas={respostas.referencia}
          aoMudar={(marcadas) => responder('referencia', marcadas)}
        />
      )}

      <div className="orcamento__envio">
        <button type="submit" className="button">
          {textos.enviar} <ArrowUpRight size={20} aria-hidden="true" />
        </button>
        <p role="status" className={aberto ? 'is-aberto' : undefined}>
          {aberto ? (
            <>
              <CircleCheck size={20} aria-hidden="true" />
              <span>
                {textos.aberto}{' '}
                <a href={aberto} target="_blank" rel="noopener noreferrer">
                  {textos.abrirDeNovo}
                </a>
              </span>
            </>
          ) : (
            textos.aviso
          )}
        </p>
      </div>
    </form>
  );
}
