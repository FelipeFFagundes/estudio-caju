// One entry per project. To publish a new one:
//   1. Put its images in src/images/projetos/<pasta>/. They show in file-name order.
//   2. Optional: add <pasta>/capa/ with desenho.jpg and 3d.jpg (4:3, the same view in both), which open its page
//      side by side, and previa.jpg (1200 x 630, under 600 KB), the picture WhatsApp shows with the link.
//   3. Add its entry here. The build creates the page /projetos/<slug>/.
// Plain data only: the build reads this file too (paginas-de-projeto.ts).

export type Ficha = {
  slug: string;
  pasta: string;
  title: string;
  category: string;
  description: string;
  location: string;
  area: string;
  year: string;
  client: string;
  tools: string[];
};

export const fichas: Ficha[] = [
  {
    slug: 'petplantar',
    pasta: 'projeto1',
    title: 'Petshop PetPlantar',
    category: 'Projeto Executivo Completo',
    description:
      'O projeto da PetPlantar pela designer de interiores Paula Bernau foi um projeto em que o Estúdio Caju teve uma participação significativa ao longo das etapas. Iniciamos o projeto no levantamento e passamos esse levantamento para o 3D; para a modelagem inicial foi usado o SketchUp. Na etapa seguinte, a nossa cliente lançou algumas propostas para o projeto e nós as modelamos no 3D. Aprovada a proposta, migramos para o Revit e graficamos o projeto executivo e o detalhamento de marcenaria. Para a Pet entregamos a renderização do projeto em Lumion, um PDF com o projeto executivo e um PDF com o detalhamento de marcenaria.',
    location: 'Porto Alegre, RS',
    area: '80 m²',
    year: '2026',
    client: 'Paula Bernau',
    tools: ['Revit', 'SketchUp', 'Lumion'],
  },
  {
    slug: 'pippa',
    pasta: 'projeto2',
    title: 'Apartamento Pippa',
    category: 'Detalhamento de Marcenaria',
    description:
      'No projeto do Ap. Pippa pelo escritório Campo, o Estúdio Caju entrou na etapa de detalhamento de marcenaria, dessa vez em AutoCAD. Realizamos o detalhamento de marcenaria por ambiente com plantas baixas, cortes e detalhes específicos para que fique claro o entendimento para o marceneiro. Foi entregue ao cliente um caderno de marcenaria em PDF.',
    location: 'Porto Alegre, RS',
    area: '165 m²',
    year: '2026',
    client: 'Campo Arquitetura e Engenharia',
    tools: ['AutoCAD'],
  },
  {
    slug: 'vila-bela',
    pasta: 'projeto3',
    title: 'Apartamento Vila Bela',
    category: 'Detalhamento de Marcenaria',
    description:
      'No projeto do Ap. Vila Bela pela arq. Tuane Valim, o Estúdio Caju também entrou no detalhamento de marcenaria. Como o projeto era um apartamento pequeno, realizamos o detalhamento de forma geral, no Layout do SketchUp, com a mesma metodologia de planta baixa, cortes e detalhes específicos. Foi entregue ao cliente um caderno de marcenaria em PDF.',
    location: 'Porto Alegre, RS',
    area: '43 m²',
    year: '2025',
    client: 'Tuane Valim',
    tools: ['SketchUp', 'Layout'],
  },
];
