"use strict";

/* =========================================================
   SIMULADO SELECON
   AGENTE ADMINISTRATIVO - SAAE
========================================================= */


/* =========================================================
   CONFIGURAÇÃO DA PROVA
========================================================= */

const CONFIG = {

  TOTAL_QUESTOES: 30,

  TOTAL_PONTOS: 50,

  TEMPO_PROVA:
    4 * 60 * 60,

  DISTRIBUICAO: {

    portugues: {

      nome:
        "Língua Portuguesa",

      quantidade: 5,

      peso: 2

    },

    raciocinio: {

      nome:
        "Raciocínio Lógico e Matemático",

      quantidade: 3,

      peso: 1

    },

    gerais: {

      nome:
        "Conhecimentos Gerais e Legislação Municipal",

      quantidade: 5,

      peso: 1

    },

    informatica: {

      nome:
        "Noções de Informática",

      quantidade: 2,

      peso: 1

    },

    especificos: {

      nome:
        "Conhecimentos Específicos",

      quantidade: 15,

      peso: 2

    }

  }

};


/* =========================================================
   STORAGE
========================================================= */

const STORAGE = {

  HISTORICO:
    "selecon_agente_historico_v4",

  ANDAMENTO:
    "selecon_agente_andamento_v4",

  VISTAS:
    "selecon_agente_vistas_v4",

  ERROS:
    "selecon_agente_erros_v4",

  NOME:
    "selecon_agente_nome_v4",

  TEMA:
    "selecon_agente_tema_v4"

};


/* =========================================================
   ESTADO
========================================================= */

let estado = {

  nome: "",

  modo: "naoVistas",

  questoes: [],

  respostas: {},

  revisao: [],

  indice: 0,

  inicio: null,

  limite: null,

  finalizado: false

};


let timerInterval = null;


/* =========================================================
   DOM
========================================================= */

const $ =
  (id) =>
    document.getElementById(id);


/* =========================================================
   STORAGE HELPERS
========================================================= */

function storageGet(
  chave,
  fallback
) {

  try {

    const valor =
      localStorage.getItem(
        chave
      );

    if (
      valor === null
    ) {

      return fallback;

    }

    return JSON.parse(
      valor
    );

  } catch (
    erro
  ) {

    console.error(
      "Erro ao ler storage:",
      chave,
      erro
    );

    return fallback;

  }

}


function storageSet(
  chave,
  valor
) {

  try {

    localStorage.setItem(
      chave,
      JSON.stringify(
        valor
      )
    );

  } catch (
    erro
  ) {

    console.error(
      "Erro ao salvar storage:",
      chave,
      erro
    );

  }

}


/* =========================================================
   TEXTO
========================================================= */

function normalizar(
  texto
) {

  return String(
    texto || ""
  )

    .normalize(
      "NFD"
    )

    .replace(
      /[\u0300-\u036f]/g,
      ""
    )

    .toLowerCase()

    .trim();

}


/* =========================================================
   BANCO
========================================================= */

function obterBanco() {

  if (
    typeof bancoQuestoes ===
      "undefined" ||
    !Array.isArray(
      bancoQuestoes
    )
  ) {

    console.error(
      "bancoQuestoes não encontrado."
    );

    alert(
      "Erro: banco_questoes.js não foi carregado."
    );

    return [];

  }

  return bancoQuestoes;

}


/* =========================================================
   COMPATIBILIDADE COM CAMPOS DIFERENTES DO BANCO
========================================================= */

function getMateria(
  q
) {

  return (
    q.materia ||
    q.disciplina ||
    q.categoria ||
    ""
  );

}


function getEnunciado(
  q
) {

  return (
    q.enunciado ||
    q.questao ||
    q.pergunta ||
    ""
  );

}


function getAlternativas(
  q
) {

  const alternativas =
    q.alternativas ||
    q.opcoes ||
    q.options ||
    {};

  if (
    Array.isArray(
      alternativas
    )
  ) {

    const letras =
      [
        "A",
        "B",
        "C",
        "D",
        "E"
      ];

    const objeto = {};

    alternativas.forEach(
      (
        alternativa,
        indice
      ) => {

        objeto[
          letras[indice]
        ] =
          alternativa;

      }
    );

    return objeto;

  }

  return alternativas;

}


function getResposta(
  q
) {

  const resposta =
    q.resposta ||
    q.gabarito ||
    q.correta ||
    q.respostaCorreta ||
    "";

  return String(
    resposta
  )
    .trim()
    .toUpperCase();

}


function getTextoApoio(
  q
) {

  return (
    q.textoApoio ||
    q.texto_apoio ||
    q.texto ||
    q.apoio ||
    ""
  );

}


function getImagem(
  q
) {

  return (
    q.imagem ||
    q.image ||
    q.pagina ||
    q.paginaOriginal ||
    q.img ||
    ""
  );

}


function getExplicacao(
  q
) {

  return (
    q.explicacao ||
    q.comentario ||
    q.justificativa ||
    q.resolucao ||
    ""
  );

}


function getCalculo(
  q
) {

  return (
    q.calculo ||
    q.calculoArmado ||
    q.resolucaoCalculo ||
    q.conta ||
    ""
  );

}


function getProva(
  q
) {

  return (
    q.prova ||
    q.origem ||
    q.concurso ||
    "SELECON"
  );

}


function getAno(
  q
) {

  return (
    q.ano ||
    ""
  );

}


function getNumeroOriginal(
  q
) {

  return (
    q.numeroOriginal ||
    q.numero ||
    q.questaoNumero ||
    q.id ||
    ""
  );

}


/* =========================================================
   IDENTIFICAÇÃO
========================================================= */

function chaveQuestao(
  q
) {

  if (
    q.id !== undefined &&
    q.id !== null
  ) {

    return String(
      q.id
    );

  }

  return [
    getProva(q),
    getAno(q),
    getNumeroOriginal(q),
    getEnunciado(q)
      .slice(
        0,
        80
      )
  ].join(
    "::"
  );

}


/* =========================================================
   CATEGORIA
========================================================= */

function categoriaQuestao(
  q
) {

  const materia =
    normalizar(
      getMateria(q)
    );


  if (
    materia.includes(
      "portugues"
    ) ||
    materia.includes(
      "lingua portuguesa"
    )
  ) {

    return "portugues";

  }


  if (
    materia.includes(
      "raciocinio"
    ) ||
    materia.includes(
      "matematica"
    ) ||
    materia.includes(
      "matematico"
    )
  ) {

    return "raciocinio";

  }


  if (
    materia.includes(
      "informatica"
    ) ||
    materia.includes(
      "computacao"
    )
  ) {

    return "informatica";

  }


  if (
    materia.includes(
      "especific"
    )
  ) {

    return "especificos";

  }


  if (
    materia.includes(
      "legislacao"
    ) ||
    materia.includes(
      "conhecimentos gerais"
    ) ||
    materia.includes(
      "atualidades"
    ) ||
    materia.includes(
      "historia"
    ) ||
    materia.includes(
      "geografia"
    ) ||
    materia.includes(
      "etica"
    )
  ) {

    return "gerais";

  }


  return null;

}


