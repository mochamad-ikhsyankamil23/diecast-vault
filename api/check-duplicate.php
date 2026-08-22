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

$checkType = $_GET['type'] ?? 'number'; // 'number' atau 'brand_model'
$table = $conn->real_escape_string($_GET['table'] ?? '');

if ($table !== 'collections' && $table !== 'wishlists') {
    echo json_encode(['success' => false, 'duplicate' => false]);
    exit;
}

if ($checkType === 'brand_model') {
    $brand = $conn->real_escape_string($_GET['brand'] ?? '');
    $model = $conn->real_escape_string($_GET['model'] ?? '');
    
    if (empty($brand) || empty($model)) {
        echo json_encode(['success' => true, 'duplicate' => false]);
        exit;
    }
    
    $sql = "SELECT id, brand, model FROM $table WHERE LOWER(brand) = LOWER('$brand') AND LOWER(model) = LOWER('$model')";
} else {
    $number = $conn->real_escape_string($_GET['number'] ?? '');
    
    if (empty($number)) {
        echo json_encode(['success' => true, 'duplicate' => false]);
        exit;
    }
    
    $sql = "SELECT id, brand, model, number FROM $table WHERE LOWER(number) = LOWER('$number')";
}

$result = $conn->query($sql);

if ($result && $result->num_rows > 0) {
    $duplicates = [];
    while ($row = $result->fetch_assoc()) {
        $duplicates[] = $row;
    }
    echo json_encode(['success' => true, 'duplicate' => true, 'data' => $duplicates]);
} else {
    echo json_encode(['success' => true, 'duplicate' => false]);
}

$conn->close();
?>

