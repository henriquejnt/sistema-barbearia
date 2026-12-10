<?php
define('SUPABASE_URL', 'https://ofunsjqjaycdoufsqtyp.supabase.co/rest/v1/');
define('SUPABASE_KEY', 'sb_publishable_4mUxM98DI5f6KaEqrI4Lqw_r840fKv5');

function supabaseRequest($method, $endpoint, $payload = null) {
    $url = rtrim(SUPABASE_URL, '/') . '/rest/v1/' . $endpoint;

    $headers = [
        'apikey: ' . SUPABASE_KEY,
        'Content-Type: application/json',
        'Prefer: return=representation'
    ];

    $options = [
        'http' => [
            'method'        => $method,
            'header'        => implode("\r\n", $headers) . "\r\n",
            'ignore_errors' => true
        ]
    ];

    if ($payload !== null) {
        $options['http']['content'] = json_encode($payload);
    }

    $context = stream_context_create($options);
    $response = file_get_contents($url, false, $context);

    $statusCode = 200;
    if (isset($http_response_header[0]) && preg_match('#HTTP/\S+\s+(\d{3})#', $http_response_header[0], $matches)) {
        $statusCode = (int)$matches[1];
    }

    return [
        'status' => $statusCode,
        'data'   => json_decode($response, true),
        'raw'    => $response
    ];
}