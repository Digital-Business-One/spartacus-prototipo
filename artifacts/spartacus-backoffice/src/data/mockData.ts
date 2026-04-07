export type Role = "aluno" | "professor" | "instrutor" | "responsavel" | "apoiador" | "apoio";
export type AccountStatus = "aprovado" | "pendente" | "bloqueado" | "em_analise";
export type AnamneseStatus = "aguardando" | "pendente_aprovacao" | "aprovada" | "necessita_revisao";
export type FrequenciaStatus = "validado" | "aguardando" | "nao_confirmado";
export type DoacaoStatus = "validado" | "aguardando" | "nao_confirmado";

export interface Dependente {
  id: string;
  nome: string;
  idade: number;
  modalidades: string[];
  status: AccountStatus;
  ultimaPresenca: string;
  ultimaDoacao: string;
  anamneseStatus: AnamneseStatus;
}

export interface Frequencia {
  id: string;
  data: string;
  hora: string;
  modalidade: string;
  turma: string;
  professor: string;
  status: FrequenciaStatus;
  validadoPor?: string;
}

export interface Doacao {
  id: string;
  mesReferencia: string;
  itemDoado: string;
  dataRegistro: string;
  status: DoacaoStatus;
  validadoPor?: string;
}

export interface HistoricoItem {
  id: string;
  tipo: "criacao" | "edicao" | "aprovacao" | "suspensao" | "doacao" | "presenca";
  data: string;
  hora: string;
  operador: string;
  descricao: string;
  diff?: { campo: string; de: string; para: string }[];
}

export interface Anamnese {
  status: AnamneseStatus;
  dataPreenchimento: string;
  profissionalAprovacao?: string;
  dataAprovacao?: string;
  horasTrabalhoSemanal?: number;
  tipoAtividade?: "sedentaria" | "moderada" | "pesada";
  dataUltimoExame?: string;
  historicoDC: boolean;
  cirurgias: string;
  doencas: string[];
  medicamentos: string;
  alergias: boolean;
  alergiasDesc?: string;
  lesoes: boolean;
  lesoesDesc?: string;
  restricoes: boolean;
  restricoesDesc?: string;
  sintomas: { nome: string; frequencia: "nunca" | "raramente" | "as_vezes" | "frequentemente" }[];
  fumante: "nao" | "sim" | "ex";
  praticaOutraAtividade: boolean;
  frequenciaAtividade?: number;
  alcool: "nunca" | "ocasional" | "frequente";
  objetivos: string[];
  comentarios?: string;
}

export interface Graduacao {
  modalidade: string;
  tipoLabel: string;   // "Faixa" | "Corda" | "Prajiede" | "Kyu" | etc.
  valor: string;       // nome da faixa/corda/prajiede
  cor: string;         // hex color
  grau?: number;       // 0-4, número de graus/listras
  dataGraduacao?: string;
  professor?: string;
}

export interface Turma {
  id: string;
  modalidade: string;
  nome: string;
  diasSemana: string[];
  horario: string;
  professor: string;
  local?: string;
  nivel?: string;
  vagasTotais?: number;
  vagasOcupadas?: number;
  status: "ativo" | "inativo";
  dataMatricula?: string;
}

export interface Perfil {
  id: string;
  nome: string;
  email: string;
  emailVerificado: boolean;
  cpf: string;
  dataNascimento: string;
  idade: number;
  sexo: string;
  estadoCivil?: string;
  telefone: string;
  whatsapp: string;
  emailAlternativo?: string;
  roles: Role[];
  status: AccountStatus;
  modalidades: string[];
  completudeCadastro: number;
  faixaEtaria: string;
  dataCriacao: string;
  dataAtualizacao: string;
  formaCadastro: string;
  operadorAprovacao?: string;
  dataAprovacao?: string;
  uid: string;
  responsavelId?: string;
  responsavelNome?: string;
  tipoVinculo?: string;
  responsavelTelefone?: string;
  endereco?: {
    cep: string;
    logradouro: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    uf: string;
    referencia?: string;
  };
  anamnese?: Anamnese;
  graduacoes?: Graduacao[];
  turmas?: Turma[];
  frequencias?: Frequencia[];
  doacoes?: Doacao[];
  dependentes?: Dependente[];
  historico?: HistoricoItem[];
}