/* =========================================================
   NOME E PESO
========================================================= */

function nomeMateria(
  q
) {

  const categoria =
    categoriaQuestao(q);

  if (
    categoria &&
    CONFIG.DISTRIBUICAO[
      categoria
    ]
  ) {

    return CONFIG
      .DISTRIBUICAO[
        categoria
      ]
      .nome;

  }

  return (
    getMateria(q) ||
    "Matéria"
  );

}


function pesoQuestao(
  q
) {

  const categoria =
    categoriaQuestao(q);

  if (
    categoria &&
    CONFIG.DISTRIBUICAO[
      categoria
    ]
  ) {

    return CONFIG
      .DISTRIBUICAO[
        categoria
      ]
      .peso;

  }

  return 1;

}


/* =========================================================
   VALIDAÇÃO
========================================================= */

function questaoValida(
  q
) {

  if (!q) {
    return false;
  }

  if (
    !getEnunciado(q)
  ) {
    return false;
  }

  const alternativas =
    getAlternativas(q);

  if (
    !alternativas ||
    Object.keys(
      alternativas
    ).length < 4
  ) {
    return false;
  }

  if (
    !getResposta(q)
  ) {
    return false;
  }

  if (
    !categoriaQuestao(q)
  ) {
    return false;
  }

  return true;

}


function bancoValido() {

  return obterBanco()
    .filter(
      questaoValida
    );

}


/* =========================================================
   EMBARALHAR
========================================================= */

function embaralhar(
  array
) {

  const copia =
    [...array];

  for (
    let i =
      copia.length - 1;
    i > 0;
    i--
  ) {

    const j =
      Math.floor(
        Math.random() *
        (i + 1)
      );

    [
      copia[i],
      copia[j]
    ] =
      [
        copia[j],
        copia[i]
      ];

  }

  return copia;

}


/* =========================================================
   QUESTÕES VISTAS
========================================================= */

function getVistas() {

  return storageGet(
    STORAGE.VISTAS,
    []
  );

}


function marcarVista(
  q
) {

  const vistas =
    getVistas();

  const chave =
    chaveQuestao(q);

  if (
    !vistas.includes(
      chave
    )
  ) {

    vistas.push(
      chave
    );

    storageSet(
      STORAGE.VISTAS,
      vistas
    );

  }

}


/* =========================================================
   ERROS
========================================================= */

function getErros() {

  return storageGet(
    STORAGE.ERROS,
    []
  );

}


function marcarErro(
  q
) {

  const erros =
    getErros();

  const chave =
    chaveQuestao(q);

  if (
    !erros.includes(
      chave
    )
  ) {

    erros.push(
      chave
    );

    storageSet(
      STORAGE.ERROS,
      erros
    );

  }

}


function removerErro(
  q
) {

  const chave =
    chaveQuestao(q);

  const erros =
    getErros()
      .filter(
        item =>
          item !== chave
      );

  storageSet(
    STORAGE.ERROS,
    erros
  );

}


/* =========================================================
   PRIORIZAÇÃO
========================================================= */

function ordenarPool(
  pool,
  modo
) {

  const vistas =
    new Set(
      getVistas()
    );

  const erros =
    new Set(
      getErros()
    );


  if (
    modo ===
    "naoVistas"
  ) {

    const novas =
      pool.filter(
        q =>
          !vistas.has(
            chaveQuestao(q)
          )
      );

    const antigas =
      pool.filter(
        q =>
          vistas.has(
            chaveQuestao(q)
          )
      );

    return [
      ...embaralhar(
        novas
      ),
      ...embaralhar(
        antigas
      )
    ];

  }


  if (
    modo ===
    "erros"
  ) {

    const erradas =
      pool.filter(
        q =>
          erros.has(
            chaveQuestao(q)
          )
      );

    const outras =
      pool.filter(
        q =>
          !erros.has(
            chaveQuestao(q)
          )
      );

    return [
      ...embaralhar(
        erradas
      ),
      ...embaralhar(
        outras
      )
    ];

  }


  return embaralhar(
    pool
  );

}


/* =========================================================
   GERAR SIMULADO
========================================================= */

function gerarSimulado(
  modo
) {

  const banco =
    bancoValido();


  if (
    !banco.length
  ) {

    alert(
      "Nenhuma questão válida foi encontrada no banco."
    );

    return null;

  }


  const grupos = {

    portugues: [],

    raciocinio: [],

    gerais: [],

    informatica: [],

    especificos: []

  };


  banco.forEach(
    q => {

      const categoria =
        categoriaQuestao(q);

      if (
        categoria &&
        grupos[categoria]
      ) {

        grupos[
          categoria
        ].push(
          q
        );

      }

    }
  );


  const selecionadas =
    [];


  for (
    const categoria
    of Object.keys(
      CONFIG.DISTRIBUICAO
    )
  ) {

    const configuracao =
      CONFIG.DISTRIBUICAO[
        categoria
      ];

    const pool =
      ordenarPool(
        grupos[categoria],
        modo
      );


    if (
      pool.length <
      configuracao.quantidade
    ) {

      alert(
        `O banco possui apenas ${pool.length} questão(ões) de ${configuracao.nome}. São necessárias ${configuracao.quantidade}.`
      );

      return null;

    }


    selecionadas.push(
      ...pool.slice(
        0,
        configuracao.quantidade
      )
    );

  }


  return embaralhar(
    selecionadas
  );

}


/* =========================================================
   TEMPO
========================================================= */

function formatarTempo(
  segundos
) {

  segundos =
    Math.max(
      0,
      Math.floor(
        segundos
      )
    );


  const horas =
    Math.floor(
      segundos /
      3600
    );


  const minutos =
    Math.floor(
      (
        segundos %
        3600
      ) /
      60
    );


  const segundosFinais =
    segundos %
    60;


  return [
    horas,
    minutos,
    segundosFinais
  ]

    .map(
      numero =>
        String(
          numero
        ).padStart(
          2,
          "0"
        )
    )

    .join(
      ":"
    );

}


/* =========================================================
   TEMPO RESTANTE
========================================================= */

function tempoRestante() {

  if (
    !estado.limite
  ) {

    return CONFIG
      .TEMPO_PROVA;

  }

  return Math.max(
    0,
    Math.ceil(
      (
        estado.limite -
        Date.now()
      ) /
      1000
    )
  );

}


/* =========================================================
   TEMPO UTILIZADO
========================================================= */

function tempoUtilizado() {

  if (
    !estado.inicio
  ) {

    return 0;

  }


  const fim =
    Math.min(
      Date.now(),
      estado.limite ||
      Date.now()
    );


  return Math.max(
    0,
    Math.floor(
      (
        fim -
        estado.inicio
      ) /
      1000
    )
  );

}


