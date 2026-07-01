import type {
  ProposicaoPorSenador,
  SenadoAutoria,
  SenadoMateriaDetalhe,
  SenadoParlamentar,
  SenadoVotacaoNominal,
  TemaPorUf,
  VotacaoAnualResumo,
} from '../types'
import { deduplicateBy, mapWithConcurrency, normalizePartido } from '../utils/dataProcessing'

const BASE_URL = 'https://legis.senado.leg.br/dadosabertos'

async function fetchSenado<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    throw new Error(`Erro na API do Senado: ${response.status}`)
  }
  return response.json()
}

interface SenadoParlamentarRaw {
  IdentificacaoParlamentar: {
    CodigoParlamentar: string
    NomeParlamentar: string
    NomeCompletoParlamentar: string
    SexoParlamentar: string
    UrlFotoParlamentar: string
    UrlPaginaParlamentar: string
    EmailParlamentar: string
    SiglaPartidoParlamentar: string
    UfParlamentar: string
    Bloco?: { NomeBloco: string }
  }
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
  }))
}

export async function getSenadores(): Promise<SenadoParlamentar[]> {
  const data = await fetchSenado<{
    ListaParlamentarEmExercicio: { Parlamentares: { Parlamentar: SenadoParlamentarRaw[] } }
  }>('/senador/lista/atual.json')

  const parlamentares = data.ListaParlamentarEmExercicio.Parlamentares.Parlamentar
  return normalizeParlamentares(Array.isArray(parlamentares) ? parlamentares : [parlamentares])
}

export async function getAutoriasSenador(codigo: string): Promise<SenadoAutoria[]> {
  const data = await fetchSenado<{
    MateriasAutoriaParlamentar?: {
      Parlamentar?: {
        Autorias?: { Autoria?: AutoriaRaw[] | AutoriaRaw }
      }
    }
  }>(`/senador/${codigo}/autorias.json`)

  const autorias = data.MateriasAutoriaParlamentar?.Parlamentar?.Autorias?.Autoria
  if (!autorias) return []

  const list = Array.isArray(autorias) ? autorias : [autorias]
  return list.map((a) => ({
    codigoMateria: a.Materia.Codigo,
    identificacao: a.Materia.DescricaoIdentificacao,
    sigla: a.Materia.Sigla,
    numero: a.Materia.Numero,
    ano: a.Materia.Ano,
    ementa: a.Materia.Ementa,
    data: a.Materia.Data,
    autorPrincipal: a.IndicadorAutorPrincipal === 'Sim',
  }))
}

interface AutoriaRaw {
  Materia: {
    Codigo: string
    DescricaoIdentificacao: string
    Sigla: string
    Numero: string
    Ano: string
    Ementa: string
    Data: string
  }
  IndicadorAutorPrincipal: string
}

export async function getProposicoesPorSenador(): Promise<ProposicaoPorSenador[]> {
  const senadores = await getSenadores()
  const counts = await mapWithConcurrency(
    senadores,
    async (sen) => {
      const autorias = await getAutoriasSenador(sen.codigo)
      return {
        codigo: sen.codigo,
        nome: sen.nome,
        partido: normalizePartido(sen.siglaPartido),
        uf: sen.uf,
        totalProposicoes: autorias.length,
      }
    },
    4
  )
  return counts.sort((a, b) => b.totalProposicoes - a.totalProposicoes)
}

export async function getProposicoesPorPartido(): Promise<Record<string, number>> {
  const porSenador = await getProposicoesPorSenador()
  return porSenador.reduce<Record<string, number>>((acc, s) => {
    acc[s.partido] = (acc[s.partido] || 0) + s.totalProposicoes
    return acc
  }, {})
}

export async function getMateriaDetalhe(codigo: string): Promise<SenadoMateriaDetalhe | null> {
  try {
    const data = await fetchSenado<{
      DetalheMateria?: {
        Materia?: {
          IdentificacaoMateria?: {
            CodigoMateria: string
            DescricaoIdentificacaoMateria: string
          }
          DadosBasicosMateria?: {
            EmentaMateria: string
            IndexacaoMateria: string
          }
          Assuntos?: {
            Assunto?: AssuntoRaw[] | AssuntoRaw
          }
        }
      }
    }>(`/materia/${codigo}.json`)

    const materia = data.DetalheMateria?.Materia
    if (!materia) return null

    const assuntosRaw = materia.Assuntos?.Assunto
    const assuntosList = assuntosRaw
      ? (Array.isArray(assuntosRaw) ? assuntosRaw : [assuntosRaw])
      : []

    const indexacao = materia.DadosBasicosMateria?.IndexacaoMateria || ''
    const temasFromIndexacao = indexacao
      ? indexacao.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 3)
      : []

    const temasFromAssuntos = assuntosList.map((a) => a.DescricaoAssunto || a.Descricao || '').filter(Boolean)

    return {
      codigo: materia.IdentificacaoMateria?.CodigoMateria || codigo,
      identificacao: materia.IdentificacaoMateria?.DescricaoIdentificacaoMateria || '',
      ementa: materia.DadosBasicosMateria?.EmentaMateria || '',
      indexacao,
      assuntos: [...new Set([...temasFromAssuntos, ...temasFromIndexacao])].slice(0, 5),
    }
  } catch {
    return null
  }
}

