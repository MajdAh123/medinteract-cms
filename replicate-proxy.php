<?php
// cms-medinteract/replicate-proxy.php

/* ---------- TEMP DEBUG (remove after it works) ---------- */
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);
/* -------------------------------------------------------- */

/* ---------- TOKEN ---------- */
// QUICK TEST: hardcode your token. Later, use getenv('REPLICATE_API_TOKEN')
// $token = '';
$token = getenv('REPLICATE_API_TOKEN');
/* ---------- CORS ---------- */
$allowed = [
  'https://www.medcon.ae',
  'https://medcon.ae',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowed, true)) {
  header("Access-Control-Allow-Origin: $origin");
} else {
  header("Access-Control-Allow-Origin: https://www.medcon.ae");
}
header("Vary: Origin");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, Prefer");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['error' => 'POST only']);
  exit;
}

if (!$token) {
  http_response_code(500);
  echo json_encode(['error' => 'Missing REPLICATE_API_TOKEN']);
  exit;
}

/* ---------- FORWARD TO REPLICATE (wait until done) ---------- */
$body = file_get_contents('php://input');
if (!$body) $body = '{}';

$ch = curl_init('https://api.replicate.com/v1/models/black-forest-labs/flux-kontext-pro/predictions');

curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_POST           => true,
  CURLOPT_HTTPHEADER     => [
    "Authorization: Bearer $token",
    "Content-Type: application/json",
    "Prefer: wait", // << wait for final output
  ],
  CURLOPT_POSTFIELDS     => $body,
  CURLOPT_TIMEOUT        => 180, // a bit higher
  CURLOPT_SSL_VERIFYPEER => true,
  CURLOPT_SSL_VERIFYHOST => 2,
]);

$response = curl_exec($ch);
$errno    = curl_errno($ch);
$error    = curl_error($ch);
$code     = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

/* ---------- DEBUG OUTPUT IF FAIL ---------- */
if ($errno) {
  http_response_code(502);
  echo json_encode(['error' => 'cURL error', 'errno' => $errno, 'message' => $error]);
  exit;
}

if ($code < 200 || $code >= 300) {
  http_response_code($code ?: 500);
  echo $response ?: json_encode(['error' => 'Empty response from Replicate']);
  exit;
}

/* ---------- OK ---------- */
http_response_code($code);
echo $response;