/* =========================================================
   TIMER
========================================================= */

function pararTimer() {

  if (
    timerInterval
  ) {

    clearInterval(
      timerInterval
    );

    timerInterval =
      null;

  }

}


function atualizarTimer() {

  const restante =
    tempoRestante();


  if (
    $("quizTimer")
  ) {

    $("quizTimer")
      .textContent =
      formatarTempo(
        restante
      );

  }


  if (
    $("topTimerValue")
  ) {

    $("topTimerValue")
      .textContent =
      formatarTempo(
        restante
      );

  }


  const boxes =
    [
      $("quizTimerBox"),
      $("topTimer")
    ];


  boxes.forEach(
    box => {

      if (!box) {
        return;
      }

      box.classList.remove(
        "warning",
        "danger"
      );


      if (
        restante <=
        30 * 60
      ) {

        box.classList.add(
          "danger"
        );

      } else if (
        restante <=
        60 * 60
      ) {

        box.classList.add(
          "warning"
        );

      }

    }
  );


  if (
    restante <= 0 &&
    estado.questoes.length &&
    !estado.finalizado
  ) {

    pararTimer();

    alert(
      "O tempo da prova terminou. O simulado será finalizado."
    );

    finalizarSimulado(
      true
    );

  }

}


function iniciarTimer() {

  pararTimer();

  atualizarTimer();

  timerInterval =
    setInterval(
      atualizarTimer,
      1000
    );

}


/* =========================================================
   SALVAR ANDAMENTO
========================================================= */

function salvarAndamento() {

  if (
    !estado.questoes.length ||
    estado.finalizado
  ) {

    return;

  }


  storageSet(
    STORAGE.ANDAMENTO,
    estado
  );

}


/* =========================================================
   INICIAR
========================================================= */

function iniciarSimulado() {

  const nome =
    $("inputNome")
      .value
      .trim();


  if (!nome) {

    alert(
      "Digite seu nome."
    );

    $("inputNome")
      .focus();

    return;

  }


  const modo =
    $("selectModo")
      .value;


  const questoes =
    gerarSimulado(
      modo
    );


  if (
    !questoes
  ) {

    return;

  }


  const agora =
    Date.now();


  estado = {

    nome,

    modo,

    questoes,

    respostas: {},

    revisao: [],

    indice: 0,

    inicio: agora,

    limite:
      agora +
      CONFIG.TEMPO_PROVA *
      1000,

    finalizado: false

  };


  localStorage.setItem(
    STORAGE.NOME,
    nome
  );


  salvarAndamento();


  mostrarSecao(
    "simulado"
  );


  renderizarQuestao();


  iniciarTimer();

}


/* =========================================================
   CARREGAR ANDAMENTO
========================================================= */

function verificarAndamento() {

  const salvo =
    storageGet(
      STORAGE.ANDAMENTO,
      null
    );


  if (
    !salvo ||
    !Array.isArray(
      salvo.questoes
    ) ||
    !salvo.questoes.length
  ) {

    $("continuarCard")
      ?.classList
      .add(
        "hidden"
      );

    return;

  }


  const respondidas =
    Object.keys(
      salvo.respostas ||
      {}
    ).length;


  const restante =
    salvo.limite
      ?
      Math.max(
        0,
        Math.ceil(
          (
            salvo.limite -
            Date.now()
          ) /
          1000
        )
      )
      :
      CONFIG.TEMPO_PROVA;


  $("continuarCard")
    ?.classList
    .remove(
      "hidden"
    );


  $("continuarTexto")
    .textContent =
    `${respondidas} de ${salvo.questoes.length} respondidas • ${formatarTempo(restante)} restantes`;

}


/* =========================================================
   CONTINUAR
========================================================= */

function continuarSimulado() {

  const salvo =
    storageGet(
      STORAGE.ANDAMENTO,
      null
    );


  if (!salvo) {
    return;
  }


  estado =
    salvo;


  if (
    !estado.revisao
  ) {

    estado.revisao =
      [];

  }


  if (
    !estado.respostas
  ) {

    estado.respostas =
      {};

  }


  if (
    !estado.limite
  ) {

    estado.limite =
      Date.now() +
      CONFIG.TEMPO_PROVA *
      1000;

  }


  mostrarSecao(
    "simulado"
  );


  renderizarQuestao();


  iniciarTimer();

}


/* =========================================================
   DESCARTAR
========================================================= */

function descartarSimulado() {

  if (
    !confirm(
      "Deseja realmente descartar o simulado em andamento?"
    )
  ) {

    return;

  }


  pararTimer();


  localStorage.removeItem(
    STORAGE.ANDAMENTO
  );


  estado.questoes =
    [];


  verificarAndamento();


  mostrarSecao(
    "inicio"
  );

}


/* =========================================================
   SEÇÕES
========================================================= */

function mostrarSecao(
  nome
) {

  document
    .querySelectorAll(
      ".app-section"
    )
    .forEach(
      section => {

        section.classList.remove(
          "active"
        );

      }
    );


  document
    .querySelectorAll(
      ".nav-button"
    )
    .forEach(
      button => {

        button.classList.remove(
          "active"
        );

      }
    );


  const mapa = {

    inicio:
      "sectionInicio",

    simulado:
      "sectionSimulado",

    resultado:
      "sectionResultado",

    historico:
      "sectionHistorico",

    ranking:
      "sectionRanking",

    desempenho:
      "sectionDesempenho"

  };


  const secao =
    $(
      mapa[nome]
    );


  if (
    secao
  ) {

    secao.classList.add(
      "active"
    );

  }


  const nav =
    document.querySelector(
      `.nav-button[data-section="${nome}"]`
    );


  if (
    nav
  ) {

    nav.classList.add(
      "active"
    );

  }


  if (
    $("topTimer")
  ) {

    $("topTimer")
      .classList
      .toggle(
        "hidden",
        nome !==
          "simulado"
      );

  }


  if (
    nome ===
    "inicio"
  ) {

    atualizarInicio();

    verificarAndamento();

    renderizarHomeRanking();

  }


  if (
    nome ===
    "historico"
  ) {

    renderizarHistorico();

  }


  if (
    nome ===
    "ranking"
  ) {

    renderizarRanking();

  }


  if (
    nome ===
    "desempenho"
  ) {

    renderizarDesempenho();

  }


  window.scrollTo(
    {
      top: 0,
      behavior: "smooth"
    }
  );

}


/* =========================================================
   REFERÊNCIA A TEXTO/IMAGEM
========================================================= */

