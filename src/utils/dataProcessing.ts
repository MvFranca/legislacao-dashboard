export function parseMoney(value: string | number | null | undefined): number {
  if (value == null || value === '') return 0
  if (typeof value === 'number') return value
  const normalized = value.replace(/\./g, '').replace(',', '.')
  const parsed = parseFloat(normalized)
  return Number.isNaN(parsed) ? 0 : parsed
}

export function normalizeDate(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10)
  if (/^\d{6}$/.test(value)) {
    return `${value.slice(0, 4)}-${value.slice(4, 6)}-01`
  }
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    const [d, m, y] = value.split('/')
    return `${y}-${m}-${d}`
  }
  if (/^\d{2}\/\d{4}$/.test(value)) {
    const [m, y] = value.split('/')
    return `${y}-${m}-01`
  }
  return value
}

export function normalizePartido(sigla: string): string {
  return sigla.replace(/\./g, '').trim().toUpperCase() || 'Sem partido'
}

export function deduplicateBy<T>(items: T[], keyFn: (item: T) => string): T[] {
  const seen = new Set<string>()
  return items.filter((item) => {
    const key = keyFn(item)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function aggregateSum(
  items: Record<string, unknown>[],
  groupKey: string,
  valueKey: string
): Record<string, number> {
  return items.reduce<Record<string, number>>((acc, item) => {
    const group = String(item[groupKey] ?? 'N/A')
    const value = typeof item[valueKey] === 'number'
      ? item[valueKey]
      : parseMoney(String(item[valueKey] ?? 0))
    acc[group] = (acc[group] || 0) + (value as number)
    return acc
  }, {})
}

export function toChartData(record: Record<string, number>): { name: string; value: number }[] {
  return Object.entries(record).map(([name, value]) => ({ name, value }))
}

export function topN(record: Record<string, number>, n: number): Record<string, number> {
  return Object.fromEntries(
    Object.entries(record)
      .sort(([, a], [, b]) => b - a)
      .slice(0, n)
  )
}

export function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function formatCompact(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} bi`
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)} mi`
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)} mil`
  return value.toFixed(0)
}

export const PODER_ORGAOS: Record<string, string[]> = {
  Legislativo: ['01000', '02000'],
  Executivo: ['20000', '26000', '36000', '52000'],
  Judiciário: ['40000'],
}

export function classifyPoder(orgaoSuperiorCodigo: string): string {
  for (const [poder, codigos] of Object.entries(PODER_ORGAOS)) {
    if (codigos.includes(orgaoSuperiorCodigo)) return poder
  }
  return 'Executivo'
}

export async function mapWithConcurrency<T, R>(
  items: T[],
  fn: (item: T) => Promise<R>,
  concurrency = 5
): Promise<R[]> {
  const results: R[] = []
  let index = 0

  async function worker() {
    while (index < items.length) {
      const current = index++
      results[current] = await fn(items[current])
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()))
  return results
}
