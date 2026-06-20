// =============================================
//   TaskMaster – Lógica principal (app.js)
// =============================================

// --- 1. ESTADO DA APLICAÇÃO ---
var tarefas     = [];
var idEmEdicao  = null;
var filtroAtivo = 'todas';
var proximoId   = 1;

// --- 2. MANIPULAÇÃO DE DADOS ---

function salvarTarefa() {
  var titulo     = document.getElementById('titulo').value.trim();
  var descricao  = document.getElementById('descricao').value.trim();
  var prazo      = document.getElementById('prazo').value;
  var prioridade = document.getElementById('prioridade').value;

  if (titulo === '') {
    alert('O título da tarefa é obrigatório!');
    document.getElementById('titulo').focus();
    return;
  }

  if (idEmEdicao !== null) {
    for (var i = 0; i < tarefas.length; i++) {
      if (tarefas[i].id === idEmEdicao) {
        tarefas[i].titulo     = titulo;
        tarefas[i].descricao  = descricao;
        tarefas[i].prazo      = prazo;
        tarefas[i].prioridade = prioridade;
        break;
      }
    }
    cancelarEdicao();
  } else {
    var novaTarefa = {
      id:        proximoId++,
      titulo:    titulo,
      descricao: descricao,
      prazo:     prazo,
      prioridade: prioridade,
      concluida: false,
      criadaEm:  new Date().toISOString()
    };
    tarefas.push(novaTarefa);
    limparFormulario();
  }

  renderizarLista();
}

function excluirTarefa(id) {
  if (!confirm('Tem certeza que deseja excluir esta tarefa?')) return;
  var novas = [];
  for (var i = 0; i < tarefas.length; i++) {
    if (tarefas[i].id !== id) novas.push(tarefas[i]);
  }
  tarefas = novas;
  renderizarLista();
}

function alternarConclusao(id) {
  for (var i = 0; i < tarefas.length; i++) {
    if (tarefas[i].id === id) {
      tarefas[i].concluida = !tarefas[i].concluida;
      break;
    }
  }
  renderizarLista();
}

function editarTarefa(id) {
  var tarefa = null;
  for (var i = 0; i < tarefas.length; i++) {
    if (tarefas[i].id === id) { tarefa = tarefas[i]; break; }
  }
  if (!tarefa) return;

  document.getElementById('titulo').value     = tarefa.titulo;
  document.getElementById('descricao').value  = tarefa.descricao;
  document.getElementById('prazo').value      = tarefa.prazo;
  document.getElementById('prioridade').value = tarefa.prioridade;

  idEmEdicao = id;
  document.getElementById('titulo-form').textContent = 'Editar Tarefa';
  document.getElementById('btn-salvar').textContent  = 'Atualizar Tarefa';
  document.getElementById('btn-cancelar').classList.remove('oculto');
  document.getElementById('secao-formulario').scrollIntoView({ behavior: 'smooth' });
}

function cancelarEdicao() {
  idEmEdicao = null;
  document.getElementById('titulo-form').textContent = 'Nova Tarefa';
  document.getElementById('btn-salvar').textContent  = 'Salvar Tarefa';
  document.getElementById('btn-cancelar').classList.add('oculto');
  limparFormulario();
}

function limparFormulario() {
  document.getElementById('titulo').value     = '';
  document.getElementById('descricao').value  = '';
  document.getElementById('prazo').value      = '';
  document.getElementById('prioridade').value = 'media';
}

// --- 3. FILTRO E PESQUISA ---

function mudarFiltro(botao) {
  var botoes = document.querySelectorAll('.filtro');
  for (var i = 0; i < botoes.length; i++) {
    botoes[i].classList.remove('ativo');
  }
  botao.classList.add('ativo');
  filtroAtivo = botao.getAttribute('data-filtro');
  renderizarLista();
}

function filtrarTarefas() {
  var texto = document.getElementById('pesquisa').value.toLowerCase().trim();
  var agora = new Date();
  var resultado = [];

  for (var i = 0; i < tarefas.length; i++) {
    var t = tarefas[i];
    var estaVencida = t.prazo && new Date(t.prazo) < agora && !t.concluida;

    var passaFiltro = false;
    if (filtroAtivo === 'todas')      passaFiltro = true;
    if (filtroAtivo === 'pendentes')  passaFiltro = !t.concluida;
    if (filtroAtivo === 'concluidas') passaFiltro = t.concluida;
    if (filtroAtivo === 'vencidas')   passaFiltro = estaVencida;

    var passaPesquisa = texto === '' ||
      t.titulo.toLowerCase().indexOf(texto) !== -1 ||
      t.descricao.toLowerCase().indexOf(texto) !== -1;

    if (passaFiltro && passaPesquisa) resultado.push(t);
  }
  return resultado;
}

// --- 4. RENDERIZAÇÃO ---