function precisaConsultarPagina(
  q
) {

  const imagem =
    getImagem(q);

  if (!imagem) {
    return false;
  }

  const texto =
    normalizar(
      getEnunciado(q)
    );

  const padroes = [
    /(^|\s)paragrafo(\s|$)/,
    /(^|\s)texto(\s|$)/,
    /(^|\s)trecho(\s|$)/,
    /(^|\s)destacad[oa](\s|$)/,
    /(^|\s)destaque(\s|$)/,
    /(^|\s)sublinhad[oa](\s|$)/,
    /(^|\s)grifado(\s|$)/,
    /(^|\s)figura(\s|$)/,
    /(^|\s)imagem(\s|$)/,
    /(^|\s)grafico(\s|$)/,
    /(^|\s)tabela(\s|$)/,
    /(^|\s)charge(\s|$)/,
    /(^|\s)tirinha(\s|$)/,
    /(^|\s)mapa(\s|$)/,
    /(^|\s)acima(\s|$)/,
    /(^|\s)abaixo(\s|$)/
  ];

  return padroes.some(
    padrao =>
      padrao.test(
        texto
      )
  );

}


/* =========================================================
   RENDERIZAR QUESTÃO
========================================================= */

function renderizarQuestao() {

  const q =
    estado.questoes[
      estado.indice
    ];


  if (!q) {

    return;

  }


  marcarVista(
    q
  );


  const atual =
    estado.indice +
    1;


  $("quizNumero")
    .textContent =
    `Questão ${atual} de ${estado.questoes.length}`;


  $("quizMateria")
    .textContent =
    nomeMateria(
      q
    );


  $("questaoProva")
    .textContent =
    getProva(q);


  $("questaoAno")
    .textContent =
    getAno(q)
      ?
      `Ano: ${getAno(q)}`
      :
      "";


  $("questaoOriginal")
    .textContent =
    getNumeroOriginal(q)
      ?
      `Questão original: ${getNumeroOriginal(q)}`
      :
      "";


  const peso =
    pesoQuestao(q);


  $("questaoPeso")
    .textContent =
    `${peso} ${peso === 1 ? "ponto" : "pontos"}`;


  const apoio =
    getTextoApoio(q);


  if (
    apoio
  ) {

    $("textoApoio")
      .innerHTML =
      apoio;

    $("textoApoio")
      .classList
      .remove(
        "hidden"
      );

  } else {

    $("textoApoio")
      .innerHTML =
      "";

    $("textoApoio")
      .classList
      .add(
        "hidden"
      );

  }


  $("questaoEnunciado")
    .innerHTML =
    getEnunciado(q);


  const referencia =
    precisaConsultarPagina(
      q
    );


  $("referenciaAviso")
    .classList
    .toggle(
      "hidden",
      !referencia
    );


  renderizarPaginaOriginal(
    q
  );


  renderizarAlternativas(
    q
  );


  renderizarMapa();


  atualizarContadores();


  atualizarBotaoRevisao();


  $("btnAnterior")
    .disabled =
    estado.indice ===
    0;


  $("btnProxima")
    .disabled =
    estado.indice >=
    estado.questoes.length -
    1;


  salvarAndamento();

}


/* =========================================================
   PÁGINA ORIGINAL
========================================================= */

function renderizarPaginaOriginal(
  q
) {

  const container =
    $("paginaOriginalContainer");


  const imagem =
    getImagem(q);


  if (
    !imagem
  ) {

    container.innerHTML = "";
    container.classList.add("hidden");
    return;

  }

  container.classList.remove("hidden");


  container.innerHTML =
    `
      <div class="original-page-toolbar">

        <span>
          Página original da prova
        </span>

        <button
          id="btnAmpliarPagina"
          class="button secondary"
          type="button"
        >
          Ampliar
        </button>

      </div>

      <img
        id="imagemQuestao"
        alt="Página original da questão"
        loading="lazy"
      >
    `;


  const img =
    $("imagemQuestao");


  const src =
    resolverCaminhoImagem(
      imagem
    );


  img.src =
    src;


  img.addEventListener(
    "click",
    () =>
      abrirImagem(
        imagem
      )
  );


  $("btnAmpliarPagina")
    ?.addEventListener(
      "click",
      () =>
        abrirImagem(
          imagem
        )
    );


  img.onerror =
    () => {

      container.innerHTML =
        `
          <div class="original-page-toolbar">

            <span>
              Página original da prova
            </span>

          </div>

          <div class="page-error">

            A página original não pôde ser carregada.

            <code>
              ${imagem}
            </code>

          </div>
        `;

      console.error(
        "Imagem não encontrada:",
        src
      );

    };

}


/* =========================================================
   CAMINHO DA IMAGEM
========================================================= */

function resolverCaminhoImagem(
  imagem
) {

  const caminho =
    String(
      imagem
    ).replace(
      /\\/g,
      "/"
    );


  try {

    return new URL(
      caminho,
      window.location.href
    ).href;

  } catch (
    erro
  ) {

    return caminho;

  }

}


/* =========================================================
   ALTERNATIVAS
========================================================= */

function renderizarAlternativas(
  q
) {

  const container =
    $("alternativasContainer");


  container.innerHTML =
    "";


  const alternativas =
    getAlternativas(q);


  const respostaAtual =
    estado.respostas[
      estado.indice
    ];


  Object.entries(
    alternativas
  )
    .forEach(
      (
        [
          letra,
          texto
        ]
      ) => {

        const button =
          document.createElement(
            "button"
          );


        button.type =
          "button";


        button.className =
          "answer";


        if (
          respostaAtual ===
          letra
        ) {

          button.classList.add(
            "selected"
          );

        }


        const letter =
          document.createElement(
            "span"
          );


        letter.className =
          "answer-letter";


        letter.textContent =
          letra;


        const content =
          document.createElement(
            "span"
          );


        content.className =
          "answer-content";


        content.innerHTML =
          texto;


        button.appendChild(
          letter
        );


        button.appendChild(
          content
        );


        button.addEventListener(
          "click",
          () => {

            selecionarResposta(
              letra
            );

          }
        );


        container.appendChild(
          button
        );

      }
    );

}


/* =========================================================
   SELECIONAR RESPOSTA
========================================================= */

function selecionarResposta(
  letra
) {

  estado.respostas[
    estado.indice
  ] =
    letra;


  renderizarAlternativas(
    estado.questoes[
      estado.indice
    ]
  );


  atualizarContadores();


  renderizarMapa();


  salvarAndamento();

}


/* =========================================================
   CONTADORES
========================================================= */

function numeroRespondidas() {

  return Object.values(
    estado.respostas
  )
    .filter(
      Boolean
    )
    .length;

}


function atualizarContadores() {

  const respondidas =
    numeroRespondidas();


  $("quizRespondidas")
    .textContent =
    `${respondidas}/${estado.questoes.length}`;


  const percentual =
    estado.questoes.length
      ?
      (
        respondidas /
        estado.questoes.length
      ) *
      100
      :
      0;


  $("progressBar")
    .style.width =
    `${percentual}%`;

}


