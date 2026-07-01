import type {
  DespesaPorOrgao,
  DespesaPorPoderAno,
  EmendaParlamentar,
  EmendaPorPartido,
  RecursoRecebido,
  ViagemPorOrgao,
  ViagemServico,
} from '../types'
import {
  aggregateSum,
  classifyPoder,
  deduplicateBy,
  mapWithConcurrency,
  parseMoney,
  PODER_ORGAOS,
  topN,
} from '../utils/dataProcessing'

const BASE = '/api/transparencia/api-de-dados'
const REQUEST_TIMEOUT_MS = 25_000

const ORGAOS_VIAGEM = ['20000', '26000', '36000', '52000']

async function fetchTransparencia<T>(
  endpoint: string,
  params: Record<string, string | number> = {}
): Promise<T> {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== '' && value != null) query.set(key, String(value))
  }
  const qs = query.toString()
  const url = `${BASE}${endpoint}${qs ? `?${qs}` : ''}`

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
    if (!response.ok) {
      const text = await response.text()
      throw new Error(`Erro na API do Portal da Transparência: ${response.status} — ${text.slice(0, 120)}`)
    }
    const data = await response.json()
    if (data?.['Erro na API']) {
      throw new Error(data['Erro na API'])
    }
    return data as T
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('A API demorou demais para responder. Tente um período menor.')
    }
    throw err
  } finally {
    clearTimeout(timeoutId)
  }
}

async function fetchAllPages<T>(
  endpoint: string,
  params: Record<string, string | number>,
  maxPages = 3
): Promise<T[]> {
  const pages = await Promise.all(
    Array.from({ length: maxPages }, (_, i) =>
      fetchTransparencia<T[]>(endpoint, { ...params, pagina: i + 1 })
        .then((page) => (Array.isArray(page) ? page : []))
        .catch(() => [] as T[])
    )
  )

  return pages.flat()
}

export async function getRecursosRecebidos(
  mesAnoInicio: string,
  mesAnoFim: string,
  maxPages = 3
): Promise<RecursoRecebido[]> {
  const results = await fetchAllPages<RecursoRecebido>('/despesas/recursos-recebidos', {
    mesAnoInicio,
    mesAnoFim,
  }, maxPages)

  if (results.length === 0) {
    throw new Error('Nenhum dado retornado para o período selecionado.')
  }

  return results
}

export function aggregateRecursosPorEstado(recursos: RecursoRecebido[]): Record<string, number> {
  return aggregateSum(
    recursos.map((r) => ({ uf: r.siglaUFPessoa || 'N/A', valor: r.valor })),
    'uf',
    'valor'
  )
}

export function aggregateRecursosPorMunicipio(recursos: RecursoRecebido[]): Record<string, number> {
  return aggregateSum(
    recursos.map((r) => ({
      municipio: `${r.municipioPessoa || 'N/A'} (${r.siglaUFPessoa || '?'})`,
      valor: r.valor,
    })),
    'municipio',
    'valor'
  )
}

export async function getViagensPorPeriodo(
  mes: number,
  ano: number,
  codigoOrgao: string
): Promise<ViagemServico[]> {
  const lastDay = new Date(ano, mes, 0).getDate()
  const mm = String(mes).padStart(2, '0')
  const dateRange = `01/${mm}/${ano}`
  const dateEnd = `${String(lastDay).padStart(2, '0')}/${mm}/${ano}`

  return fetchAllPages<ViagemServico>('/viagens', {
    dataIdaDe: dateRange,
    dataIdaAte: dateEnd,
    dataRetornoDe: dateRange,
    dataRetornoAte: dateEnd,
    codigoOrgao,
  }, 2)
}

