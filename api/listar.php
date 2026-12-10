<?php
header('Content-Type: application/json; charset=utf-8');
require_once 'config.php';

$result = supabaseRequest('GET', 'agendamentos?select=*&order=data_agendamento.asc,horario.asc');

http_response_code($result['status']);
echo json_encode($result['data'] ?? ['erro' => 'Erro ao listar agendamentos', 'detalhe' => $result['raw']]);