export const PERFIS: Perfil[] = [
  {
    id: "1",
    nome: "Pedro Silva Santos",
    email: "pedro.silva@email.com",
    emailVerificado: true,
    cpf: "123.456.789-00",
    dataNascimento: "10/03/2013",
    idade: 12,
    sexo: "Masculino",
    telefone: "(11) 98765-4321",
    whatsapp: "(11) 98765-4321",
    roles: ["aluno"],
    status: "aprovado",
    modalidades: ["Jiu-Jitsu Kids", "Capoeira"],
    completudeCadastro: 88,
    faixaEtaria: "Infantil",
    dataCriacao: "15/01/2026 09:30",
    dataAtualizacao: "02/04/2026 14:20",
    formaCadastro: "E-mail e Senha",
    operadorAprovacao: "Ana Souza",
    dataAprovacao: "16/01/2026",
    uid: "usr_pedro_123abc",
    responsavelId: "2",
    responsavelNome: "Maria Silva Santos",
    tipoVinculo: "mãe",
    responsavelTelefone: "(11) 91234-5678",
    endereco: {
      cep: "01310-100",
      logradouro: "Av. Paulista",
      numero: "1000",
      complemento: "Ap. 42",
      bairro: "Bela Vista",
      cidade: "São Paulo",
      uf: "SP",
      referencia: "Próximo ao MASP",
    },
    graduacoes: [
      {
        modalidade: "Jiu-Jitsu Kids",
        tipoLabel: "Faixa",
        valor: "Cinza",
        cor: "#9CA3AF",
        grau: 2,
        dataGraduacao: "10/11/2025",
        professor: "Mestre João",
      },
      {
        modalidade: "Capoeira",
        tipoLabel: "Corda",
        valor: "Crua",
        cor: "#E5C97E",
        grau: 0,
        dataGraduacao: "15/03/2025",
        professor: "Mestre Gato",
      },
    ],
    turmas: [
      {
        id: "t1",
        modalidade: "Jiu-Jitsu Kids",
        nome: "Infantil A",
        diasSemana: ["Seg", "Qua", "Sex"],
        horario: "09:00 – 10:00",
        professor: "Mestre João",
        local: "Tatame Principal",
        nivel: "Iniciante / Intermediário",
        vagasTotais: 20,
        vagasOcupadas: 17,
        status: "ativo",
        dataMatricula: "15/01/2026",
      },
      {
        id: "t2",
        modalidade: "Capoeira",
        nome: "Kids",
        diasSemana: ["Ter", "Qui"],
        horario: "10:00 – 11:00",
        professor: "Mestre Gato",
        local: "Sala Multiuso",
        nivel: "Todos os níveis",
        vagasTotais: 15,
        vagasOcupadas: 12,
        status: "ativo",
        dataMatricula: "20/02/2026",
      },
    ],
    anamnese: {
      status: "aprovada",
      dataPreenchimento: "20/01/2026",
      profissionalAprovacao: "Dr. Carlos Mendes",
      dataAprovacao: "22/01/2026",
      historicoDC: false,
      cirurgias: "Nenhuma",
      doencas: [],
      medicamentos: "Nenhum",
      alergias: false,
      lesoes: false,
      restricoes: false,
      sintomas: [
        { nome: "Dor no peito durante exercício", frequencia: "nunca" },
        { nome: "Falta de ar", frequencia: "raramente" },
        { nome: "Tonturas / desmaios", frequencia: "nunca" },
        { nome: "Dores articulares", frequencia: "raramente" },
        { nome: "Dores de cabeça", frequencia: "as_vezes" },
        { nome: "Dores nas costas", frequencia: "nunca" },
        { nome: "Cansaço excessivo", frequencia: "raramente" },
        { nome: "Câimbras", frequencia: "nunca" },
        { nome: "Náuseas", frequencia: "nunca" },
        { nome: "Insônia", frequencia: "raramente" },
        { nome: "Ansiedade", frequencia: "nunca" },
      ],
      fumante: "nao",
      praticaOutraAtividade: false,
      alcool: "nunca",
      objetivos: ["Disciplina", "Saúde", "Socialização"],
      comentarios: "Aluno muito dedicado, sem histórico médico relevante.",
    },
    frequencias: [
      // Março/2026
      { id: "f_m01", data: "03/03/2026", hora: "09:00", modalidade: "Jiu-Jitsu Kids", turma: "Infantil A", professor: "Mestre João", status: "validado", validadoPor: "João Silva" },
      { id: "f_m02", data: "05/03/2026", hora: "09:00", modalidade: "Jiu-Jitsu Kids", turma: "Infantil A", professor: "Mestre João", status: "validado", validadoPor: "João Silva" },
      { id: "f_m03", data: "07/03/2026", hora: "10:00", modalidade: "Capoeira", turma: "Kids", professor: "Mestre Gato", status: "validado", validadoPor: "Mestre Gato" },
      { id: "f_m04", data: "10/03/2026", hora: "09:00", modalidade: "Jiu-Jitsu Kids", turma: "Infantil A", professor: "Mestre João", status: "validado", validadoPor: "João Silva" },
      { id: "f_m05", data: "12/03/2026", hora: "09:00", modalidade: "Jiu-Jitsu Kids", turma: "Infantil A", professor: "Mestre João", status: "nao_confirmado" },
      { id: "f_m06", data: "14/03/2026", hora: "10:00", modalidade: "Capoeira", turma: "Kids", professor: "Mestre Gato", status: "validado", validadoPor: "Mestre Gato" },
      { id: "f_m07", data: "17/03/2026", hora: "09:00", modalidade: "Jiu-Jitsu Kids", turma: "Infantil A", professor: "Mestre João", status: "validado", validadoPor: "João Silva" },
      { id: "f_m08", data: "19/03/2026", hora: "09:00", modalidade: "Jiu-Jitsu Kids", turma: "Infantil A", professor: "Mestre João", status: "aguardando" },
      { id: "f_m09", data: "21/03/2026", hora: "10:00", modalidade: "Capoeira", turma: "Kids", professor: "Mestre Gato", status: "validado", validadoPor: "Mestre Gato" },
      { id: "f_m10", data: "24/03/2026", hora: "09:00", modalidade: "Jiu-Jitsu Kids", turma: "Infantil A", professor: "Mestre João", status: "validado", validadoPor: "João Silva" },
      { id: "f_m11", data: "26/03/2026", hora: "09:00", modalidade: "Jiu-Jitsu Kids", turma: "Infantil A", professor: "Mestre João", status: "validado", validadoPor: "João Silva" },
      { id: "f_m12", data: "28/03/2026", hora: "10:00", modalidade: "Capoeira", turma: "Kids", professor: "Mestre Gato", status: "nao_confirmado" },
      // Abril/2026
      { id: "f1", data: "01/04/2026", hora: "09:00", modalidade: "Jiu-Jitsu Kids", turma: "Infantil A", professor: "Mestre João", status: "validado", validadoPor: "João Silva" },
      { id: "f2", data: "03/04/2026", hora: "09:00", modalidade: "Jiu-Jitsu Kids", turma: "Infantil A", professor: "Mestre João", status: "validado", validadoPor: "João Silva" },
      { id: "f3", data: "05/04/2026", hora: "10:00", modalidade: "Capoeira", turma: "Kids", professor: "Mestre Gato", status: "validado", validadoPor: "Mestre Gato" },
      { id: "f4", data: "08/04/2026", hora: "09:00", modalidade: "Jiu-Jitsu Kids", turma: "Infantil A", professor: "Mestre João", status: "aguardando" },
      { id: "f5", data: "10/04/2026", hora: "09:00", modalidade: "Jiu-Jitsu Kids", turma: "Infantil A", professor: "Mestre João", status: "nao_confirmado" },
    ],
    doacoes: [
      { id: "d1", mesReferencia: "Março/2026", itemDoado: "1 kg de arroz, 1 kg de feijão", dataRegistro: "28/03/2026", status: "validado", validadoPor: "Ana Souza" },
    ],
    historico: [
      // Janeiro/2026
      { id: "h1",  tipo: "criacao",   data: "15/01/2026", hora: "09:30", operador: "Sistema",    descricao: "Conta criada via e-mail e senha" },
      { id: "h2",  tipo: "aprovacao", data: "16/01/2026", hora: "10:15", operador: "Ana Souza",  descricao: "Conta aprovada pelo operador" },
      { id: "h3",  tipo: "edicao",    data: "20/01/2026", hora: "14:00", operador: "Ana Souza",  descricao: "Anamnese preenchida", diff: [{ campo: "Anamnese", de: "Vazia", para: "Preenchida" }] },
      { id: "h6",  tipo: "aprovacao", data: "22/01/2026", hora: "09:00", operador: "Dr. Carlos Mendes", descricao: "Anamnese aprovada pelo profissional de saúde" },
      { id: "h7",  tipo: "edicao",    data: "28/01/2026", hora: "16:30", operador: "Ana Souza",  descricao: "Endereço atualizado", diff: [{ campo: "CEP", de: "01000-000", para: "01310-100" }] },
      // Fevereiro/2026
      { id: "h8",  tipo: "presenca",  data: "02/02/2026", hora: "09:05", operador: "Mestre João", descricao: "Presença registrada em Jiu-Jitsu Kids" },
      { id: "h9",  tipo: "presenca",  data: "09/02/2026", hora: "09:03", operador: "Mestre João", descricao: "Presença registrada em Jiu-Jitsu Kids" },
      { id: "h10", tipo: "presenca",  data: "14/02/2026", hora: "10:10", operador: "Mestre Gato", descricao: "Presença registrada em Capoeira" },
      { id: "h11", tipo: "edicao",    data: "20/02/2026", hora: "11:00", operador: "Ana Souza",  descricao: "Modalidades atualizadas", diff: [{ campo: "Modalidades", de: "Jiu-Jitsu Kids", para: "Jiu-Jitsu Kids, Capoeira" }] },
      // Março/2026
      { id: "h12", tipo: "presenca",  data: "03/03/2026", hora: "09:02", operador: "Mestre João", descricao: "Presença registrada em Jiu-Jitsu Kids" },
      { id: "h13", tipo: "presenca",  data: "10/03/2026", hora: "09:00", operador: "Mestre João", descricao: "Presença registrada em Jiu-Jitsu Kids" },
      { id: "h14", tipo: "presenca",  data: "17/03/2026", hora: "09:05", operador: "Mestre João", descricao: "Presença registrada em Jiu-Jitsu Kids" },
      { id: "h5",  tipo: "doacao",    data: "28/03/2026", hora: "11:30", operador: "Ana Souza",  descricao: "Doação registrada: 1 kg de arroz, 1 kg de feijão" },
      { id: "h15", tipo: "presenca",  data: "28/03/2026", hora: "10:02", operador: "Mestre Gato", descricao: "Presença registrada em Capoeira" },
      // Abril/2026
      { id: "h4",  tipo: "presenca",  data: "01/04/2026", hora: "09:05", operador: "João Silva", descricao: "Presença registrada em Jiu-Jitsu Kids" },
      { id: "h16", tipo: "presenca",  data: "03/04/2026", hora: "09:00", operador: "João Silva", descricao: "Presença registrada em Jiu-Jitsu Kids" },
      { id: "h17", tipo: "presenca",  data: "05/04/2026", hora: "10:01", operador: "Mestre Gato", descricao: "Presença registrada em Capoeira" },
      { id: "h18", tipo: "edicao",    data: "06/04/2026", hora: "14:20", operador: "Ana Souza",  descricao: "Dados pessoais atualizados", diff: [{ campo: "Telefone", de: "(11) 99999-0000", para: "(11) 98765-4321" }] },
    ],
  },
  {
    id: "2",
    nome: "Maria Silva Santos",
    email: "maria.silva@gmail.com",
    emailVerificado: true,
    cpf: "987.654.321-00",
    dataNascimento: "15/08/1987",
    idade: 38,
    sexo: "Feminino",
    estadoCivil: "Casada",
    telefone: "(11) 91234-5678",
    whatsapp: "(11) 91234-5678",
    emailAlternativo: "maria.santos@empresa.com.br",
    roles: ["responsavel", "apoiador"],
    status: "aprovado",
    modalidades: [],
    completudeCadastro: 95,
    faixaEtaria: "Adulto",
    dataCriacao: "14/01/2026 16:45",
    dataAtualizacao: "01/04/2026 10:00",
    formaCadastro: "Google",
    operadorAprovacao: "Ana Souza",
    dataAprovacao: "15/01/2026",
    uid: "usr_maria_456def",
    endereco: {
      cep: "01310-100",
      logradouro: "Av. Paulista",
      numero: "1000",
      complemento: "Ap. 42",
      bairro: "Bela Vista",
      cidade: "São Paulo",
      uf: "SP",
      referencia: "Próximo ao MASP",
    },
    anamnese: {
      status: "aprovada",
      dataPreenchimento: "18/01/2026",
      profissionalAprovacao: "Dr. Carlos Mendes",
      dataAprovacao: "20/01/2026",
      horasTrabalhoSemanal: 40,
      tipoAtividade: "sedentaria",
      dataUltimoExame: "10/01/2026",
      historicoDC: false,
      cirurgias: "Cesariana em 2012",
      doencas: ["Hipertensão"],
      medicamentos: "Losartana 50mg 1x ao dia",
      alergias: true,
      alergiasDesc: "Penicilina",
      lesoes: false,
      restricoes: false,
      sintomas: [
        { nome: "Dor no peito durante exercício", frequencia: "nunca" },
        { nome: "Falta de ar", frequencia: "raramente" },
        { nome: "Tonturas / desmaios", frequencia: "nunca" },
        { nome: "Dores articulares", frequencia: "raramente" },
        { nome: "Dores de cabeça", frequencia: "as_vezes" },
        { nome: "Dores nas costas", frequencia: "as_vezes" },
        { nome: "Cansaço excessivo", frequencia: "as_vezes" },
        { nome: "Câimbras", frequencia: "nunca" },
        { nome: "Náuseas", frequencia: "nunca" },
        { nome: "Insônia", frequencia: "raramente" },
        { nome: "Ansiedade", frequencia: "as_vezes" },
      ],
      fumante: "ex",
      praticaOutraAtividade: false,
      alcool: "ocasional",
      objetivos: ["Saúde", "Socialização"],
      comentarios: "Mãe de 2 dependentes. Hipertensa controlada.",
    },
    frequencias: [],
    doacoes: [
      { id: "d1", mesReferencia: "Janeiro/2026", itemDoado: "Cesta básica completa", dataRegistro: "30/01/2026", status: "validado", validadoPor: "Ana Souza" },
      { id: "d2", mesReferencia: "Fevereiro/2026", itemDoado: "2 kg de arroz, 2 kg de feijão, macarrão", dataRegistro: "28/02/2026", status: "validado", validadoPor: "Ana Souza" },
      { id: "d3", mesReferencia: "Março/2026", itemDoado: "Cesta básica completa", dataRegistro: "29/03/2026", status: "aguardando" },
    ],
    dependentes: [
      {
        id: "1",
        nome: "Pedro Silva Santos",
        idade: 12,
        modalidades: ["Jiu-Jitsu Kids", "Capoeira"],
        status: "aprovado",
        ultimaPresenca: "08/04/2026",
        ultimaDoacao: "28/03/2026",
        anamneseStatus: "aprovada",
      },
      {
        id: "3",
        nome: "Lucas Silva Santos",
        idade: 9,
        modalidades: ["Capoeira"],
        status: "em_analise",
        ultimaPresenca: "—",
        ultimaDoacao: "—",
        anamneseStatus: "aguardando",
      },
    ],
    historico: [
      { id: "h1", tipo: "criacao", data: "14/01/2026", hora: "16:45", operador: "Sistema", descricao: "Conta criada via Google" },
      { id: "h2", tipo: "aprovacao", data: "15/01/2026", hora: "09:00", operador: "Ana Souza", descricao: "Conta aprovada pelo operador" },
      { id: "h3", tipo: "edicao", data: "18/01/2026", hora: "11:00", operador: "Maria Silva Santos", descricao: "Anamnese preenchida" },
      { id: "h4", tipo: "doacao", data: "30/01/2026", hora: "10:00", operador: "Ana Souza", descricao: "Doação registrada: Cesta básica" },
      { id: "h5", tipo: "doacao", data: "28/02/2026", hora: "09:30", operador: "Ana Souza", descricao: "Doação registrada: arroz, feijão, macarrão" },
    ],
  },
];

