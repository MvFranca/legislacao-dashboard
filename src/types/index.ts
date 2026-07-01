// Portal da Transparência
export interface RecursoRecebido {
  anoMes: number
  codigoPessoa: string
  nomePessoa: string
  tipoPessoa: string
  municipioPessoa: string
  siglaUFPessoa: string
  codigoUG: string
  nomeUG: string
  codigoOrgao: string
  nomeOrgao: string
  codigoOrgaoSuperior: string
  nomeOrgaoSuperior: string
  valor: number
}

export interface ViagemServico {
  id: number
  valorTotalDiarias: number
  valorTotalPassagem: number
  valorTotalViagem: number
  dataInicioAfastamento: string
  orgao: {
    nome: string
    codigoSIAFI: string
    sigla: string
    descricaoPoder: string
    orgaoMaximo: { codigo: string; sigla: string; nome: string }
  }
}

export interface EmendaParlamentar {
  codigoEmenda: string
  ano: number
  tipoEmenda: string
  autor: string
  nomeAutor: string
  numeroEmenda: string
  localidadeDoGasto: string
  funcao: string
  subfuncao: string
  valorEmpenhado: string
  valorLiquidado: string
  valorPago: string
}

export interface DespesaPorOrgao {
  ano: number
  orgao: string
  codigoOrgao: string
  orgaoSuperior: string
  codigoOrgaoSuperior: string
  empenhado: string
  liquidado: string
  pago: string
}

export interface OrgaoSiafi {
  codigo: string
  descricao: string
}

// Senado Federal
export interface SenadoParlamentar {
  codigo: string
  nome: string
  nomeCompleto: string
  sexo: string
  urlFoto: string
  urlPagina: string
  email: string
  siglaPartido: string
  uf: string
  bloco?: string
}

export interface SenadoAutoria {
  codigoMateria: string
  identificacao: string
  sigla: string
  numero: string
  ano: string
  ementa: string
  data: string
  autorPrincipal: boolean
}

export interface SenadoVotacaoNominal {
  codigoSessao: string
  dataSessao: string
  descricaoVotacao: string
  resultado: string
  codigoMateria: string
  siglaMateria: string
  numeroMateria: string
  anoMateria: string
  descricaoIdentificacaoMateria: string
}

export interface SenadoMateriaDetalhe {
  codigo: string
  identificacao: string
  ementa: string
  indexacao: string
  assuntos: string[]
}

export interface ProposicaoPorSenador {
  codigo: string
  nome: string
  partido: string
  uf: string
  totalProposicoes: number
}

export interface TemaPorUf {
  uf: string
  tema: string
  total: number
}

export interface VotacaoAnualResumo {
  ano: number
  total: number
  aprovadas: number
  rejeitadas: number
}

export interface EmendaPorPartido {
  partido: string
  tipoEmenda: string
  valorEmpenhado: number
  valorPago: number
}

export interface ViagemPorOrgao {
  orgao: string
  orgaoSuperior: string
  valorDiarias: number
  valorPassagens: number
  quantidadeViagens: number
}

export interface DespesaPorPoderAno {
  ano: number
  poder: string
  valor: number
}
