import type { SenadoMateria, SenadoParlamentar, SenadoPartido } from '../types';

const BASE_URL = 'https://legis.senado.leg.br/dadosabertos';

async function fetchSenado<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`Erro na API do Senado: ${response.status}`);
  }
  return response.json();
}

interface SenadoParlamentarRaw {
  IdentificacaoParlamentar: {
    CodigoParlamentar: string;
    NomeParlamentar: string;
    NomeCompletoParlamentar: string;
    SexoParlamentar: string;
    UrlFotoParlamentar: string;
    UrlPaginaParlamentar: string;
    EmailParlamentar: string;
    SiglaPartidoParlamentar: string;
    UfParlamentar: string;
    Bloco?: { NomeBloco: string };
  };
}

interface SenadoMateriaRaw {
  Codigo: string;
  DescricaoIdentificacao: string;
  Sigla: string;
  Numero: string;
  Ano: string;
  Ementa: string;
  Autor: string;
  Data: string;
}

interface SenadoPartidoRaw {
  CodigoPartido: string;
  SiglaPartido: string;
  NomePartido: string;
}

function normalizeParlamentares(raw: SenadoParlamentarRaw[]): SenadoParlamentar[] {
  return raw.map((p) => ({
    codigo: p.IdentificacaoParlamentar.CodigoParlamentar,
    nome: p.IdentificacaoParlamentar.NomeParlamentar,
    nomeCompleto: p.IdentificacaoParlamentar.NomeCompletoParlamentar,
    sexo: p.IdentificacaoParlamentar.SexoParlamentar,
    urlFoto: p.IdentificacaoParlamentar.UrlFotoParlamentar,
    urlPagina: p.IdentificacaoParlamentar.UrlPaginaParlamentar,
    email: p.IdentificacaoParlamentar.EmailParlamentar,
    siglaPartido: p.IdentificacaoParlamentar.SiglaPartidoParlamentar,
    uf: p.IdentificacaoParlamentar.UfParlamentar,
    bloco: p.IdentificacaoParlamentar.Bloco?.NomeBloco,
  }));
}

function normalizeMaterias(raw: SenadoMateriaRaw[]): SenadoMateria[] {
  return raw.map((m) => ({
    codigo: m.Codigo,
    identificacao: m.DescricaoIdentificacao,
    sigla: m.Sigla,
    numero: m.Numero,
    ano: m.Ano,
    ementa: m.Ementa,
    autor: m.Autor,
    data: m.Data,
  }));
}

export async function getSenadores(): Promise<SenadoParlamentar[]> {
  const data = await fetchSenado<{
    ListaParlamentarEmExercicio: { Parlamentares: { Parlamentar: SenadoParlamentarRaw[] } };
  }>('/senador/lista/atual.json');

  const parlamentares = data.ListaParlamentarEmExercicio.Parlamentares.Parlamentar;
  return normalizeParlamentares(Array.isArray(parlamentares) ? parlamentares : [parlamentares]);
}

export async function getMaterias(ano = new Date().getFullYear()): Promise<SenadoMateria[]> {
  const data = await fetchSenado<{
    PesquisaBasicaMateria: { Materias: { Materia: SenadoMateriaRaw[] } };
  }>(`/materia/pesquisa/lista.json?ano=${ano}&sigla=PL`);

  const materias = data.PesquisaBasicaMateria?.Materias?.Materia;
  if (!materias) return [];
  return normalizeMaterias(Array.isArray(materias) ? materias.slice(0, 20) : [materias]);
}

export async function getPartidosSenado(): Promise<SenadoPartido[]> {
  const data = await fetchSenado<{
    ListaPartidos: { Partidos: { Partido: SenadoPartidoRaw[] } };
  }>('/senador/partidos.json');

  const partidos = data.ListaPartidos?.Partidos?.Partido;
  if (!partidos) return [];

  const list = Array.isArray(partidos) ? partidos : [partidos];
  return list.map((p) => ({
    codigo: p.CodigoPartido,
    sigla: p.SiglaPartido,
    nome: p.NomePartido,
  }));
}

export function countSenadoresByPartido(senadores: SenadoParlamentar[]): Record<string, number> {
  return senadores.reduce<Record<string, number>>((acc, sen) => {
    const partido = sen.siglaPartido || 'Sem partido';
    acc[partido] = (acc[partido] || 0) + 1;
    return acc;
  }, {});
}

export function countSenadoresByUf(senadores: SenadoParlamentar[]): Record<string, number> {
  return senadores.reduce<Record<string, number>>((acc, sen) => {
    acc[sen.uf] = (acc[sen.uf] || 0) + 1;
    return acc;
  }, {});
}