function formatarPrazo(prazoISO) {
  if (!prazoISO) return '';
  var data = new Date(prazoISO);
  return data.toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function textosPrioridade(nivel) {
  if (nivel === 'alta')  return '🔴 Alta';
  if (nivel === 'media') return '🟡 Média';
  if (nivel === 'baixa') return '🟢 Baixa';
  return nivel;
}

function criarCardTarefa(tarefa) {
  var agora = new Date();
  var estaVencida = tarefa.prazo && new Date(tarefa.prazo) < agora && !tarefa.concluida;

  var card = document.createElement('div');
  card.className = 'tarefa-card ' + tarefa.prioridade;
  if (tarefa.concluida) card.className += ' concluida';
  if (estaVencida)      card.className += ' vencida';

  // Topo
  var topo = document.createElement('div');
  topo.className = 'tarefa-topo';

  var spanTitulo = document.createElement('span');
  spanTitulo.className = 'tarefa-titulo';
  spanTitulo.textContent = tarefa.titulo;

  var divAcoes = document.createElement('div');
  divAcoes.className = 'tarefa-acoes';

  var btnStatus = document.createElement('button');
  btnStatus.className   = tarefa.concluida ? 'btn-reabrir' : 'btn-concluir';
  btnStatus.textContent = tarefa.concluida ? '↩ Reabrir'  : '✔ Concluir';
  (function(id) { btnStatus.onclick = function() { alternarConclusao(id); }; })(tarefa.id);

  var btnEditar = document.createElement('button');
  btnEditar.className   = 'btn-editar';
  btnEditar.textContent = '✏ Editar';
  (function(id) { btnEditar.onclick = function() { editarTarefa(id); }; })(tarefa.id);

  var btnExcluir = document.createElement('button');
  btnExcluir.className   = 'btn-excluir';
  btnExcluir.textContent = '🗑 Excluir';
  (function(id) { btnExcluir.onclick = function() { excluirTarefa(id); }; })(tarefa.id);

  divAcoes.appendChild(btnStatus);
  divAcoes.appendChild(btnEditar);
  divAcoes.appendChild(btnExcluir);
  topo.appendChild(spanTitulo);
  topo.appendChild(divAcoes);
  card.appendChild(topo);

  if (tarefa.descricao) {
    var pDesc = document.createElement('p');
    pDesc.className   = 'tarefa-descricao';
    pDesc.textContent = tarefa.descricao;
    card.appendChild(pDesc);
  }

  var divMeta = document.createElement('div');
  divMeta.className = 'tarefa-meta';

  var tagPrio = document.createElement('span');
  tagPrio.className   = 'tag-prioridade ' + tarefa.prioridade;
  tagPrio.textContent = textosPrioridade(tarefa.prioridade);
  divMeta.appendChild(tagPrio);

  if (tarefa.prazo) {
    var spanPrazo = document.createElement('span');
    if (estaVencida) spanPrazo.className = 'prazo-vencido';
    spanPrazo.textContent = '📅 ' + formatarPrazo(tarefa.prazo) + (estaVencida ? ' ⚠ Vencida!' : '');
    divMeta.appendChild(spanPrazo);
  }

  card.appendChild(divMeta);
  return card;
}

function atualizarResumo() {
  var total = tarefas.length;
  var concluidas = 0;
  for (var i = 0; i < tarefas.length; i++) {
    if (tarefas[i].concluida) concluidas++;
  }
  var pendentes = total - concluidas;
  document.getElementById('resumo').textContent =
    total + ' tarefa(s) · ' + pendentes + ' pendente(s) · ' + concluidas + ' concluída(s)';
}

function renderizarLista() {
  var container = document.getElementById('lista-tarefas');
  var msgVazia  = document.getElementById('msg-vazia');
  var filtradas = filtrarTarefas();

  container.innerHTML = '';

  if (filtradas.length === 0) {
    msgVazia.classList.remove('oculto');
  } else {
    msgVazia.classList.add('oculto');
    for (var i = 0; i < filtradas.length; i++) {
      container.appendChild(criarCardTarefa(filtradas[i]));
    }
  }

  atualizarResumo();
}

// --- 5. INICIALIZAÇÃO ---

function pad(n) { return String(n).padStart(2, '0'); }

function toDatetimeLocal(date) {
  return date.getFullYear() + '-' + pad(date.getMonth()+1) + '-' + pad(date.getDate()) +
         'T' + pad(date.getHours()) + ':' + pad(date.getMinutes());
}

window.onload = function() {
  var agora      = new Date();
  var daqui2dias = new Date(agora.getTime() + 48 * 60 * 60 * 1000);
  var daqui1hora = new Date(agora.getTime() +  1 * 60 * 60 * 1000);
  var ha1hora    = new Date(agora.getTime() -  1 * 60 * 60 * 1000);

  tarefas = [
    { id: proximoId++, titulo: 'Estudar JavaScript',  descricao: 'Revisar funções, eventos e manipulação do DOM.', prazo: toDatetimeLocal(daqui2dias), prioridade: 'alta',  concluida: false, criadaEm: new Date().toISOString() },
    { id: proximoId++, titulo: 'Fazer compras',        descricao: 'Arroz, feijão, ovos e café.',                   prazo: toDatetimeLocal(daqui1hora), prioridade: 'media', concluida: false, criadaEm: new Date().toISOString() },
    { id: proximoId++, titulo: 'Ligar para o médico',  descricao: '',                                              prazo: toDatetimeLocal(ha1hora),    prioridade: 'alta',  concluida: false, criadaEm: new Date().toISOString() },
    { id: proximoId++, titulo: 'Ler livro',            descricao: 'Capítulos 4 e 5.',                             prazo: '',                          prioridade: 'baixa', concluida: true,  criadaEm: new Date().toISOString() }
  ];

  // Vincula eventos dos botões fixos
  document.getElementById('btn-salvar').onclick   = salvarTarefa;
  document.getElementById('btn-cancelar').onclick = cancelarEdicao;
  document.getElementById('pesquisa').oninput     = renderizarLista;

  // Vincula eventos dos filtros
  var botoesFiltro = document.querySelectorAll('.filtro');
  for (var i = 0; i < botoesFiltro.length; i++) {
    (function(btn) {
      btn.onclick = function() { mudarFiltro(btn); };
    })(botoesFiltro[i]);
  }

  renderizarLista();
};