interface AssuntoRaw {
  DescricaoAssunto?: string
  Descricao?: string
}

export async function getTemasPorUf(maxSenadores = 15): Promise<TemaPorUf[]> {
  const senadores = (await getSenadores())
    .slice()
    .sort((a, b) => a.nome.localeCompare(b.nome))
    .slice(0, maxSenadores)

  const temaMap = new Map<string, TemaPorUf>()

  for (const sen of senadores) {
    const autorias = await getAutoriasSenador(sen.codigo)
    const recentes = autorias.slice(0, 5)

    for (const aut of recentes) {
      const detalhe = await getMateriaDetalhe(aut.codigoMateria)
      const temas = detalhe?.assuntos.length
        ? detalhe.assuntos
        : [aut.sigla || 'Legislação Geral']

      for (const tema of temas.slice(0, 2)) {
        const key = `${sen.uf}|${tema}`
        const current = temaMap.get(key) || { uf: sen.uf, tema, total: 0 }
        current.total += 1
        temaMap.set(key, current)
      }
    }
  }

  return [...temaMap.values()].sort((a, b) => b.total - a.total)
}

export async function getVotacoesNominaisAno(ano: number): Promise<SenadoVotacaoNominal[]> {
  const data = await fetchSenado<{
    ListaVotacoes?: {
      Votacoes?: { Votacao?: VotacaoRaw[] | VotacaoRaw }
    }
  }>(`/plenario/votacao/nominal/${ano}.json`)

  const votacoes = data.ListaVotacoes?.Votacoes?.Votacao
  if (!votacoes) return []

  const list = Array.isArray(votacoes) ? votacoes : [votacoes]
  return list.map((v) => ({
    codigoSessao: v.CodigoSessao,
    dataSessao: v.DataSessao,
    descricaoVotacao: v.DescricaoVotacao,
    resultado: v.Resultado,
    codigoMateria: v.CodigoMateria,
    siglaMateria: v.SiglaMateria,
    numeroMateria: v.NumeroMateria,
    anoMateria: v.AnoMateria,
    descricaoIdentificacaoMateria: v.DescricaoIdentificacaoMateria,
  }))
}

interface VotacaoRaw {
  CodigoSessao: string
  DataSessao: string
  DescricaoVotacao: string
  Resultado: string
  CodigoMateria: string
  SiglaMateria: string
  NumeroMateria: string
  AnoMateria: string
  DescricaoIdentificacaoMateria: string
}

export function isVotacaoAprovada(resultado: string): boolean {
  return resultado === 'A' || resultado.toLowerCase().includes('aprov')
}

export async function getResumoVotacoesAnuais(anos: number[]): Promise<VotacaoAnualResumo[]> {
  const results: VotacaoAnualResumo[] = []

  for (const ano of anos) {
    const votacoes = await getVotacoesNominaisAno(ano)
    const unique = deduplicateBy(votacoes, (v) => v.codigoSessao + v.descricaoVotacao)
    const aprovadas = unique.filter((v) => isVotacaoAprovada(v.resultado)).length
    const rejeitadas = unique.length - aprovadas
    results.push({ ano, total: unique.length, aprovadas, rejeitadas })
  }

  return results
}

export function buildAutorPartidoMap(senadores: SenadoParlamentar[]): Record<string, string> {
  const map: Record<string, string> = {}
  for (const s of senadores) {
    map[s.nome.toUpperCase()] = normalizePartido(s.siglaPartido)
    map[s.nomeCompleto.toUpperCase()] = normalizePartido(s.siglaPartido)
  }
  return map
}

export function countSenadoresByPartido(senadores: SenadoParlamentar[]): Record<string, number> {
  return senadores.reduce<Record<string, number>>((acc, sen) => {
    const partido = normalizePartido(sen.siglaPartido)
    acc[partido] = (acc[partido] || 0) + 1
    return acc
  }, {})
}

export function countSenadoresByUf(senadores: SenadoParlamentar[]): Record<string, number> {
  return senadores.reduce<Record<string, number>>((acc, sen) => {
    acc[sen.uf] = (acc[sen.uf] || 0) + 1
    return acc
  }, {})
}
