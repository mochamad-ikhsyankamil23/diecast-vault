<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require 'config.php';

$input = json_decode(file_get_contents('php://input'), true);

$userId = (int)($input['user_id'] ?? 0);
$photo = $input['photo'] ?? null; // Base64 image

if ($userId <= 0) {
    echo json_encode(['success' => false, 'message' => 'User ID tidak valid!']);
    exit;
}

$photoSql = $photo ? $conn->real_escape_string($photo) : 'NULL';

$sql = "UPDATE users SET photo='$photoSql' WHERE id=$userId";

if ($conn->query($sql)) {
    echo json_encode(['success' => true, 'message' => 'Foto profile berhasil diupdate!']);
} else {
    echo json_encode(['success' => false, 'message' => 'Gagal update: ' . $conn->error]);
}
?>