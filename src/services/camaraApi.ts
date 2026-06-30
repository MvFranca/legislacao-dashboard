import type {
  CamaraDeputado,
  CamaraPartido,
  CamaraProposicao,
  CamaraResponse,
  CamaraVotacao,
} from '../types';

const BASE_URL = 'https://dadosabertos.camara.leg.br/api/v2';

async function fetchCamara<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`Erro na API da Câmara: ${response.status}`);
  }
  return response.json();
}

export async function getDeputados(itens = 513): Promise<CamaraDeputado[]> {
  const data = await fetchCamara<CamaraResponse<CamaraDeputado>>(
    `/deputados?itens=${itens}&ordem=ASC&ordenarPor=nome`
  );
  return data.dados;
}

export async function getPartidos(): Promise<CamaraPartido[]> {
  const data = await fetchCamara<CamaraResponse<CamaraPartido>>('/partidos?itens=100');
  return data.dados;
}

export async function getProposicoes(itens = 20): Promise<CamaraProposicao[]> {
  const data = await fetchCamara<CamaraResponse<CamaraProposicao>>(
    `/proposicoes?itens=${itens}&ordem=DESC&ordenarPor=id`
  );
  return data.dados;
}

export async function getVotacoes(itens = 10): Promise<CamaraVotacao[]> {
  const data = await fetchCamara<CamaraResponse<CamaraVotacao>>(
    `/votacoes?itens=${itens}&ordem=DESC&ordenarPor=dataHoraRegistro`
  );
  return data.dados;
}

export function countDeputadosByPartido(deputados: CamaraDeputado[]): Record<string, number> {
  return deputados.reduce<Record<string, number>>((acc, dep) => {
    const partido = dep.siglaPartido || 'Sem partido';
    acc[partido] = (acc[partido] || 0) + 1;
    return acc;
  }, {});
}

export function countDeputadosByUf(deputados: CamaraDeputado[]): Record<string, number> {
  return deputados.reduce<Record<string, number>>((acc, dep) => {
    acc[dep.siglaUf] = (acc[dep.siglaUf] || 0) + 1;
    return acc;
  }, {});
}
