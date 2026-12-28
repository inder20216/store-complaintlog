<?php
/**
 * Store Complaint Portal — PHP Backend
 * Deploy to: /var/www/html/crmvmm/store-api/index.php  (crmvmm.openmindservices.in/store-api/)
 * Requires:  ../common/constraints/dbconfig.php on the server (not in git)
 *            Constants expected: dbhost, dbusername, dbpassword, dbname
 *            + GRAPH_TENANT_ID, GRAPH_CLIENT_ID, GRAPH_CLIENT_SECRET, GRAPH_MAILBOX
 */

// ── CORS ──────────────────────────────────────────────────────────────────────
$allowed = [
    'https://inder20216.github.io',
    'https://crmvmm.openmindservices.in',
    'https://store.openmindservices.in',
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
header('Access-Control-Allow-Origin: ' . (in_array($origin, $allowed) ? $origin : $allowed[0]));
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

// ── DB ────────────────────────────────────────────────────────────────────────
require_once __DIR__ . '/../common/constraints/dbconfig.php';
$db = mysqli_connect(constant('dbhost'), constant('dbusername'), constant('dbpassword'), constant('dbname'));
if (!$db) { http_response_code(500); echo json_encode(['success' => false, 'error' => 'Service unavailable']); exit; }
mysqli_select_db($db, 'vmmdb');
mysqli_set_charset($db, 'utf8mb4');

// ── Helpers ───────────────────────────────────────────────────────────────────
function ok($data = [])   { echo json_encode(array_merge(['success' => true], $data)); exit; }
function fail($msg, $c = 400) { http_response_code($c); echo json_encode(['success' => false, 'error' => $msg]); exit; }
function e($db, $v)       { return mysqli_real_escape_string($db, (string)($v ?? '')); }
function row($db, $sql)   { $r = mysqli_query($db, $sql); $row = mysqli_fetch_assoc($r); if ($r) mysqli_free_result($r); return $row ?: null; }

// ── Route ─────────────────────────────────────────────────────────────────────
$path   = trim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/');
$parts  = explode('/', $path);
$action = end($parts);
$body   = json_decode(file_get_contents('php://input'), true) ?? [];

// ── Ensure OTP table ──────────────────────────────────────────────────────────
mysqli_query($db, "CREATE TABLE IF NOT EXISTS `vmm_sp_otp` (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    email      VARCHAR(255) NOT NULL,
    otp_hash   VARCHAR(64)  NOT NULL,
    expires_at DATETIME     NOT NULL,
    used       TINYINT(1)   DEFAULT 0,
    created    DATETIME     DEFAULT NOW(),
    INDEX idx_sp_otp_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

switch ($action) {

    // ── Send OTP ───────────────────────────────────────────────────────────────
    case 'sp-send-otp':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('POST required');
        $spEmail = strtolower(trim($body['email'] ?? ''));
        if (!filter_var($spEmail, FILTER_VALIDATE_EMAIL)) fail('Invalid email address');
        $spDomain = substr($spEmail, strpos($spEmail, '@') + 1);
        if (!in_array($spDomain, ['openmind.in', 'vishalretail.co.in'], true)) fail('Email domain not authorised');

        // Invalidate any previous unused OTPs for this email
        mysqli_query($db, "UPDATE vmm_sp_otp SET used=1 WHERE email='" . e($db, $spEmail) . "' AND used=0");

        // Generate & store OTP
        $spCode    = str_pad(random_int(100000, 999999), 6, '0', STR_PAD_LEFT);
        $spHash    = hash('sha256', $spCode . $spEmail);
        $spExpires = date('Y-m-d H:i:s', time() + 600); // 10 minutes
        mysqli_query($db, "INSERT INTO vmm_sp_otp (email, otp_hash, expires_at) VALUES ('"
            . e($db, $spEmail) . "','$spHash','$spExpires')");

        // Get Graph token
        $spTokCh = curl_init("https://login.microsoftonline.com/" . GRAPH_TENANT_ID . "/oauth2/v2.0/token");
        curl_setopt_array($spTokCh, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => http_build_query([
                'grant_type'    => 'client_credentials',
                'client_id'     => GRAPH_CLIENT_ID,
                'client_secret' => GRAPH_CLIENT_SECRET,
                'scope'         => 'https://graph.microsoft.com/.default',
            ]),
        ]);
        $spTok = json_decode(curl_exec($spTokCh), true)['access_token'] ?? null;
        curl_close($spTokCh);
        if (!$spTok) fail('Could not send OTP — authentication error');

        // Send email
        $spHtml = "<div style='font-family:Segoe UI,sans-serif;max-width:480px'>"
            . "<div style='background:#0f2444;padding:24px;border-radius:12px 12px 0 0'>"
            . "<p style='color:#fff;font-size:18px;font-weight:700;margin:0'>Store Complaint Portal</p>"
            . "<p style='color:rgba(255,255,255,0.6);font-size:12px;margin:4px 0 0'>Open Mind Group</p>"
            . "</div>"
            . "<div style='padding:28px;border:1px solid #e5e7eb;border-top:0;border-radius:0 0 12px 12px'>"
            . "<p style='color:#374151;margin:0 0 16px'>Your one-time login code is:</p>"
            . "<div style='font-size:40px;font-weight:800;letter-spacing:10px;color:#0f2444;text-align:center;"
            . "padding:20px;background:#f8fafc;border-radius:8px'>$spCode</div>"
            . "<p style='color:#6b7280;font-size:13px;margin:16px 0 0'>Expires in <strong>10 minutes</strong>. Do not share.</p>"
            . "</div></div>";

        $spPayload = json_encode(['message' => [
            'subject'      => "Your Store Portal OTP: $spCode",
            'body'         => ['contentType' => 'HTML', 'content' => $spHtml],
            'toRecipients' => [['emailAddress' => ['address' => $spEmail]]],
        ], 'saveToSentItems' => false]);

        $spMailCh = curl_init("https://graph.microsoft.com/v1.0/users/" . urlencode(GRAPH_MAILBOX) . "/sendMail");
        curl_setopt_array($spMailCh, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $spPayload,
            CURLOPT_HTTPHEADER     => ["Authorization: Bearer $spTok", "Content-Type: application/json"],
        ]);
        curl_exec($spMailCh);
        $spCode2 = curl_getinfo($spMailCh, CURLINFO_HTTP_CODE);
        curl_close($spMailCh);
        if ($spCode2 >= 300) fail('Could not send OTP email');
        ok(['sent' => true]);

    // ── Verify OTP ────────────────────────────────────────────────────────────
    case 'sp-verify-otp':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('POST required');
        $spEmail = strtolower(trim($body['email'] ?? ''));
        $spCode  = trim($body['otp'] ?? '');
        if (!$spEmail || strlen($spCode) !== 6 || !ctype_digit($spCode)) fail('Invalid request');

        $spHash = hash('sha256', $spCode . $spEmail);
        $spRow  = row($db, "SELECT id FROM vmm_sp_otp
            WHERE email='" . e($db, $spEmail) . "' AND otp_hash='$spHash'
            AND used=0 AND expires_at > NOW()
            ORDER BY id DESC LIMIT 1");

        if (!$spRow) fail('Invalid or expired code. Please request a new one.');
        mysqli_query($db, "UPDATE vmm_sp_otp SET used=1 WHERE id=" . (int)$spRow['id']);

        // Look up store from email prefix (e.g. hv06.sm@vishalretail.co.in → HV06)
        $spPrefix = strtoupper(explode('.', explode('@', $spEmail)[0])[0]);
        $spStore  = row($db, "SELECT id, code, name, region, city, address FROM vmm_stores
            WHERE (UPPER(code)='$spPrefix' OR UPPER(code) LIKE '$spPrefix.%')
            AND is_deleted='No' AND status='1' LIMIT 1");

        $spToken = hash('sha256', $spEmail . date('Ymd') . GRAPH_CLIENT_SECRET);
        ok(['verified' => true, 'store' => $spStore, 'token' => $spToken, 'email' => $spEmail]);

    // ── Help / Support Request ────────────────────────────────────────────────
    case 'sp-help-request':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('POST required');
        $hrName  = trim($body['name']    ?? '');
        $hrEmail = strtolower(trim($body['email']   ?? ''));
        $hrMsg   = trim($body['message'] ?? '');
        if (!$hrMsg) fail('message required');

        // Find FM from store code embedded in email
        $hrFmEmail = null;
        if ($hrEmail && strpos($hrEmail, '@') !== false) {
            $hrPrefix = strtoupper(explode('.', explode('@', $hrEmail)[0])[0]);
            $hrStore  = row($db, "SELECT s.fmemail FROM vmm_stores s
                WHERE UPPER(s.code)='" . e($db, $hrPrefix) . "' AND s.is_deleted='No' LIMIT 1");
            $hrFmEmail = $hrStore['fmemail'] ?? null;
        }

        // Get Graph token
        $hrTokCh = curl_init("https://login.microsoftonline.com/" . GRAPH_TENANT_ID . "/oauth2/v2.0/token");
        curl_setopt_array($hrTokCh, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => http_build_query([
                'grant_type'    => 'client_credentials',
                'client_id'     => GRAPH_CLIENT_ID,
                'client_secret' => GRAPH_CLIENT_SECRET,
                'scope'         => 'https://graph.microsoft.com/.default',
            ]),
        ]);
        $hrTok = json_decode(curl_exec($hrTokCh), true)['access_token'] ?? null;
        curl_close($hrTokCh);
        if (!$hrTok) fail('Could not send — try again later');

        $hrNameLine = $hrName ? "<strong>Name:</strong> " . htmlspecialchars($hrName, ENT_QUOTES) . "<br>" : '';
        $hrHtml = "<div style='font-family:Segoe UI,sans-serif;max-width:560px'>"
            . "<div style='background:#0f2444;padding:20px 24px;border-radius:10px 10px 0 0'>"
            . "<p style='color:#fff;font-weight:700;font-size:16px;margin:0'>Store Portal — Help Request</p></div>"
            . "<div style='padding:24px;border:1px solid #e5e7eb;border-top:0;border-radius:0 0 10px 10px'>"
            . "<p style='margin:0 0 16px;color:#374151'>{$hrNameLine}"
            . "<strong>Email:</strong> " . ($hrEmail ?: 'Not provided') . "<br>"
            . "<strong>Sent at:</strong> " . date('d M Y, h:i A') . "</p>"
            . "<div style='background:#f8fafc;border-left:4px solid #0f2444;padding:16px;border-radius:0 8px 8px 0'>"
            . "<p style='margin:0;color:#374151;white-space:pre-wrap'>"
            . nl2br(htmlspecialchars($body['message'] ?? '', ENT_QUOTES)) . "</p>"
            . "</div></div></div>";

        $hrCC      = $hrFmEmail ? [['emailAddress' => ['address' => $hrFmEmail]]] : [];
        $hrPayload = json_encode(['message' => [
            'subject'      => "Store Portal Help Request" . ($hrEmail ? " from $hrEmail" : ''),
            'body'         => ['contentType' => 'HTML', 'content' => $hrHtml],
            'toRecipients' => [['emailAddress' => ['address' => 'vmm.helpdesk@openmind.in']]],
            'ccRecipients' => $hrCC,
        ], 'saveToSentItems' => true]);

        $hrCh = curl_init("https://graph.microsoft.com/v1.0/users/" . urlencode(GRAPH_MAILBOX) . "/sendMail");
        curl_setopt_array($hrCh, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $hrPayload,
            CURLOPT_HTTPHEADER     => ["Authorization: Bearer $hrTok", "Content-Type: application/json"],
        ]);
        curl_exec($hrCh);
        $hrCode = curl_getinfo($hrCh, CURLINFO_HTTP_CODE);
        curl_close($hrCh);
        if ($hrCode >= 300) fail('Could not send message');
        ok(['sent' => true, 'fm_copied' => !!$hrFmEmail]);

    default:
        fail('Unknown action', 404);
}
