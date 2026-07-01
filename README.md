# Observatório de Gestão Pública

Dashboard React para visualização e análise de dados abertos do **Portal da Transparência (CGU)** e do **Senado Federal**, cruzando a dimensão financeira da gestão pública com a dimensão legislativa.

## Fontes de dados

- [API do Portal da Transparência](https://api.portaldatransparencia.gov.br/swagger-ui/index.html)
- [API de Dados Abertos — Senado Federal](https://legis.senado.leg.br/dadosabertos/api-docs/swagger-ui/index.html)

## Análises implementadas

| Rota | Análise | Responsável |
|------|---------|-------------|
| `/transferencias/estados` | Recursos recebidos por estado | Allan |
| `/transferencias/municipios` | Recursos recebidos por município | Allan |
| `/viagens` | Diárias e passagens por órgão | Marcos |
| `/emendas` | Emendas parlamentares por partido | Marcos |
| `/pessoal` | Evolução de despesas por poder | Marcos |
| `/proposicoes` | Proposições por senador/partido | Ruan |
| `/temas-regionais` | UF vs temas legislativos | Ruan |
| `/votacoes` | Votações nominais por ano | Ruan |

## Configuração

1. Cadastre seu e-mail em [portaldatransparencia.gov.br/api-de-dados](https://portaldatransparencia.gov.br/api-de-dados) para obter a chave de API.

2. Copie o arquivo de exemplo e preencha a chave:

```bash
cp .env.example .env.local
```

3. Instale e execute:

```bash
npm install
npm run dev
```

Acesse `http://localhost:5173`. O proxy do Vite injeta a chave da API no servidor de desenvolvimento (header `chave-api-dados`).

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
├── pages/        # Páginas de análise
├── services/     # transparenciaApi, senadoApi
├── utils/        # Pré-processamento de dados
└── types/        # Tipos TypeScript
```

## Nota ética

Os dados são públicos e devem ser interpretados com contextualização. Indicadores quantitativos não implicam, por si só, irregularidades ou julgamentos sobre órgãos ou parlamentares.
