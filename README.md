# Gestão de TCCs — Front-end

Interface web para gerenciar Trabalhos de Conclusão de Curso: cadastro e acompanhamento de TCCs com upload do PDF, alteração de status, cadastros auxiliares (unidades acadêmicas, departamentos, cursos, alunos e professores) e um dashboard de estatísticas.

Este repositório contém apenas o front-end. Ele consome a API REST em Django REST Framework disponível em [ufla-prog-web/projeto-gestao-tccs](https://github.com/ufla-prog-web/projeto-gestao-tccs).

![Dashboard](docs/screenshots/01-dashboard.png)

## Funcionalidades

- **Dashboard** com indicadores e gráficos do endpoint de estatísticas. Clicar em um gráfico abre a listagem de TCCs já filtrada.
- **Listagem de TCCs**:
  - busca por título ou resumo e filtros por status, tipo, idioma, semestre, curso, orientador, coorientador, departamento e unidade;
  - os filtros ficam salvos na URL;
  - exportação dos resultados filtrados em CSV.
- **Ações nos TCCs**:
  - ações em massa: alterar o status ou excluir vários TCCs de uma vez;
  - alteração de status direto na tabela ou no detalhe, com confirmação e atualização imediata, desfeita se o servidor recusar.
- **Cadastro e edição de TCC** com validação e upload do PDF (somente PDF, até 10 MB) com barra de progresso.
- **Detalhe do TCC** com:
  - banca, orientação, aluno e curso;
  - visualização do PDF em modal e download;
  - histórico local das alterações de status.
- **Cadastros auxiliares** (unidades, departamentos, cursos, alunos e professores):
  - listagem, busca, filtros e criação, edição e exclusão em modal;
  - a confirmação de exclusão informa o que será removido em cascata.
- **Perfil do professor** com TCCs orientados, coorientados e participações em bancas.
- Tema claro e escuro, layout responsivo e navegação por teclado.

## Tecnologias

| Área | Tecnologias |
|---|---|
| Base | React 19, TypeScript 6, Vite 8 |
| Interface | Mantine 9 (componentes, modais e notificações), Tabler Icons, Recharts 3 |
| Dados | TanStack Query 5, Axios |
| Rotas | React Router 7 |
| Formulários | React Hook Form 7 + Zod 4 |
| Qualidade | Vitest 5, Testing Library, ESLint 9, Prettier |

## Como executar

### Pré-requisitos

- Node.js 20.19+ ou 22.12+ e npm (exigência do Vite 8)
- Python 3.12 ou superior para o backend (exigência do Django 6)

### 1. Backend (API)

```bash
git clone https://github.com/ufla-prog-web/projeto-gestao-tccs.git
cd projeto-gestao-tccs
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py makemigrations core
python manage.py migrate
python load.py                    # popula o banco com dados de exemplo
python manage.py runserver        # API em http://127.0.0.1:8000/api/
```

### 2. Front-end

```bash
git clone https://github.com/diovaniMangiajr/front-end-TCC-prog-web.git
cd front-end-TCC-prog-web
npm install
cp .env.example .env              # ajuste VITE_API_URL se a API não estiver no endereço padrão
npm run dev                       # http://localhost:5173
```

A variável `VITE_API_URL` define o endereço da API (padrão: `http://127.0.0.1:8000/api`).

### Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checagem de tipos (`tsc -b`) e build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm test` | Executa os testes uma vez |
| `npm run test:watch` | Testes em modo observação |
| `npm run lint` | ESLint |
| `npm run format` | Formata o código com Prettier |

Para rodar um único arquivo de teste: `npx vitest run src/schemas/tccSchema.test.ts`.

## Estrutura do projeto

```
src/
├── api/          # Funções de acesso à API (uma por recurso) e chaves de cache (queryKeys)
├── components/   # Componentes compartilhados (DataTable, StatusMenu, PdfViewerModal...)
├── hooks/        # useLookups, mutações, filtros na URL, histórico de status...
├── pages/        # Uma pasta por página, com seus componentes internos
├── schemas/      # Schemas Zod dos formulários e montagem dos payloads
├── theme/        # Tema do Mantine e variáveis de cor (claro e escuro)
├── types/        # Tipos das entidades e opções (status, tipo, idioma, semestre)
└── utils/        # Funções puras: filtros, joins, CSV, erros do DRF, impacto de exclusão
```

## Decisões de arquitetura

- **Camada de API isolada.** Cada recurso tem um módulo em `src/api/` com funções `listar`, `obter`, `criar`, `atualizar` e `excluir`. As chaves de cache do TanStack Query ficam centralizadas em `queryKeys`. Tudo que envolve TCCs usa o prefixo `['tccs']`, então uma única invalidação atualiza listagem, detalhe e estatísticas.
- **Joins no cliente.** A API devolve apenas os IDs das chaves estrangeiras. O hook `useLookups` carrega as cinco entidades auxiliares uma vez e as indexa em `Map` por ID. Nomes de aluno, curso, orientador, departamento e unidade são resolvidos sem requisições extras.
- **Busca no servidor quando possível.** A API só oferece `?search=` para alunos, professores e TCCs. As demais buscas e todos os filtros são feitos no cliente.
- **Estado de filtros na URL.** Busca e filtros das listagens ficam na query string, o que permite compartilhar um link já filtrado e alimenta o drill-down do dashboard.
- **Validação de regras de negócio no front-end.** O backend não valida a banca. O schema Zod garante membros distintos entre si, coorientador diferente do orientador, limite de 255 caracteres das palavras-chave e PDF de até 10 MB. Os erros de validação do DRF (ex.: sigla ou matrícula duplicada) são exibidos no próprio campo.
- **Exclusão em cascata visível.** Todas as chaves estrangeiras do backend usam `CASCADE`. Antes de excluir, a interface calcula e mostra quantos departamentos, professores, alunos e TCCs também serão removidos.
- **Atualização otimista do status.** O novo status aparece imediatamente na listagem e no detalhe. Se o servidor recusar, o estado anterior é restaurado.
- **Ações em massa sem endpoint dedicado.** As requisições são feitas em paralelo com `Promise.allSettled`, informando sucessos e falhas parciais.
- **PDF via Blob.** O backend responde com `X-Frame-Options: DENY`, o que impede abrir o arquivo diretamente em um `iframe`. O PDF é baixado como Blob (o CORS está liberado) e exibido a partir de uma URL local. O mesmo Blob é usado no download.
- **Histórico de status no navegador.** As alterações ficam no `localStorage`, sem depender de mudanças no backend.

## Testes

São 75 testes automatizados com Vitest e Testing Library, cobrindo:

- schemas Zod e montagem do `FormData` do TCC;
- filtros da listagem e joins entre entidades;
- cálculo do impacto de exclusão em cascata;
- atualização otimista do status, com rollback em caso de erro;
- histórico local de status;
- formulários (validação, seleção e erros do DRF);
- página de perfil do professor.

```bash
npm test
```

## Telas

| | |
|---|---|
| **Listagem de TCCs** ![Listagem de TCCs](docs/screenshots/02-tccs-listagem.png) | **Alteração de status na tabela** ![Alteração de status](docs/screenshots/03-tccs-alterar-status.png) |
| **Detalhe do TCC** ![Detalhe do TCC](docs/screenshots/04-tcc-detalhe.png) | **Visualização do PDF** ![Visualização do PDF](docs/screenshots/05-tcc-visualizar-pdf.png) |
| **Formulário de TCC** ![Formulário de TCC](docs/screenshots/06-tcc-formulario.png) | **Professores** ![Professores](docs/screenshots/07-professores.png) |
| **Perfil do professor** ![Perfil do professor](docs/screenshots/08-professor-perfil.png) | **Aviso de exclusão em cascata** ![Exclusão em cascata](docs/screenshots/09-exclusao-cascata.png) |
| **Tema escuro** ![Tema escuro](docs/screenshots/10-dashboard-tema-escuro.png) | |

## Equipe

- Diovani Mangia Junior
- Ezequiel Dominguez Santos

## Licença

Distribuído sob a licença MIT. Veja [LICENSE](LICENSE).
