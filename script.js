// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-analytics.js";
import { getFirestore, collection, getDocs, doc, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBH0Ec-us8bsgtXATtkqcYfyBgx0R4zGy4",
  authDomain: "biocarocos.firebaseapp.com",
  projectId: "biocarocos",
  storageBucket: "biocarocos.firebasestorage.app",
  messagingSenderId: "102206744508",
  appId: "1:102206744508:web:77dbd5c7d59fc49f882db9",
  measurementId: "G-LSPLF7RGF7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);
const clientesRef = collection(db, "clientes");

const DIAS_SEMANA = ["seg", "ter", "qua", "qui", "sex"];

// Dados iniciais de exemplo (usados apenas na primeira abertura)
const dadosIniciais = [
  {
    id: 1,
    nome: "Cliente 01",
    endereco: "Rua Principal, 100",
    divida: 0,
    saldo: 0,
    semana: { seg: false, ter: false, qua: false, qui: false, sex: false },
    qtdKg: 0
  },
  {
    id: 2,
    nome: "Cliente 02",
    endereco: "Av. Central, 250",
    divida: 35,
    saldo: 55,
    semana: { seg: false, ter: false, qua: false, qui: true, sex: true },
    qtdKg: 0
  },
  {
    id: 3,
    nome: "Cliente 03",
    endereco: "Travessa Verde, 45",
    divida: 0,
    saldo: 25,
    semana: { seg: false, ter: true, qua: true, qui: false, sex: true },
    qtdKg: 0
  }
];

let clientes = [];
let clienteSelecionadoId = null;

// Elementos do DOM
const tabelaCorpo = document.getElementById("tabelaCorpo");

const modalAdicionar = document.getElementById("modalAdicionar");
const btnAbrirModalAdd = document.getElementById("btnAbrirModalAdd");
const btnCancelarAdd = document.getElementById("btnCancelarAdd");
const formAdicionarCliente = document.getElementById("formAdicionarCliente");
const inputNome = document.getElementById("inputNome");
const inputEndereco = document.getElementById("inputEndereco");

const modalOpcoesCliente = document.getElementById("modalOpcoesCliente");
const detalheNome = document.getElementById("detalheNome");
const detalheEndereco = document.getElementById("detalheEndereco");
const btnFecharOpcoes = document.getElementById("btnFecharOpcoes");
const btnSolicitarExclusao = document.getElementById("btnSolicitarExclusao");

const modalConfirmarExclusao = document.getElementById("modalConfirmarExclusao");
const nomeExclusao = document.getElementById("nomeExclusao");
const btnVoltarExclusao = document.getElementById("btnVoltarExclusao");
const btnSeguirExclusao = document.getElementById("btnSeguirExclusao");

// Persistência no Firebase Firestore
async function carregarClientes() {
  try {
    const querySnapshot = await getDocs(clientesRef);
    const listaNuvem = [];

    querySnapshot.forEach((documento) => {
      listaNuvem.push(documento.data());
    });

    if (listaNuvem.length === 0) {
      clientes = [...dadosIniciais];
      await salvarClientes();
    } else {
      clientes = listaNuvem;
    }

    renderizarTabela();
  } catch (erro) {
    console.error("Erro ao carregar do Firebase:", erro);
    clientes = [...dadosIniciais];
    renderizarTabela();
  }
}

async function salvarClientes() {
  try {
    for (const cliente of clientes) {
      const clienteDoc = doc(db, "clientes", String(cliente.id));
      await setDoc(clienteDoc, cliente);
    }
  } catch (erro) {
    console.error("Erro ao salvar no Firebase:", erro);
  }
}

// Formatação de moeda (R$)
function formatarMoeda(valor) {
  const numero = Number(valor) || 0;
  return numero.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

// Renderização da tabela
function renderizarTabela() {
  tabelaCorpo.innerHTML = "";

  if (clientes.length === 0) {
    const trVazia = document.createElement("tr");
    trVazia.className = "empty-row";
    trVazia.innerHTML = `<td colspan="9">Nenhum cliente cadastrado. Clique em "+ Adicionar Clientes" para começar.</td>`;
    tabelaCorpo.appendChild(trVazia);
    return;
  }

  const nomesDias = {
    seg: "Segunda",
    ter: "Terça",
    qua: "Quarta",
    qui: "Quinta",
    sex: "Sexta"
  };

  clientes.forEach((cliente) => {
    const tr = document.createElement("tr");

    // 1. Coluna Dívidas (vermelho #b81414, editável ao clicar)
    const tdDivida = document.createElement("td");
    tdDivida.className = "cell-valor valor-divida";
    tdDivida.title = "Clique para editar a dívida";
    tdDivida.textContent = formatarMoeda(cliente.divida);
    tdDivida.addEventListener("click", () => ativarEdicaoValor(tdDivida, cliente.id, "divida"));
    tr.appendChild(tdDivida);

    // 2. Coluna Clientes (clique abre opção de excluir cadastro)
    const tdCliente = document.createElement("td");
    tdCliente.className = "cell-cliente";
    tdCliente.title = "Clique para ver opções do cliente";

    const wrapperCliente = document.createElement("div");
    wrapperCliente.className = "cliente-info";
    wrapperCliente.innerHTML = `
      <svg class="cliente-avatar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <circle cx="12" cy="12" r="10"/>
        <circle cx="12" cy="9" r="3"/>
        <path d="M6.8 18.2C8 15.9 9.9 15 12 15s4 .9 5.2 3.2" stroke-linecap="round"/>
      </svg>
    `;
    const spanNome = document.createElement("span");
    spanNome.className = "cliente-nome";
    spanNome.textContent = cliente.nome;
    wrapperCliente.appendChild(spanNome);
    tdCliente.appendChild(wrapperCliente);

    tdCliente.addEventListener("click", () => abrirOpcoesCliente(cliente.id));
    tr.appendChild(tdCliente);

    // 3 a 7. Colunas da Semana (Seg a Sex — Sim verde / Não vermelho)
    DIAS_SEMANA.forEach((dia) => {
      const tdDia = document.createElement("td");
      tdDia.className = "cell-dia";
      tdDia.setAttribute("data-dia", `${nomesDias[dia]} (Recolhido)`);

      const marcado = Boolean(cliente.semana[dia]);

      const divSwitch = document.createElement("div");
      divSwitch.className = "semana-wrapper";

      const labelSwitch = document.createElement("label");
      labelSwitch.className = "switch";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = marcado;

      const spanSlider = document.createElement("span");
      spanSlider.className = "slider";

      labelSwitch.appendChild(checkbox);
      labelSwitch.appendChild(spanSlider);

      const spanTexto = document.createElement("span");
      spanTexto.className = `status-label ${marcado ? "status-sim" : "status-nao"}`;
      spanTexto.textContent = marcado ? "Sim" : "Não";

      checkbox.addEventListener("change", () => {
        cliente.semana[dia] = checkbox.checked;
        spanTexto.textContent = checkbox.checked ? "Sim" : "Não";
        spanTexto.className = `status-label ${checkbox.checked ? "status-sim" : "status-nao"}`;
        salvarClientes();
      });

      divSwitch.appendChild(labelSwitch);
      divSwitch.appendChild(spanTexto);
      tdDia.appendChild(divSwitch);
      tr.appendChild(tdDia);
    });
    // Coluna Qtd (kg) (editável ao clicar)
    const tdQtd = document.createElement("td");
    tdQtd.className = "cell-valor valor-qtd";
    tdQtd.title = "Clique para editar a quantidade (kg)";
    tdQtd.textContent = `${Number(cliente.qtdKg) || 0} kg`;
    tdQtd.addEventListener("click", () => ativarEdicaoQtd(tdQtd, cliente.id));
    tr.appendChild(tdQtd);
    
    // 8. Coluna Saldo (verde #084b24, editável ao clicar)
    const tdSaldo = document.createElement("td");
    tdSaldo.className = "cell-valor valor-saldo";
    tdSaldo.title = "Clique para editar o saldo";
    tdSaldo.textContent = formatarMoeda(cliente.saldo);
    tdSaldo.addEventListener("click", () => ativarEdicaoValor(tdSaldo, cliente.id, "saldo"));
    tr.appendChild(tdSaldo);

    tabelaCorpo.appendChild(tr);
  });
}

// Edição inline de Dívidas e Saldo
function ativarEdicaoValor(celula, clienteId, campo) {
  if (celula.querySelector("input")) return;

  const cliente = clientes.find((c) => c.id === clienteId);
  if (!cliente) return;

  const valorAtual = Number(cliente[campo]) || 0;
  celula.textContent = "";

  const input = document.createElement("input");
  input.type = "number";
  input.step = "0.01";
  input.min = "0";
  input.className = "input-inline";
  input.value = valorAtual.toFixed(2);

  celula.appendChild(input);
  input.focus();
  input.select();

  const finalizarEdicao = (salvar) => {
    if (salvar) {
      const novoValor = parseFloat(input.value.replace(",", "."));
      cliente[campo] = isNaN(novoValor) || novoValor < 0 ? 0 : novoValor;
      salvarClientes();
    }
    celula.textContent = formatarMoeda(cliente[campo]);
  };

  input.addEventListener("blur", () => finalizarEdicao(true));
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      input.blur();
    } else if (e.key === "Escape") {
      finalizarEdicao(false);
    }
  });
}
// Edição inline de Quantidade (kg)
function ativarEdicaoQtd(celula, clienteId) {
  if (celula.querySelector("input")) return;

  const cliente = clientes.find((c) => c.id === clienteId);
  if (!cliente) return;

  const valorAtual = Number(cliente.qtdKg) || 0;
  celula.textContent = "";

  const input = document.createElement("input");
  input.type = "number";
  input.step = "0.1";
  input.min = "0";
  input.className = "input-inline";
  input.value = valorAtual;

  celula.appendChild(input);
  input.focus();
  input.select();

  const finalizarEdicao = (salvar) => {
    if (salvar) {
      const novoValor = parseFloat(input.value.replace(",", "."));
      cliente.qtdKg = isNaN(novoValor) || novoValor < 0 ? 0 : novoValor;
      salvarClientes();
    }
    celula.textContent = `${Number(cliente.qtdKg) || 0} kg`;
  };

  input.addEventListener("blur", () => finalizarEdicao(true));
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      input.blur();
    } else if (e.key === "Escape") {
      finalizarEdicao(false);
    }
  });
}
// Fluxo: Adicionar Cliente
btnAbrirModalAdd.addEventListener("click", () => {
  formAdicionarCliente.reset();
  modalAdicionar.classList.remove("hidden");
  inputNome.focus();
});

