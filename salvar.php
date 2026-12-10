<?php
header('Content-Type: application/json; charset=utf-8');
require_once 'config.php';

$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    http_response_code(400);
    echo json_encode(['erro' => 'Dados inválidos recebidos.']);
    exit;
}

$id = $input['id'] ?? '';

$dados = [
    'cliente'          => trim($input['cliente'] ?? ''),
    'telefone'         => trim($input['telefone'] ?? ''),
    'servico'          => trim($input['servico'] ?? ''),
    'barbeiro'         => trim($input['barbeiro'] ?? ''),
    'data_agendamento' => trim($input['data_agendamento'] ?? ''),
    'horario'          => trim($input['horario'] ?? ''),
    'status'           => trim($input['status'] ?? 'Agendado')
];

if (empty($id)) {
    // Caso de Uso 1: Inserir novo agendamento
    $result = supabaseRequest('POST', 'agendamentos', $dados);
} else {
    // Caso de Uso 2: Alterar agendamento existente
    $idSeguro = urlencode($id);
    $result = supabaseRequest('PATCH', "agendamentos?id=eq.{$idSeguro}", $dados);
}

http_response_code($result['status']);
echo json_encode($result['data'] ?? ['erro' => 'Erro ao salvar no banco', 'detalhe' => $result['raw']]);