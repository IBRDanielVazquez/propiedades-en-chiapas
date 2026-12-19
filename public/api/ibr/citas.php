<?php
// Proxy de citas IBR -> Google Apps Script (evita bloqueos CORS/ITP de Safari iOS).
// Equivalente PHP de api/ibr/citas.js para Hostinger.
header('Cache-Control: no-store, max-age=0');

const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwJePW3Un5vjXbpzqwWzIkYhQAlCQ8Ov-b2SDppNHgPasrcQDC_Ah6qyFWFSNa7yeYI7Q/exec';

function upstream($url, $postBody = null) {
    $ch = curl_init($url);
    $opts = [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_TIMEOUT => 30];
    if ($postBody !== null) {
        $opts += [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $postBody, CURLOPT_POSTREDIR => 3,
                  CURLOPT_HTTPHEADER => ['Content-Type: text/plain;charset=utf-8']];
    }
    curl_setopt_array($ch, $opts);
    $body = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    curl_close($ch);
    return [$body, $status];
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    header('Content-Type: application/json');
    [$body, $status] = upstream(APPS_SCRIPT_URL, file_get_contents('php://input'));
    if ($body === false || json_decode($body) === null) {
        http_response_code(502);
        echo json_encode(['ok' => false, 'mensaje' => 'Error al conectar con la base de datos (Proxy)']);
        exit;
    }
    http_response_code($status ?: 200);
    echo $body;
    exit;
}

if ($method === 'GET') {
    $qs = $_SERVER['QUERY_STRING'] ?? '';
    $url = APPS_SCRIPT_URL . '?' . ($qs !== '' ? $qs : 'action=citas_sheet');
    [$text, $status] = upstream($url);
    if ($text === false || $status >= 400) {
        header('Content-Type: application/json');
        http_response_code(502);
        echo json_encode(['ok' => false, 'codigo' => 'IBR-CITAS-UPSTREAM']);
        exit;
    }
    if (!empty($_GET['callback'])) {
        header('Content-Type: text/javascript');
        echo $text;
        exit;
    }
    header('Content-Type: application/json');
    $t = rtrim($text);
    if (substr($t, -1) === ')') {
        $i = strpos($t, '('); $j = strrpos($t, ')');
        if ($i !== false && $j > $i) { echo substr($t, $i + 1, $j - $i - 1); exit; }
    }
    echo $text;
    exit;
}

header('Content-Type: application/json');
http_response_code(405);
echo json_encode(['ok' => false, 'mensaje' => 'Método no permitido']);
