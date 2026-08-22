<?php
require 'config.php';

$input = json_decode(file_get_contents('php://input'), true);
$wishlistId = (int)$input['wishlist_id'];

// Ambil data wishlist
$sql = "SELECT * FROM wishlists WHERE id=$wishlistId";
$result = $conn->query($sql);

if ($result->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'Wishlist tidak ditemukan!']);
    exit;
}

$item = $result->fetch_assoc();

// Insert ke collections
$brand = $conn->real_escape_string($item['brand']);
$model = $conn->real_escape_string($item['model']);
$year = $item['year'] ? (int)$item['year'] : 'NULL';
$scale = $conn->real_escape_string($item['scale'] ?? '1:64');
$color = $conn->real_escape_string($item['color'] ?? '');
$series = $conn->real_escape_string($item['series'] ?? '');
$number = $conn->real_escape_string($item['number'] ?? '');
$storage_location = $conn->real_escape_string($item['storage_location'] ?? '');
$notes = $conn->real_escape_string($item['notes'] ? 'Dari wishlist: ' . $item['notes'] : 'Dari wishlist');
$photos = $item['photos'] ?: '[]';

$insertSql = "INSERT INTO collections (brand, model, year, scale, color, series, number, `condition`, storage_location, notes, photos, date_obtained) 
              VALUES ('$brand', '$model', $year, '$scale', '$color', '$series', '$number', 'Mint in Box', '$storage_location', '$notes', '$photos', NOW())";

if ($conn->query($insertSql)) {
    // Hapus dari wishlist
    $deleteSql = "DELETE FROM wishlists WHERE id=$wishlistId";
    $conn->query($deleteSql);
    
    echo json_encode(['success' => true, 'message' => 'Berhasil dipindahkan ke Koleksi!']);
} else {
    echo json_encode(['success' => false, 'message' => 'Gagal pindah: ' . $conn->error]);
}
?>