/* =========================================================
   MAPA
========================================================= */

function renderizarMapa() {

  const container =
    $("questionMap");


  container.innerHTML =
    "";


  estado.questoes
    .forEach(
      (
        q,
        indice
      ) => {

        const button =
          document.createElement(
            "button"
          );


        button.type =
          "button";


        button.className =
          "question-map-button";


        button.textContent =
          indice + 1;


        if (
          indice ===
          estado.indice
        ) {

          button.classList.add(
            "current"
          );

        }


        if (
          estado.respostas[
            indice
          ]
        ) {

          button.classList.add(
            "answered"
          );

        }


        if (
          estado.revisao.includes(
            indice
          )
        ) {

          button.classList.add(
            "review"
          );

        }


        button.addEventListener(
          "click",
          () => {

            estado.indice =
              indice;

            renderizarQuestao();

            window.scrollTo(
              {
                top: 0,
                behavior: "smooth"
              }
            );

          }
        );


        container.appendChild(
          button
        );

      }
    );

}


/* =========================================================
   ANTERIOR / PRÓXIMA
========================================================= */

function anterior() {

  if (
    estado.indice >
    0
  ) {

    estado.indice--;

    renderizarQuestao();

  }

}


function proxima() {

  if (
    estado.indice <
    estado.questoes.length -
    1
  ) {

    estado.indice++;

    renderizarQuestao();

  }

}


/* =========================================================
   REVISÃO
========================================================= */

function alternarRevisao() {

  const indice =
    estado.indice;


  const posicao =
    estado.revisao
      .indexOf(
        indice
      );


  if (
    posicao >=
    0
  ) {

    estado.revisao
      .splice(
        posicao,
        1
      );

  } else {

    estado.revisao
      .push(
        indice
      );

  }


  atualizarBotaoRevisao();


  renderizarMapa();


  salvarAndamento();

}


function atualizarBotaoRevisao() {

  const marcada =
    estado.revisao
      .includes(
        estado.indice
      );


  const button =
    $("btnRevisao");


  button.classList.toggle(
    "marked",
    marcada
  );


  button.textContent =
    marcada
      ?
      "★ Marcada para revisão"
      :
      "☆ Marcar para revisão";

}


/* =========================================================
   CÁLCULO DO RESULTADO
========================================================= */

function calcularResultado() {

  let acertos = 0;

  let erros = 0;

  let brancas = 0;

  let pontos = 0;


  const materias =
    {};


  estado.questoes
    .forEach(
      (
        q,
        indice
      ) => {

        const nome =
          nomeMateria(q);


        const peso =
          pesoQuestao(q);


        const resposta =
          estado.respostas[
            indice
          ];


        const correta =
          getResposta(q);


        if (
          !materias[nome]
        ) {

          materias[nome] =
            {

              total: 0,

              respondidas: 0,

              acertos: 0,

              erros: 0,

              brancas: 0,

              pontos: 0,

              pontosPossiveis: 0

            };

        }


        const materia =
          materias[nome];


        materia.total++;

        materia.pontosPossiveis +=
          peso;


        if (
          !resposta
        ) {

          brancas++;

          materia.brancas++;

          return;

        }


        materia.respondidas++;


        if (
          resposta ===
          correta
        ) {

          acertos++;

          pontos +=
            peso;

          materia.acertos++;

          materia.pontos +=
            peso;

          removerErro(
            q
          );

        } else {

          erros++;

          materia.erros++;

          marcarErro(
            q
          );

        }

      }
    );


  return {

    acertos,

    erros,

    brancas,

    pontos,

    percentual:
      Math.round(
        (
          pontos /
          CONFIG.TOTAL_PONTOS
        ) *
        100
      ),

    materias,

    tempo:
      tempoUtilizado()

  };

}


/* =========================================================
   FINALIZAR
========================================================= */

function finalizarSimulado(
  automatico = false
) {

  if (
    estado.finalizado
  ) {

    return;

  }


  const respondidas =
    numeroRespondidas();


  if (
    !automatico &&
    respondidas <
    estado.questoes.length
  ) {

    const faltam =
      estado.questoes.length -
      respondidas;


    const confirmar =
      confirm(
        `Você ainda possui ${faltam} questão(ões) em branco. Deseja finalizar mesmo assim?`
      );


    if (
      !confirmar
    ) {

      return;

    }

  }


  pararTimer();


  const resultado =
    calcularResultado();


  estado.finalizado =
    true;


  salvarHistorico(
    resultado
  );


  localStorage.removeItem(
    STORAGE.ANDAMENTO
  );


  renderizarResultado(
    resultado
  );


  mostrarSecao(
    "resultado"
  );

}


/* =========================================================
   HISTÓRICO
========================================================= */

function salvarHistorico(
  resultado
) {

  const historico =
    storageGet(
      STORAGE.HISTORICO,
      []
    );


  const tentativa =
    {

      id:
        Date.now(),

      data:
        new Date()
          .toISOString(),

      nome:
        estado.nome,

      modo:
        estado.modo,

      pontos:
        resultado.pontos,

      percentual:
        resultado.percentual,

      acertos:
        resultado.acertos,

      erros:
        resultado.erros,

      brancas:
        resultado.brancas,

      tempo:
        resultado.tempo,

      materias:
        resultado.materias

    };


  historico.push(
    tentativa
  );


  storageSet(
    STORAGE.HISTORICO,
    historico
  );

}


/* =========================================================
   RESULTADO
========================================================= */

function renderizarResultado(
  resultado
) {

  $("resultadoNome")
    .textContent =
    `${estado.nome}, seu resultado`;


  $("resultadoPontos")
    .textContent =
    resultado.pontos;


  $("resultadoPercentual")
    .textContent =
    `${resultado.percentual}%`;


  $("resultadoAcertos")
    .textContent =
    resultado.acertos;


  $("resultadoErros")
    .textContent =
    resultado.erros;


  $("resultadoBrancas")
    .textContent =
    resultado.brancas;


  $("resultadoTempo")
    .textContent =
    formatarTempo(
      resultado.tempo
    );


  let mensagem =
    "";


  if (
    resultado.percentual >=
    90
  ) {

    mensagem =
      "Excelente desempenho.";

  } else if (
    resultado.percentual >=
    75
  ) {

    mensagem =
      "Bom desempenho. Continue revisando os pontos mais fracos.";

  } else if (
    resultado.percentual >=
    60
  ) {

    mensagem =
      "Você está evoluindo. Revise os erros antes da próxima tentativa.";

  } else {

    mensagem =
      "Use a correção para identificar os conteúdos que precisam de mais revisão.";

  }


  $("resultadoMensagem")
    .textContent =
    mensagem;


  renderizarResultadoMaterias(
    resultado.materias
  );


  $("correcaoCard")
    .classList
    .add(
      "hidden"
    );

}


