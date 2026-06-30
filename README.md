# Dashboard Legislativo

Dashboard React para visualização de dados legislativos do Congresso Nacional brasileiro, integrando as APIs de Dados Abertos da **Câmara dos Deputados** e do **Senado Federal**.

## Fontes de dados

- [API Dados Abertos — Câmara dos Deputados](https://dadosabertos.camara.leg.br/swagger/api.html)
- [API Dados Abertos — Senado Federal](https://legis.senado.leg.br/dadosabertos/api-docs/swagger-ui/index.html)

## Funcionalidades

- **Visão Geral**: estatísticas, gráficos de distribuição por partido e listas recentes
- **Deputados**: listagem completa com busca e filtros por partido/UF
- **Senadores**: senadores em exercício com filtros
- **Proposições**: proposições recentes da Câmara
- **Matérias**: projetos de lei do Senado por ano
- **Votações**: últimas votações da Câmara

## Como executar

```bash
npm install
npm run dev
```

Acesse `http://localhost:5173` no navegador.

## Tecnologias

- React 19 + TypeScript
- Vite
- React Router
- Recharts

## Estrutura

```
src/
├── components/   # Sidebar, gráficos, cards
├── hooks/        # useApi
├── pages/        # Páginas do dashboard
├── services/     # Clientes das APIs
└── types/        # Tipos TypeScript
```
