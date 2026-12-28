// The quote form: every text it shows, in one place so the owners can review them, and the message the answers add up to.

export const saudacao = 'Olá, Estúdio Caju! Gostaria de um orçamento.';

const meuEspaco = 'É para o meu espaço';

export const textos = {
  titulo: 'Solicitar orçamento',
  opcional: '(opcional)',
  quem: { pergunta: 'Para quem é o projeto?', opcoes: ['Sou arquiteto(a) ou designer', meuEspaco], erro: 'Escolha uma opção.' },
  // Professionals choose from the services listed on the site; everyone else, from these
  servicos: {
    pergunta: 'Do que você precisa?',
    paraMeuEspaco: ['Projeto de interiores', 'Marcenaria sob medida', '3D do ambiente'],
    erro: 'Escolha pelo menos um serviço.',
  },
  metragem: { pergunta: 'Qual a metragem?', dica: 'Pode ser aproximada.', erro: 'Digite a metragem em números, por exemplo 43.' },
  prazo: { pergunta: 'Para quando?', opcoes: ['Este mês', 'De 1 a 3 meses', 'Sem pressa'], erro: 'Escolha um prazo.' },
  jaTem: { pergunta: 'O que você já tem?', opcoes: ['Planta', 'Medidas', '3D'] },
  referencia: { pergunta: 'Projeto de referência' },
  enviar: 'Abrir no WhatsApp',
  aviso: 'A mensagem abre pronta no WhatsApp. Você confere e envia.',
  aberto: 'O WhatsApp abriu com a mensagem pronta. Falta só você enviar.',
  abrirDeNovo: 'Não abriu? Tente por aqui.',
};

export type Respostas = {
  quem: string;
  servicos: string[];
  metragem: string;
  prazo: string;
  jaTem: string[];
  referencia: string[];
};

export const eParaMeuEspaco = (r: Respostas) => r.quem === meuEspaco;

// Reads "43", "43,5", "43.5", "1.200" and "43 m²". Returns null for anything that is not an area.
export function lerMetragem(texto: string) {
  const limpo = texto.toLowerCase().replace(/\s/g, '').replace(/(m²|m2|m|metros(quadrados)?)$/, '');
  const semMilhar = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(limpo) ? limpo.replace(/\./g, '') : limpo;
  if (!/^\d+([.,]\d+)?$/.test(semMilhar)) return null;
  return Number(semMilhar.replace(',', '.')) || null;
}

export type Erros = Partial<Record<keyof Respostas, string>>;

// What is still missing, in the order the questions appear.
export function conferir(r: Respostas) {
  const erros: Erros = {};
  if (!r.quem) erros.quem = textos.quem.erro;
  if (!r.servicos.length) erros.servicos = textos.servicos.erro;
  if (!lerMetragem(r.metragem)) erros.metragem = textos.metragem.erro;
  if (!r.prazo) erros.prazo = textos.prazo.erro;
  return erros;
}

export function montarMensagem(r: Respostas) {
  const linhas = [
    saudacao,
    '',
    `${r.quem}.`,
    `Preciso de: ${r.servicos.join(', ')}`,
    `Metragem: ${lerMetragem(r.metragem)?.toLocaleString('pt-BR')} m²`,
    `Prazo: ${r.prazo}`,
  ];
  if (r.jaTem.length) linhas.push(`Já tenho: ${r.jaTem.join(', ')}`);
  if (r.referencia.length) linhas.push(`${textos.referencia.pergunta}: ${r.referencia.join(', ')}`);
  return linhas.join('\n');
}
