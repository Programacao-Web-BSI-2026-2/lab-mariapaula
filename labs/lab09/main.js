import { ItemCompra, ControleOrcamento } from "./models.js";
import { ComprasApi } from "./api.js";

const api = new ComprasApi();
const orcamento = new ControleOrcamento(100);

let itens = [];

// Referências dos elementos do DOM
const inputNome = document.querySelector("#nome");
const inputPreco = document.querySelector("#preco");
const inputQuantidade = document.querySelector("#quantidade");
const inputCategoria = document.querySelector("#categoria");

const btnAdicionar = document.querySelector("#btn-adicionar");
const btnDesfazer = document.querySelector("#btn-desfazer");
const btnLimpar = document.querySelector("#btn-limpar");

const mensagemEl = document.querySelector("#mensagem");
const qtdItensEl = document.querySelector("#qtd-itens");
const totalEl = document.querySelector("#total");
const saldoEl = document.querySelector("#saldo");
const descontoEl = document.querySelector("#desconto");
const statusEl = document.querySelector("#status-orcamento");
const listaEl = document.querySelector("#lista");

// Controlar os botões durante as requisições
function bloquearBotoes(bloqueado) {
  btnAdicionar.disabled = bloqueado;
  btnDesfazer.disabled = bloqueado;
  btnLimpar.disabled = bloqueado;
}

// Atualizar a interface
function atualizarTela() {
  listaEl.textContent = "";

  for (const item of itens) {
    const li = document.createElement("li");
    li.textContent = item.formatarTexto();
    listaEl.appendChild(li);
  }

  const {
    quantidadeItens,
    total,
    saldo,
    estourado,
    valorComDesconto
  } = orcamento.calcularResumo(itens);

  qtdItensEl.textContent = quantidadeItens;
  totalEl.textContent = R$ ${total.toFixed(2)};
  saldoEl.textContent = R$ ${saldo.toFixed(2)};

  if (estourado) {
    statusEl.textContent = "Orçamento estourado!";
    statusEl.classList.add("alerta");
  } else {
    statusEl.textContent = "Dentro do orçamento";
    statusEl.classList.remove("alerta");
  }

  if (valorComDesconto !== null) {
    descontoEl.textContent =
      Desconto de 10% aplicado! Valor final: R$ ${valorComDesconto.toFixed(2)};
  } else {
    descontoEl.textContent = "";
  }
}

// Carregar os itens da API
async function carregarLista() {
  mensagemEl.textContent = "Carregando lista...";
  bloquearBotoes(true);

  try {
    const dados = await api.listar();

    itens = dados.map(dado => new ItemCompra(dado));

    atualizarTela();

    mensagemEl.textContent =
      itens.length === 0
        ? "Nenhum item na lista."
        : "Lista carregada com sucesso!";
  } catch (erro) {
    mensagemEl.textContent = erro.message;
  } finally {
    bloquearBotoes(false);
  }
}

// Adicionar item
btnAdicionar.addEventListener("click", async function () {
  const nome = inputNome.value.trim();
  const preco = Number(inputPreco.value);
  const quantidade = Number(inputQuantidade.value);
  const categoriaValor = inputCategoria.value.trim();

  // Validação com Guard Clauses
  if (nome === "") {
    mensagemEl.textContent = "Informe o nome do item.";
    inputNome.focus();
    return;
  }

  if (!Number.isFinite(preco) || preco <= 0) {
    mensagemEl.textContent =
      "Informe um preço válido maior que zero.";
    inputPreco.focus();
    return;
  }

  if (!Number.isFinite(quantidade) || quantidade < 1) {
    mensagemEl.textContent =
      "A quantidade deve ser no mínimo 1.";
    inputQuantidade.focus();
    return;
  }

  const payload = {
    nome,
    preco,
    quantidade,
    detalhes: categoriaValor
      ? { categoria: categoriaValor }
      : null
  };

  mensagemEl.textContent = "Salvando item...";
  bloquearBotoes(true);

  try {
    const itemCriado = await api.criar(payload);

    // Atualização imutável
    itens = [...itens, new ItemCompra(itemCriado)];

    atualizarTela();

    inputNome.value = "";
    inputPreco.value = "";
    inputQuantidade.value = "1";
    inputCategoria.value = "";

    inputNome.focus();

    mensagemEl.textContent =
      "Item cadastrado com sucesso!";
  } catch (erro) {
    mensagemEl.textContent =
      Erro ao salvar item: ${erro.message};
  } finally {
    bloquearBotoes(false);
  }
});

// Desfazer último item
btnDesfazer.addEventListener("click", function () {
  if (itens.length === 0) {
    mensagemEl.textContent = "A lista já está vazia.";
    return;
  }

  itens = itens.slice(0, -1);

  atualizarTela();

  mensagemEl.textContent =
    itens.length === 0
      ? "Nenhum item na lista."
      : "Último item removido!";
});

// Limpar toda a lista
btnLimpar.addEventListener("click", function () {
  itens = [];

  atualizarTela();

  mensagemEl.textContent = "Nenhum item na lista.";
});

// Inicialização
atualizarTela();
carregarLista();