btnCancelarAdd.addEventListener("click", () => {
  modalAdicionar.classList.add("hidden");
});

formAdicionarCliente.addEventListener("submit", (e) => {
  e.preventDefault();
  const nome = inputNome.value.trim();
  const endereco = inputEndereco.value.trim();

  if (!nome || !endereco) return;

  const novoCliente = {
    id: Date.now(),
    nome,
    endereco,
    divida: 0,
    saldo: 0,
    semana: { seg: false, ter: false, qua: false, qui: false, sex: false },
    qtdKg: 0
  };

  clientes.push(novoCliente);
  salvarClientes();
  renderizarTabela();
  modalAdicionar.classList.add("hidden");
});

// Fluxo: Opções e Exclusão de Cliente
function abrirOpcoesCliente(id) {
  const cliente = clientes.find((c) => c.id === id);
  if (!cliente) return;

  clienteSelecionadoId = id;
  detalheNome.textContent = cliente.nome;
  detalheEndereco.textContent = cliente.endereco;
  modalOpcoesCliente.classList.remove("hidden");
}

btnFecharOpcoes.addEventListener("click", () => {
  modalOpcoesCliente.classList.add("hidden");
  clienteSelecionadoId = null;
});

btnSolicitarExclusao.addEventListener("click", () => {
  const cliente = clientes.find((c) => c.id === clienteSelecionadoId);
  if (!cliente) return;

  modalOpcoesCliente.classList.add("hidden");
  nomeExclusao.textContent = cliente.nome;
  modalConfirmarExclusao.classList.remove("hidden");
});

btnVoltarExclusao.addEventListener("click", () => {
  modalConfirmarExclusao.classList.add("hidden");
  clienteSelecionadoId = null;
});

btnSeguirExclusao.addEventListener("click", async () => {
  if (clienteSelecionadoId !== null) {
    const idParaExcluir = String(clienteSelecionadoId);
    clientes = clientes.filter((c) => c.id !== clienteSelecionadoId);
    renderizarTabela();
    try {
      await deleteDoc(doc(db, "clientes", idParaExcluir));
    } catch (erro) {
      console.error("Erro ao excluir do Firebase:", erro);
    }
  }
  modalConfirmarExclusao.classList.add("hidden");
  clienteSelecionadoId = null;
});

// Inicialização
carregarClientes();