export const CONTAS_EM_ANALISE = [
  {
    id: "4",
    nome: "Ed Fernando Barros",
    email: "ed.barros@digitalbusinessone.com",
    iniciais: "EF",
    roles: ["aluno"] as Role[],
    idade: 45,
    faixaEtaria: "Adulto",
    modalidades: ["Capoeira — Todas as Idades", "Jiu-Jitsu Adultos", "MMA — Cardio e Isometria", "Muay Thai Kids e Juvenil"],
    status: "em_analise" as AccountStatus,
    anamneseStatus: "aguardando" as AnamneseStatus,
    tab: "anamnese",
  },
  {
    id: "5",
    nome: "Istanrley aparecido Araújo Amaral",
    email: "istanrleya@gmail.com",
    iniciais: "IA",
    roles: ["professor", "responsavel"] as Role[],
    idade: 32,
    faixaEtaria: "Adulto",
    modalidades: [],
    status: "aprovado" as AccountStatus,
    anamneseStatus: "aguardando" as AnamneseStatus,
    tab: "anamnese",
    dependentes: [
      {
        iniciais: "IA",
        nome: "Istanrley aparecido Araújo Amaral",
        idade: 32,
        faixaEtaria: "Adulto",
        anamneseStatus: "aguardando" as AnamneseStatus,
      }
    ]
  }
];
