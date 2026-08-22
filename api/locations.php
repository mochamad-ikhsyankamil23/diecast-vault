<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        $sql = "SELECT * FROM locations ORDER BY name";
        $result = $conn->query($sql);
        $data = [];
        while($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
        echo json_encode(['success' => true, 'data' => $data]);
        break;
        
    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        $name = $conn->real_escape_string(trim($input['name'] ?? ''));
        $photo = $conn->real_escape_string($input['photo'] ?? null);
        $description = $conn->real_escape_string($input['description'] ?? '');
        
        if (empty($name)) {
            echo json_encode(['success' => false, 'message' => 'Nama lokasi wajib diisi!']);
            break;
        }
        
        // Cek duplikat
        $checkSql = "SELECT id FROM locations WHERE LOWER(name) = LOWER('$name')";
        $checkResult = $conn->query($checkSql);
        
        if ($checkResult && $checkResult->num_rows > 0) {
            echo json_encode(['success' => false, 'message' => 'Lokasi sudah ada!']);
            break;
        }
        
        $photoSql = $photo ? "'$photo'" : 'NULL';
        
        $sql = "INSERT INTO locations (name, photo, description) VALUES ('$name', $photoSql, '$description')";
        
        if ($conn->query($sql)) {
            echo json_encode([
                'success' => true, 
                'id' => $conn->insert_id, 
                'message' => 'Lokasi berhasil ditambahkan!'
            ]);
        } else {
            echo json_encode([
                'success' => false, 
                'message' => 'Gagal: ' . $conn->error
            ]);
        }
        break;
        
    case 'PUT':
        $input = json_decode(file_get_contents('php://input'), true);
        $oldName = $conn->real_escape_string($input['oldName'] ?? '');
        $newName = $conn->real_escape_string($input['newName'] ?? '');
        $photo = $conn->real_escape_string($input['photo'] ?? null);
        $description = $conn->real_escape_string($input['description'] ?? '');
        
        if (empty($oldName) || empty($newName)) {
            echo json_encode(['success' => false, 'message' => 'Nama lokasi wajib diisi!']);
            break;
        }
        
        // Update photo hanya jika dikirim
        $photoSql = $photo ? ", photo='$photo'" : '';
        
        $sql = "UPDATE locations SET name='$newName', description='$description' $photoSql WHERE name='$oldName'";
        
        if ($conn->query($sql)) {
            // Update collections & wishlists yang pakai lokasi ini
            $conn->query("UPDATE collections SET storage_location='$newName' WHERE storage_location='$oldName'");
            $conn->query("UPDATE wishlists SET storage_location='$newName' WHERE storage_location='$oldName'");
            
            echo json_encode([
                'success' => true, 
                'message' => 'Lokasi diupdate!'
            ]);
        } else {
            echo json_encode([
                'success' => false, 
                'message' => 'Gagal: ' . $conn->error
            ]);
        }
        break;
        
    case 'DELETE':
        $name = $conn->real_escape_string($_GET['name'] ?? '');
        
        if (empty($name)) {
            echo json_encode(['success' => false, 'message' => 'Nama lokasi wajib diisi!']);
            break;
        }
        
        $sql = "DELETE FROM locations WHERE name='$name'";
        
        if ($conn->query($sql)) {
            // Kosongkan lokasi di collections & wishlists
            $conn->query("UPDATE collections SET storage_location='' WHERE storage_location='$name'");
            $conn->query("UPDATE wishlists SET storage_location='' WHERE storage_location='$name'");
            
            echo json_encode([
                'success' => true, 
                'message' => 'Lokasi dihapus!'
            ]);
        } else {
            echo json_encode([
                'success' => false, 
                'message' => 'Gagal: ' . $conn->error
            ]);
        }
        break;
        
    default:
        echo json_encode(['success' => false, 'error' => 'Method not allowed']);
        break;
}

$conn->close();
?>