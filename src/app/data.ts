import quarto01 from '../images/background/quarto01.jpg';
import marcenaria from '../images/01-Marcenaria/marcenaria.jpg';
import obra from '../images/02-Obra/detalhamento_de_obra.jpg';
import recepcaoDesenho from '../images/projetos/projeto1/capa/desenho.jpg';
import recepcao3d from '../images/projetos/projeto1/capa/3d.jpg';
import annaJulia from '../images/pessoas/AnnaJuliaImg.jpg';
import catarina from '../images/pessoas/CatarinaImg.jpg';
import { fichas, type Ficha } from './projetos';

type UrlGlob = Record<string, string>;

// Software icons: a file named after the software (e.g. autocad.png) in
// src/images/software-icons/ is picked up automatically.
const iconFiles = import.meta.glob('../images/software-icons/*.{png,svg,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' }) as UrlGlob;

export const iconeDoPrograma = (nome: string) =>
  Object.entries(iconFiles).find(
    ([path]) => (path.split('/').pop() ?? '').replace(/\.[^.]+$/, '').toLowerCase() === nome.toLowerCase(),
  )?.[1] ?? null;

export const contato = {
  telefone: '+55 (51) 99264-4428',
  telefoneLink: 'tel:+5551992644428',
  whatsapp: '5551992644428',
  email: 'projetos.estudiocaju@gmail.com',
  cidade: 'Porto Alegre, RS',
};

export const linkDoWhatsApp = (mensagem: string) =>
  `https://wa.me/${contato.whatsapp}?text=${encodeURIComponent(mensagem)}`;

export const nav = [
  { id: 'inicio', label: 'Início' },
  { id: 'projeto-caju', label: 'Serviços' },
  { id: 'projetos', label: 'Projetos' },
  { id: 'sobre', label: 'Sobre' },
  { id: 'contato', label: 'Contato' },
];

export const imagens = { quarto01 };

export const sobre = {
  abertura:
    'Olá, somos o Estúdio Caju, uma marca inspirada na fruta que une, em uma única forma, o fruto e a castanha. Assim como o caju, acreditamos que um bom projeto é resultado da integração entre diferentes etapas, formando um processo completo e coeso.',
  nome:
    'O nome também representa a união de duas colegas: Catarina e Anna Júlia, que compartilham o cuidado com aquilo que é essencial em cada projeto: o cuidado com os detalhes e a qualidade em cada entrega.',
  // The two fronts, shown side by side
  frentes: [
    'Nossa atuação se divide em duas frentes: o Projeto Caju, voltado para a parceria com profissionais da área de interiores, funcionando como um apoio técnico especializado no desenvolvimento de desenhos 2D e 3D, contribuindo para otimizar o tempo dos profissionais com precisão e qualidade.',
    'Já o Projeto Castanha traduz a nossa essência por meio de projetos autorais, desenvolvidos com sofisticação, sensibilidade e funcionalidade, sempre buscando atender às necessidades de cada cliente.',
  ],
  fecho:
    'Independentemente da modalidade, nossa essência permanece a mesma: acreditamos que a proximidade com o cliente e a integração entre todas as etapas projetuais resultam em soluções completas, bem executadas e cheias de significado, assim como o CAJU!',
};

export const socias = [
  {
    name: 'Anna Júlia',
    bio: 'Sou Anna Júlia Azambuja Rodrigues, o “AJU” do estúdio cAJU e estudante de Arquitetura e Urbanismo na Universidade do Vale do Rio dos Sinos (UNISINOS). Possuo experiência em arquitetura de interiores, com foco no desenvolvimento de detalhamentos técnicos e modelagem 3D. Acredito que um bom projeto está nos detalhes e busco transformar ideias em soluções técnicas bem executadas, aliando precisão, organização e sensibilidade em cada etapa do processo.',
    image: annaJulia,
  },
  {
    name: 'Catarina',
    bio: 'Me chamo Catarina, o CA do Caju. Sou arquiteta e urbanista formada pela Unisinos|POA. Tenho experiência em arquitetura hospitalar, arquitetura de interiores e arquitetura comercial. Minha parte favorita do projeto, além da criação, é a parte de detalhamento executivo, pensar nos detalhes que fazem o projeto único; amo ver os detalhes que desenhamos no 2D se tornando imagens realistas no 3D.',
    image: catarina,
  },
];

export const programas = ['AutoCAD', 'SketchUp', 'Layout', 'Revit', 'Archicad', 'Enscape', 'Lumion'];

// prancha: a technical sheet, shown whole inside a frame instead of filling it.
// desenho: the same view as image, drawn: the card shows it turning into the 3D
export const servicos = [
  {
    title: 'Modelagem 3D + Renderização',
    description:
      'Este serviço corresponde à modelagem 3D do seu projeto, com opção de contratar o serviço de render, uma imagem realista do seu projeto.',
    image: recepcao3d,
    desenho: recepcaoDesenho,
  },
  {
    title: 'Detalhamentos de Obra',
    description:
      'O detalhamento de obra é feito com os desenhos técnicos que você está acostumado a apresentar em seus projetos, como: planta de forro, planta de paginação, planta de luminotécnica.',
    image: obra,
    prancha: true,
  },
  {
    title: 'Detalhamento de Marcenaria',
    description:
      'Desenhos técnicos que mostram como os móveis serão instalados, com todas as medidas, materiais e acabamentos necessários para a execução.',
    image: marcenaria,
    prancha: true,
  },
];

const PROJETOS = '../images/projetos';
const imagensDosProjetos = import.meta.glob('../images/projetos/*/*.*', { eager: true, query: '?url', import: 'default' }) as UrlGlob;
const capasDosProjetos = import.meta.glob('../images/projetos/*/capa/{desenho,3d}.*', { eager: true, query: '?url', import: 'default' }) as UrlGlob;

// Every image dropped into a project's folder joins its gallery, in file-name order.
const galeria = (pasta: string) =>
  Object.entries(imagensDosProjetos)
    .filter(([caminho]) => caminho.startsWith(`${PROJETOS}/${pasta}/`))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, url]) => url);

const capa = (pasta: string, nome: string) =>
  Object.entries(capasDosProjetos).find(([caminho]) => caminho.startsWith(`${PROJETOS}/${pasta}/capa/${nome}.`))?.[1];

// desenho and tresD show the same view of the project, side by side at the top of its page
export type Projeto = Ficha & { images: string[]; desenho?: string; tresD?: string };

export const projetos: Projeto[] = fichas.map((ficha) => ({
  ...ficha,
  images: galeria(ficha.pasta),
  desenho: capa(ficha.pasta, 'desenho'),
  tresD: capa(ficha.pasta, '3d'),
}));

export const enderecoDoProjeto = (projeto: Ficha) => `/projetos/${projeto.slug}/`;

// The project whose page is open, or undefined on the home page. Pages change through normal links, so it never changes while one is open.
const slugAberto = location.pathname.match(/^\/projetos\/([^/]+)/)?.[1];
export const projetoAberto = projetos.find((p) => p.slug === slugAberto);

// The sections live on the home page. Contato closes every page, so its link stays on the one that is open.
export const linkDaSecao = (id: string) => (projetoAberto && id !== 'contato' ? `/#${id}` : `#${id}`);
