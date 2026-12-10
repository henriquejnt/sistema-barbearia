const form = document.getElementById('form-agendamento');
const tabelaCorpo = document.getElementById('tabela-corpo');
const mensagemBox = document.getElementById('mensagem');
const formTitulo = document.getElementById('form-titulo');
const btnSalvar = document.getElementById('btn-salvar');
const btnCancelar = document.getElementById('btn-cancelar');
const btnAtualizar = document.getElementById('btn-atualizar');

function mostrarMensagem(texto, tipo) {
  mensagemBox.textContent = texto;
  mensagemBox.className = `mensagem ${tipo}`;
  setTimeout(() => {
    mensagemBox.classList.add('oculto');
  }, 4500);
}

function formatarDataBR(dataISO) {
  if (!dataISO) return '';
  const [ano, mes, dia] = dataISO.split('-');
  return `${dia}/${mes}/${ano}`;
}

function classeStatus(status) {
  if (status === 'Concluído') return 'badge badge-concluido';
  if (status === 'Cancelado') return 'badge badge-cancelado';
  return 'badge badge-agendado';
}

async function carregarAgendamentos() {
  try {
    const resposta = await fetch('api/listar.php');
    const dados = await resposta.json();

    if (!resposta.ok || !Array.isArray(dados)) {
      tabelaCorpo.innerHTML = '<tr><td colspan="7" class="centro">Erro ao carregar dados do banco. Verifique config.php.</td></tr>';
      return;
    }

    if (dados.length === 0) {
      tabelaCorpo.innerHTML = '<tr><td colspan="7" class="centro">Nenhum agendamento cadastrado ainda.</td></tr>';
      return;
    }

    tabelaCorpo.innerHTML = '';

    dados.forEach((item) => {
      const tr = document.createElement('tr');

      const colunas = [
        item.cliente,
        item.telefone,
        item.servico,
        item.barbeiro,
        `${formatarDataBR(item.data_agendamento)} às ${item.horario}`
      ];

      colunas.forEach((valor) => {
        const td = document.createElement('td');
        td.textContent = valor;
        tr.appendChild(td);
      });

      const tdStatus = document.createElement('td');
      const spanBadge = document.createElement('span');
      spanBadge.className = classeStatus(item.status);
      spanBadge.textContent = item.status;
      tdStatus.appendChild(spanBadge);
      tr.appendChild(tdStatus);

      const tdAcao = document.createElement('td');
      const btnEditar = document.createElement('button');
      btnEditar.type = 'button';
      btnEditar.className = 'btn-editar';
      btnEditar.textContent = 'Editar';
      btnEditar.addEventListener('click', () => prepararEdicao(item));
      tdAcao.appendChild(btnEditar);
      tr.appendChild(tdAcao);

      tabelaCorpo.appendChild(tr);
    });
  } catch (erro) {
    tabelaCorpo.innerHTML = '<tr><td colspan="7" class="centro">Falha de conexão com o servidor PHP.</td></tr>';
  }
}

function prepararEdicao(item) {
  document.getElementById('agendamento-id').value = item.id;
  document.getElementById('cliente').value = item.cliente;
  document.getElementById('telefone').value = item.telefone;
  document.getElementById('servico').value = item.servico;
  document.getElementById('barbeiro').value = item.barbeiro;
  document.getElementById('data_agendamento').value = item.data_agendamento;
  document.getElementById('horario').value = item.horario;
  document.getElementById('status').value = item.status;

  formTitulo.textContent = `Editando Agendamento #${item.id}`;
  btnSalvar.textContent = 'Salvar Alterações';
  btnCancelar.classList.remove('oculto');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetarFormulario() {
  form.reset();
  document.getElementById('agendamento-id').value = '';
  formTitulo.textContent = 'Novo Agendamento';
  btnSalvar.textContent = 'Cadastrar Agendamento';
  btnCancelar.classList.add('oculto');
}

form.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const id = document.getElementById('agendamento-id').value;
  const payload = {
    id: id,
    cliente: document.getElementById('cliente').value,
    telefone: document.getElementById('telefone').value,
    servico: document.getElementById('servico').value,
    barbeiro: document.getElementById('barbeiro').value,
    data_agendamento: document.getElementById('data_agendamento').value,
    horario: document.getElementById('horario').value,
    status: document.getElementById('status').value
  };

  btnSalvar.disabled = true;

  try {
    const resposta = await fetch('api/salvar.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const resultado = await resposta.json();

    if (resposta.ok) {
      mostrarMensagem(
        id ? 'Agendamento atualizado com sucesso!' : 'Agendamento cadastrado com sucesso!',
        'sucesso'
      );
      resetarFormulario();
      carregarAgendamentos();
    } else {
      mostrarMensagem(`Erro ao salvar: ${resultado.erro || 'verifique os dados.'}`, 'erro');
    }
  } catch (erro) {
    mostrarMensagem('Erro de comunicação com api/salvar.php.', 'erro');
  } finally {
    btnSalvar.disabled = false;
  }
});

btnCancelar.addEventListener('click', resetarFormulario);
btnAtualizar.addEventListener('click', carregarAgendamentos);

carregarAgendamentos();