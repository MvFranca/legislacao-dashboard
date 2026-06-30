// Câmara dos Deputados
export interface CamaraDeputado {
  id: number;
  uri: string;
  nome: string;
  siglaPartido: string;
  uriPartido: string;
  siglaUf: string;
  idLegislatura: number;
  urlFoto: string;
  email: string | null;
}

export interface CamaraPartido {
  id: number;
  uri: string;
  sigla: string;
  nome: string;
  uriLogo: string | null;
}

export interface CamaraProposicao {
  id: number;
  uri: string;
  siglaTipo: string;
  codTipo: number;
  numero: number;
  ano: number;
  ementa: string;
  dataApresentacao: string;
}

export interface CamaraVotacao {
  id: number;
  uri: string;
  data: string;
  dataHoraRegistro: string;
  descricao: string;
  aprovacao: number | null;
}

export interface CamaraResponse<T> {
  dados: T[];
  links: { rel: string; href: string }[];
}

// Senado Federal
export interface SenadoParlamentar {
  codigo: string;
  nome: string;
  nomeCompleto: string;
  sexo: string;
  urlFoto: string;
  urlPagina: string;
  email: string;
  siglaPartido: string;
  uf: string;
  bloco?: string;
}

export interface SenadoMateria {
  codigo: string;
  identificacao: string;
  sigla: string;
  numero: string;
  ano: string;
  ementa: string;
  autor: string;
  data: string;
}

export interface SenadoPartido {
  codigo: string;
  sigla: string;
  nome: string;
}