/* =========================================================
   RESULTADO POR MATÉRIA
========================================================= */

function renderizarResultadoMaterias(
  materias
) {

  const container =
    $("resultadoMaterias");


  container.innerHTML =
    "";


  Object.entries(
    materias
  )
    .forEach(
      (
        [
          nome,
          dados
        ]
      ) => {

        const percentual =
          dados.total
            ?
            Math.round(
              (
                dados.acertos /
                dados.total
              ) *
              100
            )
            :
            0;


        const item =
          document.createElement(
            "div"
          );


        item.className =
          "subject-result";


        item.innerHTML =
          `
            <div class="subject-result-head">

              <strong>
                ${nome}
              </strong>

              <span>
                ${dados.acertos}/${dados.total}
                •
                ${dados.pontos}/${dados.pontosPossiveis} pontos
              </span>

            </div>

            <div class="subject-bar">

              <div
                class="subject-bar-fill"
                style="width:${percentual}%"
              >
              </div>

            </div>
          `;


        container.appendChild(
          item
        );

      }
    );

}


/* =========================================================
   EXPLICAÇÃO
========================================================= */

function explicacaoPadrao(
  q
) {

  const correta =
    getResposta(q);


  const alternativas =
    getAlternativas(q);


  const textoCorreto =
    alternativas[
      correta
    ] ||
    "";


  return (
    `A alternativa correta é ${correta}. ` +
    `${textoCorreto}`
  );

}


/* =========================================================
   CÁLCULO ARMADO
========================================================= */

function gerarCalculoArmado(
  q
) {

  const cadastrado =
    getCalculo(q);


  if (
    cadastrado
  ) {

    return cadastrado;

  }


  if (
    categoriaQuestao(q) !==
    "raciocinio"
  ) {

    return "";

  }


  const explicacao =
    getExplicacao(q);


  if (
    explicacao
  ) {

    return (
      "RESOLUÇÃO / CÁLCULO:\n\n" +
      explicacao
    );

  }


  return (
    "CÁLCULO:\n\n" +
    "O banco desta questão não possui o cálculo passo a passo cadastrado.\n" +
    "Confira a explicação e a página original da prova."
  );

}


/* =========================================================
   CORREÇÃO COMPLETA
========================================================= */

function renderizarCorrecao() {

  const container =
    $("correcaoLista");


  container.innerHTML =
    "";


  estado.questoes
    .forEach(
      (
        q,
        indice
      ) => {

        const usuario =
          estado.respostas[
            indice
          ];


        const correta =
          getResposta(q);


        const alternativas =
          getAlternativas(q);


        const peso =
          pesoQuestao(q);


        let classe =
          "blank";


        let status =
          "Em branco";


        let pontos =
          0;


        if (
          usuario ===
          correta
        ) {

          classe =
            "correct";

          status =
            "✓ Acertou";

          pontos =
            peso;

        } else if (
          usuario
        ) {

          classe =
            "incorrect";

          status =
            "✕ Errou";

        }


        const explicacao =
          getExplicacao(q) ||
          explicacaoPadrao(q);


        const calculo =
          gerarCalculoArmado(q);


        const item =
          document.createElement(
            "div"
          );


        item.className =
          "review-item";


        item.innerHTML =
          `
            <div class="review-top">

              <span
                class="review-status ${classe}"
              >
                ${status}
              </span>

              <span class="review-points">
                ${pontos}/${peso}
                ${peso === 1 ? "ponto" : "pontos"}
              </span>

            </div>


            <strong>
              Questão ${indice + 1}
              •
              ${nomeMateria(q)}
            </strong>


            <div
              class="review-question-text"
            >
            </div>


            <div
              class="review-answer-box"
            >

              <p>

                <strong>
                  Sua resposta:
                </strong>

                <span
                  class="review-user-answer"
                >
                </span>

              </p>


              <p>

                <strong>
                  Resposta correta:
                </strong>

                <span
                  class="review-correct-answer"
                >
                </span>

              </p>

            </div>


            <div class="explanation">

              <h5>
                Explicação
              </h5>

              <div
                class="explanation-content"
              >
              </div>

              ${
                calculo
                  ?
                  `
                    <div
                      class="calculation-box"
                    ></div>
                  `
                  :
                  ""
              }

            </div>


            ${
              getImagem(q)
                ?
                `
                  <button
                    type="button"
                    class="button secondary review-page-button"
                    style="margin-top:12px"
                  >
                    Ver página original
                  </button>
                `
                :
                ""
            }
          `;


        item
          .querySelector(
            ".review-question-text"
          )
          .innerHTML =
          getEnunciado(q);


        const respostaUsuario =
          item.querySelector(
            ".review-user-answer"
          );


        if (
          usuario
        ) {

          respostaUsuario
            .innerHTML =
            `${usuario} — ${alternativas[usuario] || ""}`;

        } else {

          respostaUsuario
            .textContent =
            "Não respondida";

        }


        item
          .querySelector(
            ".review-correct-answer"
          )
          .innerHTML =
          `${correta} — ${alternativas[correta] || ""}`;


        item
          .querySelector(
            ".explanation-content"
          )
          .innerHTML =
          explicacao;


        const calculoBox =
          item.querySelector(
            ".calculation-box"
          );


        if (
          calculoBox
        ) {

          calculoBox.textContent =
            calculo;

        }


        item
          .querySelector(
            ".review-page-button"
          )
          ?.addEventListener(
            "click",
            () => {

              abrirImagem(
                getImagem(q)
              );

            }
          );


        container.appendChild(
          item
        );

      }
    );


  $("correcaoCard")
    .classList
    .remove(
      "hidden"
    );


  $("correcaoCard")
    .scrollIntoView(
      {
        behavior: "smooth",
        block: "start"
      }
    );

}


/* =========================================================
   MODAL
========================================================= */

function abrirImagem(
  imagem
) {

  if (
    !imagem
  ) {

    return;

  }


  $("modalImage")
    .src =
    resolverCaminhoImagem(
      imagem
    );


  $("imageModal")
    .classList
    .remove(
      "hidden"
    );


  document.body
    .style
    .overflow =
    "hidden";

}


function fecharImagem() {

  $("imageModal")
    .classList
    .add(
      "hidden"
    );


  $("modalImage")
    .src =
    "";


  document.body
    .style
    .overflow =
    "";

}


/* =========================================================
   HISTÓRICO ORDENADO POR DATA
========================================================= */

function historicoPorData() {

  return storageGet(
    STORAGE.HISTORICO,
    []
  )
    .slice()
    .sort(
      (
        a,
        b
      ) =>
        new Date(
          b.data
        ) -
        new Date(
          a.data
        )
    );

}


/* =========================================================
   RANKING ORDENADO POR RESULTADO
========================================================= */

