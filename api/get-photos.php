<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require 'config.php';

$table = $_GET['table'] ?? '';
$id = (int)($_GET['id'] ?? 0);

if ($table !== 'collections' && $table !== 'wishlists') {
    echo json_encode(['success' => false, 'photos' => []]);
    exit;
}

$sql = "SELECT photos FROM $table WHERE id=$id";
$result = $conn->query($sql);

if ($result && $result->num_rows > 0) {
    $row = $result->fetch_assoc();
    $photos = json_decode($row['photos'], true);
    echo json_encode(['success' => true, 'photos' => $photos ?: []]);
} else {
    echo json_encode(['success' => false, 'photos' => []]);
}
?>