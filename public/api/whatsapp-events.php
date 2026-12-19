<?php
// Registro de aperturas de WhatsApp -> Google Sheets (Apps Script).
// Equivalente PHP de api/whatsapp-events.js para Hostinger.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyJFOTF1hgQ56sutEf-q4pcv71BmY6dO58LbdosfVJyCT5CXRBuGz3XYOpCzsj1jJyW/exec';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);
    exit;
}

function clean($value, $max = 250) {
    $s = preg_replace('/[\x00-\x1F]/u', ' ', (string)($value ?? ''));
    return mb_substr(trim($s), 0, $max);
}

$raw = file_get_contents('php://input', false, null, 0, 20000);
$event = json_decode($raw, true);
if (!is_array($event) || ($event['event'] ?? '') !== 'whatsapp_open') {
    http_response_code(400);
    echo json_encode(['error' => 'Evento no válido']);
    exit;
}

$now = gmdate('c');
$fields = [
    'origin' => 120, 'page_title' => 250, 'page_path' => 250, 'resource_type' => 80, 'cta' => 160,
    'destination_phone' => 30, 'name' => 160, 'phone' => 30, 'preference' => 160,
    'utm_source' => 120, 'utm_medium' => 120, 'utm_campaign' => 180, 'utm_content' => 180, 'utm_term' => 180,
    'gclid' => 250, 'fbclid' => 250, 'referrer' => 500, 'whatsapp_url' => 1000,
];
$out = [
    'event' => 'whatsapp_open',
    'fecha_hora' => clean($event['occurred_at'] ?? '', 40) ?: $now,
    'occurred_at' => clean($event['occurred_at'] ?? '', 40) ?: $now,
    'development' => clean($event['development'] ?? '', 120) ?: 'Sin identificar',
    'intent' => clean($event['intent'] ?? '', 160) ?: 'Abrir WhatsApp',
];
foreach ($fields as $k => $max) $out[$k] = clean($event[$k] ?? '', $max);

$ch = curl_init(APPS_SCRIPT_URL);
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => json_encode($out),
    CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_POSTREDIR => 3,
    CURLOPT_TIMEOUT => 20,
]);
$body = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
curl_close($ch);
$result = json_decode((string)$body, true);

if ($body === false || $status >= 400 || !is_array($result) || ($result['ok'] ?? false) !== true) {
    error_log('[whatsapp-events] upstream ' . $status);
    http_response_code(502);
    echo json_encode(['error' => 'No se pudo registrar el evento']);
    exit;
}
http_response_code(202);
echo json_encode(['ok' => true]);