function rankingOrdenado() {

  return storageGet(
    STORAGE.HISTORICO,
    []
  )
    .slice()
    .sort(
      (
        a,
        b
      ) => {

        if (
          b.pontos !==
          a.pontos
        ) {

          return (
            b.pontos -
            a.pontos
          );

        }


        if (
          b.acertos !==
          a.acertos
        ) {

          return (
            b.acertos -
            a.acertos
          );

        }


        if (
          a.tempo !==
          b.tempo
        ) {

          return (
            a.tempo -
            b.tempo
          );

        }


        return (
          new Date(
            b.data
          ) -
          new Date(
            a.data
          )
        );

      }
    );

}


/* =========================================================
   HISTÓRICO
========================================================= */

function renderizarHistorico() {

  const historico =
    historicoPorData();


  const total =
    historico.length;


  const media =
    total
      ?
      historico.reduce(
        (
          soma,
          item
        ) =>
          soma +
          item.pontos,
        0
      ) /
      total
      :
      0;


  const melhor =
    total
      ?
      Math.max(
        ...historico.map(
          item =>
            item.pontos
        )
      )
      :
      0;


  const ultima =
    total
      ?
      historico[0].pontos
      :
      0;


  $("historicoTotal")
    .textContent =
    total;


  $("historicoMedia")
    .textContent =
    `${media.toFixed(1)}/50`;


  $("historicoMelhor")
    .textContent =
    `${melhor}/50`;


  $("historicoUltima")
    .textContent =
    `${ultima}/50`;


  const container =
    $("historicoLista");


  container.innerHTML =
    "";


  if (
    !historico.length
  ) {

    container.innerHTML =
      `
        <div class="empty">

          Nenhuma tentativa registrada.

        </div>
      `;

    return;

  }


  historico.forEach(
    (
      item,
      indice
    ) => {

      const data =
        new Date(
          item.data
        );


      const linha =
        document.createElement(
          "div"
        );


      linha.className =
        "history-item";


      linha.innerHTML =
        `
          <div class="history-position">
            ${indice + 1}
          </div>

          <div class="history-info">

            <strong>
              ${item.nome || "Candidato"}
            </strong>

            <span>
              ${data.toLocaleDateString("pt-BR")}
              às
              ${data.toLocaleTimeString(
                "pt-BR",
                {
                  hour: "2-digit",
                  minute: "2-digit"
                }
              )}
              •
              ${item.acertos} acertos
              •
              ${item.erros} erros
              •
              ${item.brancas} em branco
            </span>

          </div>

          <div class="history-score">

            <strong>
              ${item.pontos}/50
            </strong>

            <span>
              ${item.percentual}%
              •
              ${formatarTempo(item.tempo)}
            </span>

          </div>
        `;


      container.appendChild(
        linha
      );

    }
  );

}


/* =========================================================
   RANKING
========================================================= */

function criarRankingHTML(
  limite = null
) {

  let ranking =
    rankingOrdenado();


  if (
    limite
  ) {

    ranking =
      ranking.slice(
        0,
        limite
      );

  }


  if (
    !ranking.length
  ) {

    return `
      <div class="empty">
        O ranking será atualizado após a primeira tentativa.
      </div>
    `;

  }


  return ranking
    .map(
      (
        item,
        indice
      ) => {

        const data =
          new Date(
            item.data
          );


        return `
          <div class="ranking-item">

            <div class="ranking-position">
              ${indice + 1}º
            </div>

            <div class="ranking-info">

              <strong>
                ${item.nome || "Candidato"}
              </strong>

              <span>
                ${item.acertos} acertos
                •
                ${formatarTempo(item.tempo)}
                •
                ${data.toLocaleDateString("pt-BR")}
              </span>

            </div>

            <div class="ranking-score">

              <strong>
                ${item.pontos}/50
              </strong>

              <span>
                ${item.percentual}%
              </span>

            </div>

          </div>
        `;

      }
    )
    .join(
      ""
    );

}


function renderizarRanking() {

  $("rankingLista")
    .innerHTML =
    criarRankingHTML();

}


function renderizarHomeRanking() {

  $("homeRanking")
    .innerHTML =
    criarRankingHTML(
      5
    );

}


/* =========================================================
   INÍCIO
========================================================= */

function atualizarInicio() {

  const historico =
    storageGet(
      STORAGE.HISTORICO,
      []
    );


  const banco =
    bancoValido();


  const vistas =
    getVistas();


  const total =
    historico.length;


  const media =
    total
      ?
      historico.reduce(
        (
          soma,
          item
        ) =>
          soma +
          item.pontos,
        0
      ) /
      total
      :
      0;


  const melhor =
    total
      ?
      Math.max(
        ...historico.map(
          item =>
            item.pontos
        )
      )
      :
      0;


  $("homeBancoTotal")
    .textContent =
    banco.length;


  $("homeTotalSimulados")
    .textContent =
    total;


  $("homeQuestoesVistas")
    .textContent =
    vistas.length;


  $("homeMedia")
    .textContent =
    `${media.toFixed(1)}/50`;


  $("homeMelhor")
    .textContent =
    `${melhor}/50`;

}


/* =========================================================
   DESEMPENHO
========================================================= */

function renderizarDesempenho() {

  const historico =
    storageGet(
      STORAGE.HISTORICO,
      []
    );


  const vistas =
    getVistas();


  const erros =
    getErros();


  const banco =
    bancoValido();


  let respondidas =
    0;


  let acertos =
    0;


  const materias =
    {};


  historico.forEach(
    tentativa => {

      respondidas +=
        tentativa.acertos +
        tentativa.erros;


      acertos +=
        tentativa.acertos;


      Object.entries(
        tentativa.materias ||
        {}
      )
        .forEach(
          (
            [
              nome,
              dados
            ]
          ) => {

            if (
              !materias[nome]
            ) {

              materias[nome] =
                {

                  total: 0,

                  acertos: 0

                };

            }


            materias[nome]
              .total +=
              dados.total;


            materias[nome]
              .acertos +=
              dados.acertos;

          }
        );

    }
  );


  const taxa =
    respondidas
      ?
      Math.round(
        (
          acertos /
          respondidas
        ) *
        100
      )
      :
      0;


  $("desempenhoVistas")
    .textContent =
    vistas.length;


  $("desempenhoNaoVistas")
    .textContent =
    Math.max(
      0,
      banco.length -
      vistas.length
    );


  $("desempenhoTaxa")
    .textContent =
    `${taxa}%`;


  $("desempenhoErros")
    .textContent =
    erros.length;


  renderizarDesempenhoMaterias(
    materias
  );


  renderizarGrafico(
    historico
  );

}


/* =========================================================
   DESEMPENHO POR MATÉRIA
========================================================= */