export async function getViagensAgregadasPorOrgao(mes: number, ano: number): Promise<ViagemPorOrgao[]> {
  const allViagens = await mapWithConcurrency(
    ORGAOS_VIAGEM,
    (codigo) => getViagensPorPeriodo(mes, ano, codigo),
    4
  )

  const map = new Map<string, ViagemPorOrgao>()

  for (const viagens of allViagens) {
    for (const v of viagens) {
      const orgao = v.orgao?.orgaoMaximo?.nome || v.orgao?.nome || 'Desconhecido'
      const orgaoSuperior = v.orgao?.descricaoPoder || 'N/A'
      const key = orgao
      const current = map.get(key) || {
        orgao,
        orgaoSuperior,
        valorDiarias: 0,
        valorPassagens: 0,
        quantidadeViagens: 0,
      }
      current.valorDiarias += v.valorTotalDiarias || 0
      current.valorPassagens += v.valorTotalPassagem || 0
      current.quantidadeViagens += 1
      map.set(key, current)
    }
  }

  return [...map.values()].sort((a, b) => b.valorDiarias + b.valorPassagens - (a.valorDiarias + a.valorPassagens))
}

export async function getEmendas(ano: number, maxPages = 10): Promise<EmendaParlamentar[]> {
  const raw = await fetchAllPages<EmendaParlamentar>('/emendas', { ano }, maxPages)
  return deduplicateBy(raw, (e) => e.codigoEmenda)
}

export function aggregateEmendasPorAutor(emendas: EmendaParlamentar[]): Record<string, number> {
  return emendas.reduce<Record<string, number>>((acc, e) => {
    const autor = e.nomeAutor || e.autor || 'Desconhecido'
    acc[autor] = (acc[autor] || 0) + parseMoney(e.valorEmpenhado)
    return acc
  }, {})
}

export function aggregateEmendasPorPartidoTipo(
  emendas: EmendaParlamentar[],
  autorPartidoMap: Record<string, string>
): EmendaPorPartido[] {
  const map = new Map<string, EmendaPorPartido>()

  for (const e of emendas) {
    const autor = (e.nomeAutor || e.autor || '').toUpperCase()
    const partido = autorPartidoMap[autor] || inferPartidoFromLocalidade(e) || 'Não identificado'
    const tipo = e.tipoEmenda?.includes('Individual') ? 'Individual' : 'Outras'
    const key = `${partido}|${tipo}`
    const current = map.get(key) || {
      partido,
      tipoEmenda: tipo,
      valorEmpenhado: 0,
      valorPago: 0,
    }
    current.valorEmpenhado += parseMoney(e.valorEmpenhado)
    current.valorPago += parseMoney(e.valorPago)
    map.set(key, current)
  }

  return [...map.values()].sort((a, b) => b.valorEmpenhado - a.valorEmpenhado)
}

function inferPartidoFromLocalidade(emenda: EmendaParlamentar): string | null {
  const loc = emenda.localidadeDoGasto || ''
  if (loc.includes('(')) return null
  return null
}

export async function getDespesasPorOrgaoSuperior(
  ano: number,
  orgaoSuperior: string
): Promise<DespesaPorOrgao[]> {
  return fetchAllPages<DespesaPorOrgao>('/despesas/por-orgao', { ano, orgaoSuperior }, 5)
}

export async function getDespesasPorPoderAno(anos: number[]): Promise<DespesaPorPoderAno[]> {
  const results: DespesaPorPoderAno[] = []

  for (const ano of anos) {
    const poderTotais: Record<string, number> = {
      Legislativo: 0,
      Executivo: 0,
      Judiciário: 0,
    }

    for (const [poder, codigos] of Object.entries(PODER_ORGAOS)) {
      for (const codigo of codigos) {
        const despesas = await getDespesasPorOrgaoSuperior(ano, codigo)
        const total = despesas.reduce((sum, d) => sum + parseMoney(d.pago), 0)
        poderTotais[poder] = (poderTotais[poder] || 0) + total
      }
    }

    for (const [poder, valor] of Object.entries(poderTotais)) {
      results.push({ ano, poder, valor })
    }
  }

  return results
}

export { topN, parseMoney, classifyPoder }
