"use strict";
// Classe que representa uma tarefa
class Tarefa {
    titulo;
    descricao;
    prioridade;
    dataCriacao;
    concluida;
    constructor(titulo, descricao, prioridade) {
        this.titulo = titulo;
        this.descricao = descricao;
        this.prioridade = prioridade;
        this.dataCriacao = new Date();
        this.concluida = false;
    }
    renderizar() {
        const card = document.createElement("div"); // Cria o elemento do card
        card.className = `task-card ${this.prioridade}`; // Adiciona task-card (do CSS) + prioridade. 
        card.style.cursor = "pointer";
        // Cria um container flex para organizar checkbox + texto + badge lado a lado
        const content = document.createElement("div");
        content.style.display = "flex";
        content.style.alignItems = "flex-start";
        content.style.gap = "12px";
        // Cria o checkbox 
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = this.concluida; // Marca ou desmarca o checkbox de acordo com o atributo "concluida"
        // Define o tamanho do checkbox
        checkbox.style.width = "22px";
        checkbox.style.height = "22px";
        checkbox.style.marginTop = "4px";
        // Cria um container para o texto (título + descrição + data)
        const textContainer = document.createElement("div");
        textContainer.style.flex = "1"; // Faz o container ocupar todo o espaço disponível
        // Cria o elemento do título da task
        const tituloElement = document.createElement("h3");
        tituloElement.className = "task-title";
        tituloElement.textContent = this.titulo;
        tituloElement.style.marginBottom = "4px";
        // Cria o elemento da descrição
        const descElement = document.createElement("p");
        descElement.className = "task-description";
        descElement.textContent = this.descricao || "Sem descrição"; // Mostra "Sem descrição" caso a terefa não tenha
        // Cria o elemento que mostra a data de criação
        const dateElement = document.createElement("small");
        dateElement.className = "task-date";
        // Faz a data aparecer em uma linha separada
        dateElement.style.display = "block";
        dateElement.style.marginTop = "8px";
        dateElement.style.fontSize = "0.8rem";
        dateElement.style.color = "#94a3b8";
        // Formata a data 
        const dataFormatada = this.dataCriacao.toLocaleString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
        dateElement.textContent = `Criada em: ${dataFormatada}`; // Coloca o texto formatado dentro do elemento da data
        textContainer.append(tituloElement, descElement, dateElement); // Adiciona título, descrição e data dentro do container de texto
        // Cria o badge colorido que mostra a prioridade (Leve, Moderada, etc)
        const badge = document.createElement("span");
        badge.className = "task-priority-badge";
        badge.textContent = this.prioridade;
        badge.style.marginLeft = "auto"; // Empurra o badge para a direita
        badge.style.alignSelf = "flex-start"; // Alinha o badge no topo
        // Monta o conteúdo do card: checkbox + texto + badge
        content.append(checkbox, textContainer, badge);
        card.appendChild(content); // Coloca o conteúdo dentro do card
        // Função que atualiza a aparência quando a tarefa está concluída
        const updateVisual = () => {
            if (this.concluida) {
                card.style.opacity = "0.6";
                tituloElement.style.textDecoration = "line-through";
            }
            else {
                card.style.opacity = "1";
                tituloElement.style.textDecoration = "none";
            }
        };
        // Quando o usuário clica no checkbox, atualiza o estado e aparência
        checkbox.addEventListener("change", () => {
            this.concluida = checkbox.checked;
            updateVisual();
        });
        // Permite clicar em qualquer lugar do card para marcar/desmarcar
        card.addEventListener("click", (event) => {
            // Não faz nada se clicar exatamente no checkbox (evita duplicacao)
            if (event.target !== checkbox) {
                checkbox.checked = !checkbox.checked;
                checkbox.dispatchEvent(new Event("change"));
            }
        });
        updateVisual();
        return card;
    }
}
// ====== VARIÁVEIS GLOBAIS ======
let tarefas = [];
const addBtn = document.getElementById("add-task-btn");
const modal = document.getElementById("task-modal");
const closeModalBtn = document.getElementById("close-modal");
const cancelModalBtn = document.getElementById("cancel-modal");
const modalForm = document.getElementById("modal-form");
const modalTitle = document.getElementById("modal-title");
const modalDesc = document.getElementById("modal-description");
const priorityOptions = document.querySelectorAll(".prio-option");
const taskList = document.getElementById("task-list");
// Variável que muda quando o usuário seleciona prioridade no modal
let prioridadeSelecionada = "Moderada";
// ====== FUNÇÕES ======
function atualizarDataAtual() {
    // Pega o elemento <span> que mostra a data pelo ID
    const dateElement = document.getElementById("current-date-text");
    const agora = new Date(); // Cria um objeto com a data e hora de agora
    // Formata a data e coloca no elemento
    dateElement.textContent = agora.toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
    });
}
// Renderiza todas as tarefas na tela (atualiza a lista)
function renderizarTarefas() {
    taskList.innerHTML = ""; // Limpa a lista antes de adicionar as tarefas
    // Se não tiver nenhuma tarefa...
    if (tarefas.length === 0) {
        // Cria um parágrafo de mensagem
        const empty = document.createElement("p");
        empty.textContent = "Nenhuma tarefa ainda.";
        empty.style.color = "#64748b";
        taskList.appendChild(empty);
        return;
    }
    // Para cada tarefa no array, cria o card e adiciona na tela
    tarefas.forEach(tarefa => {
        taskList.appendChild(tarefa.renderizar());
    });
}
// Abre o modal para criar uma nova tarefa
function abrirModal() {
    modal.classList.remove("hidden"); // revela o modal
    modalTitle.focus(); // coloca o cursor no textbox de título
    modalForm.reset(); // limpa os campos do formulário
    prioridadeSelecionada = "Moderada"; // volta pra prioridade padrão
    atualizarPrioridadeAtiva(); // atualiza os botões de prioridade
}
// Esconde o modal
function fecharModal() { modal.classList.add("hidden"); }
// Atualiza qual botão de prioridade está "ativo" no modal
function atualizarPrioridadeAtiva() {
    // Percorre todos os botões de prioridade
    priorityOptions.forEach(btn => {
        // Se o botão tem o mesmo valor da prioridade selecionada, ativa ele
        btn.classList.toggle("active", btn.dataset.prio === prioridadeSelecionada);
    });
}
// ====================== EVENTOS ======================
addBtn.addEventListener("click", abrirModal);
closeModalBtn.addEventListener("click", fecharModal);
cancelModalBtn.addEventListener("click", fecharModal);
// Percorre todos os botões de prioridade 
priorityOptions.forEach(btn => {
    // Quando o usuário clicar em dos botões
    btn.addEventListener("click", () => {
        prioridadeSelecionada = btn.dataset.prio; // Salva qual prioridade foi escolhida 
        atualizarPrioridadeAtiva(); // Atualiza a aparência dos botões (deixa o selecionado com fundo azul)
    });
});
// Quando o formulário do modal for enviado
modalForm.addEventListener("submit", (e) => {
    e.preventDefault(); // Importante: Impede o comportamento padrão (não recarrega a página)
    const titulo = modalTitle.value; // Pega o título digitado 
    const descricao = modalDesc.value; // Pega a descrição digitada 
    if (!titulo)
        return; // Se o usuário não digitou título, então não cria a tarefa
    const novaTarefa = new Tarefa(titulo, descricao, prioridadeSelecionada);
    tarefas.push(novaTarefa);
    renderizarTarefas();
    fecharModal();
});
// Tema
const themeToggle = document.getElementById("theme-toggle");
themeToggle.addEventListener("change", () => {
    document.body.classList.toggle("dark", themeToggle.checked);
});
// ====== INICIALIZAÇÃO (Chamada) ======
atualizarDataAtual();
renderizarTarefas();