function renderizarDesempenhoMaterias(
  materias
) {

  const container =
    $("desempenhoMaterias");


  container.innerHTML =
    "";


  if (
    !Object.keys(
      materias
    ).length
  ) {

    container.innerHTML =
      `
        <div class="empty">
          Faça um simulado para gerar as estatísticas.
        </div>
      `;

    return;

  }


  Object.entries(
    materias
  )
    .forEach(
      (
        [
          nome,
          dados
        ]
      ) => {

        const percentual =
          dados.total
            ?
            Math.round(
              (
                dados.acertos /
                dados.total
              ) *
              100
            )
            :
            0;


        const item =
          document.createElement(
            "div"
          );


        item.className =
          "subject-result";


        item.innerHTML =
          `
            <div class="subject-result-head">

              <strong>
                ${nome}
              </strong>

              <span>
                ${dados.acertos}/${dados.total}
                •
                ${percentual}%
              </span>

            </div>

            <div class="subject-bar">

              <div
                class="subject-bar-fill"
                style="width:${percentual}%"
              >
              </div>

            </div>
          `;


        container.appendChild(
          item
        );

      }
    );

}


/* =========================================================
   GRÁFICO
========================================================= */

function renderizarGrafico(
  historico
) {

  const container =
    $("graficoHistorico");


  container.innerHTML =
    "";


  const dados =
    historico
      .slice(
        -12
      );


  if (
    !dados.length
  ) {

    container.innerHTML =
      `
        <div class="empty">
          Nenhum resultado disponível.
        </div>
      `;

    return;

  }


  dados.forEach(
    (
      item,
      indice
    ) => {

      const coluna =
        document.createElement(
          "div"
        );


      coluna.className =
        "chart-column";


      const altura =
        Math.max(
          5,
          (
            item.pontos /
            CONFIG.TOTAL_PONTOS
          ) *
          170
        );


      coluna.innerHTML =
        `
          <strong>
            ${item.pontos}
          </strong>

          <div
            class="chart-bar"
            style="height:${altura}px"
          >
          </div>

          <span>
            ${indice + 1}
          </span>
        `;


      container.appendChild(
        coluna
      );

    }
  );

}


/* =========================================================
   LIMPAR HISTÓRICO
========================================================= */

function limparHistorico() {

  const confirmar =
    confirm(
      "Deseja apagar todo o histórico, ranking, questões vistas e questões erradas?"
    );


  if (
    !confirmar
  ) {

    return;

  }


  localStorage.removeItem(
    STORAGE.HISTORICO
  );


  localStorage.removeItem(
    STORAGE.VISTAS
  );


  localStorage.removeItem(
    STORAGE.ERROS
  );


  atualizarInicio();


  renderizarHistorico();


  renderizarRanking();


  renderizarHomeRanking();


  renderizarDesempenho();

}


/* =========================================================
   NOVO SIMULADO
========================================================= */

function novoSimulado() {

  pararTimer();


  estado = {

    nome:
      localStorage.getItem(
        STORAGE.NOME
      ) ||
      "",

    modo:
      "naoVistas",

    questoes: [],

    respostas: {},

    revisao: [],

    indice: 0,

    inicio: null,

    limite: null,

    finalizado: false

  };


  if (
    $("inputNome")
  ) {

    $("inputNome")
      .value =
      estado.nome;

  }


  mostrarSecao(
    "inicio"
  );

}


/* =========================================================
   TEMA
========================================================= */

function carregarTema() {

  const tema =
    localStorage.getItem(
      STORAGE.TEMA
    );


  if (
    tema ===
    "dark"
  ) {

    document.body
      .classList
      .add(
        "dark"
      );

  }


  atualizarIconeTema();

}


function alternarTema() {

  document.body
    .classList
    .toggle(
      "dark"
    );


  const dark =
    document.body
      .classList
      .contains(
        "dark"
      );


  localStorage.setItem(
    STORAGE.TEMA,
    dark
      ?
      "dark"
      :
      "light"
  );


  atualizarIconeTema();

}


function atualizarIconeTema() {

  if (
    !$("btnTema")
  ) {

    return;

  }


  $("btnTema")
    .textContent =
    document.body
      .classList
      .contains(
        "dark"
      )
      ?
      "☀"
      :
      "☾";

}


/* =========================================================
   EVENTOS
========================================================= */

function configurarEventos() {

  $("btnIniciar")
    ?.addEventListener(
      "click",
      iniciarSimulado
    );


  $("btnContinuar")
    ?.addEventListener(
      "click",
      continuarSimulado
    );


  $("btnDescartar")
    ?.addEventListener(
      "click",
      descartarSimulado
    );


  $("btnAnterior")
    ?.addEventListener(
      "click",
      anterior
    );


  $("btnProxima")
    ?.addEventListener(
      "click",
      proxima
    );


  $("btnRevisao")
    ?.addEventListener(
      "click",
      alternarRevisao
    );


  $("btnFinalizar")
    ?.addEventListener(
      "click",
      () =>
        finalizarSimulado(
          false
        )
    );


  $("btnVerCorrecao")
    ?.addEventListener(
      "click",
      renderizarCorrecao
    );


  $("btnNovoSimulado")
    ?.addEventListener(
      "click",
      novoSimulado
    );


  $("btnLimparHistorico")
    ?.addEventListener(
      "click",
      limparHistorico
    );


  $("btnTema")
    ?.addEventListener(
      "click",
      alternarTema
    );


  $("btnFecharImagem")
    ?.addEventListener(
      "click",
      fecharImagem
    );


  $("modalBackdrop")
    ?.addEventListener(
      "click",
      fecharImagem
    );


  document
    .addEventListener(
      "keydown",
      evento => {

        if (
          evento.key ===
          "Escape"
        ) {

          fecharImagem();

        }

      }
    );


  document
    .querySelectorAll(
      ".nav-button"
    )
    .forEach(
      button => {

        button.addEventListener(
          "click",
          () => {

            const section =
              button.dataset
                .section;


            if (
              section ===
                "simulado" &&
              !estado.questoes.length
            ) {

              const andamento =
                storageGet(
                  STORAGE.ANDAMENTO,
                  null
                );


              if (
                andamento
              ) {

                continuarSimulado();

              }

              return;

            }


            mostrarSecao(
              section
            );

          }
        );

      }
    );


  window
    .addEventListener(
      "beforeunload",
      () => {

        salvarAndamento();

      }
    );

}


/* =========================================================
   INICIALIZAÇÃO
========================================================= */

function iniciarApp() {

  carregarTema();


  configurarEventos();


  const nome =
    localStorage.getItem(
      STORAGE.NOME
    );


  if (
    nome &&
    $("inputNome")
  ) {

    $("inputNome")
      .value =
      nome;

  }


  atualizarInicio();


  verificarAndamento();


  renderizarHomeRanking();


  renderizarHistorico();


  renderizarRanking();


  renderizarDesempenho();


  mostrarSecao(
    "inicio"
  );

}


/* =========================================================
   START
========================================================= */

document.addEventListener(
  "DOMContentLoaded",
  iniciarApp
);