<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        $page = isset($_GET['page']) ? (int)$_GET['page'] : 0;
        $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 9;
        $offset = $page * $limit;
        
        // Ambil parameter search & filter
        $search = $conn->real_escape_string($_GET['search'] ?? '');
        $filterBrand = $conn->real_escape_string($_GET['brand'] ?? 'all');
        $filterPriority = $conn->real_escape_string($_GET['priority'] ?? 'all');
        $filterScale = $conn->real_escape_string($_GET['scale'] ?? 'all');
        $sortBy = $conn->real_escape_string($_GET['sort'] ?? 'priority');
        
        // Build WHERE clause
        $where = "WHERE 1=1";
        
        if (!empty($search)) {
            $where .= " AND (brand LIKE '%$search%' OR model LIKE '%$search%' OR series LIKE '%$search%' OR notes LIKE '%$search%')";
        }
        
        if ($filterBrand !== 'all') {
            $where .= " AND brand = '$filterBrand'";
        }
        
        if ($filterPriority !== 'all') {
            $where .= " AND priority = '$filterPriority'";
        }
        
        if ($filterScale !== 'all') {
            $where .= " AND scale = '$filterScale'";
        }
        
        // Build ORDER BY
        switch ($sortBy) {
            case 'newest':
                $orderBy = "ORDER BY date_added DESC";
                break;
            case 'oldest':
                $orderBy = "ORDER BY date_added ASC";
                break;
            case 'brand':
                $orderBy = "ORDER BY brand ASC";
                break;
            case 'model':
                $orderBy = "ORDER BY model ASC";
                break;
            default:
                $orderBy = "ORDER BY CASE priority WHEN 'high' THEN 0 WHEN 'medium' THEN 1 WHEN 'low' THEN 2 END, date_added DESC";
                break;
        }
        
        // Hitung total
        $countSql = "SELECT COUNT(*) as total FROM wishlists $where";
        $countResult = $conn->query($countSql);
        $total = $countResult->fetch_assoc()['total'];
        
        // Fetch data (termasuk photos)
        $sql = "SELECT id, brand, model, year, scale, color, series, number, priority, status, storage_location, notes, photos, date_added 
                FROM wishlists 
                $where 
                $orderBy 
                LIMIT $limit OFFSET $offset";
        
        $result = $conn->query($sql);
        $data = [];
        while($row = $result->fetch_assoc()) {
            // Decode photos JSON ke array
            $row['photos'] = json_decode($row['photos'] ?? '[]', true) ?: [];
            $data[] = $row;
        }
        
        echo json_encode([
            'success' => true,
            'data' => $data,
            'total' => $total,
            'page' => $page,
            'limit' => $limit
        ]);
        break;
        
    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        
        $brand = $conn->real_escape_string(trim($input['brand'] ?? ''));
        $model = $conn->real_escape_string(trim($input['model'] ?? ''));
        $year = isset($input['year']) && $input['year'] ? (int)$input['year'] : null;
        $scale = $conn->real_escape_string($input['scale'] ?? '1:64');
        $color = $conn->real_escape_string($input['color'] ?? '');
        $series = $conn->real_escape_string($input['series'] ?? '');
        $number = $conn->real_escape_string(trim($input['number'] ?? ''));
        $priority = $conn->real_escape_string($input['priority'] ?? 'medium');
        $status = $conn->real_escape_string($input['status'] ?? 'searching');
        $storage_location = $conn->real_escape_string($input['storage_location'] ?? $input['storageLocation'] ?? '');
        $notes = $conn->real_escape_string($input['notes'] ?? '');
        
        // Simpan foto sebagai JSON string
        $photos = isset($input['photos']) ? json_encode($input['photos']) : '[]';
        
        // Validasi wajib
        if (empty($brand) || empty($model)) {
            echo json_encode(['success' => false, 'message' => 'Brand dan Model wajib diisi!']);
            break;
        }
        
        // Validasi by number (kalau number ada)
        if (!empty($number)) {
            $checkSql = "SELECT id FROM wishlists WHERE LOWER(number) = LOWER('$number')";
            $checkResult = $conn->query($checkSql);
            
            if ($checkResult && $checkResult->num_rows > 0) {
                echo json_encode(['success' => false, 'message' => "No. Seri \"$number\" sudah ada di Wishlist!"]);
                break;
            }
            
            $checkColSql = "SELECT id FROM collections WHERE LOWER(number) = LOWER('$number')";
            $checkColResult = $conn->query($checkColSql);
            
            if ($checkColResult && $checkColResult->num_rows > 0) {
                echo json_encode(['success' => false, 'message' => "No. Seri \"$number\" sudah kamu punya di Koleksi!"]);
                break;
            }
        }
        
        $yearSql = $year ? $year : 'NULL';
        
        // INSERT dengan photos
        $sql = "INSERT INTO wishlists (brand, model, year, scale, color, series, number, priority, status, storage_location, notes, photos, date_added) 
                VALUES ('$brand', '$model', $yearSql, '$scale', '$color', '$series', '$number', '$priority', '$status', '$storage_location', '$notes', '$photos', NOW())";
        
        if ($conn->query($sql)) {
            echo json_encode([
                'success' => true,
                'id' => $conn->insert_id,
                'message' => 'Berhasil ditambahkan ke Wishlist!'
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'error' => $conn->error,
                'message' => 'Gagal menyimpan: ' . $conn->error
            ]);
        }
        break;
        
    case 'PUT':
        $input = json_decode(file_get_contents('php://input'), true);
        $id = (int)($input['id'] ?? 0);
        
        if ($id <= 0) {
            echo json_encode(['success' => false, 'message' => 'ID tidak valid!']);
            break;
        }
        
        $brand = $conn->real_escape_string(trim($input['brand'] ?? ''));
        $model = $conn->real_escape_string(trim($input['model'] ?? ''));
        $year = isset($input['year']) && $input['year'] ? (int)$input['year'] : null;
        $scale = $conn->real_escape_string($input['scale'] ?? '1:64');
        $color = $conn->real_escape_string($input['color'] ?? '');
        $series = $conn->real_escape_string($input['series'] ?? '');
        $number = $conn->real_escape_string(trim($input['number'] ?? ''));
        $priority = $conn->real_escape_string($input['priority'] ?? 'medium');
        $status = $conn->real_escape_string($input['status'] ?? 'searching');
        $storage_location = $conn->real_escape_string($input['storage_location'] ?? $input['storageLocation'] ?? '');
        $notes = $conn->real_escape_string($input['notes'] ?? '');
        
        // Simpan foto sebagai JSON string
        $photos = isset($input['photos']) ? json_encode($input['photos']) : '[]';
        
        $yearSql = $year ? $year : 'NULL';
        
        // UPDATE dengan photos
        $sql = "UPDATE wishlists SET 
                brand='$brand', model='$model', year=$yearSql, scale='$scale', 
                color='$color', series='$series', number='$number', 
                priority='$priority', status='$status', 
                storage_location='$storage_location', notes='$notes', photos='$photos'
                WHERE id=$id";
        
        if ($conn->query($sql)) {
            echo json_encode([
                'success' => true,
                'message' => 'Wishlist berhasil diupdate!'
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'error' => $conn->error,
                'message' => 'Gagal update: ' . $conn->error
            ]);
        }
        break;
        
    case 'DELETE':
        $id = (int)($_GET['id'] ?? 0);
        
        if ($id <= 0) {
            echo json_encode(['success' => false, 'message' => 'ID tidak valid!']);
            break;
        }
        
        $sql = "DELETE FROM wishlists WHERE id=$id";
        
        if ($conn->query($sql)) {
            echo json_encode([
                'success' => true,
                'message' => 'Wishlist berhasil dihapus!'
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'error' => $conn->error,
                'message' => 'Gagal hapus: ' . $conn->error
            ]);
        }
        break;
        
    default:
        echo json_encode(['success' => false, 'error' => 'Method not allowed']);
        break;
}

$conn->close();
?>