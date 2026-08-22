<?php
require 'config.php';

// Hitung priority dari wishlists
$prioritySql = "SELECT priority, COUNT(*) as count FROM wishlists GROUP BY priority";
$priorityResult = $conn->query($prioritySql);

$priorityStats = ['high' => 0, 'medium' => 0, 'low' => 0];
while ($row = $priorityResult->fetch_assoc()) {
    $priorityStats[$row['priority']] = (int)$row['count'];
}

// Hitung total collections
$colResult = $conn->query("SELECT COUNT(*) as total FROM collections");
$totalCollection = $colResult->fetch_assoc()['total'];

// Hitung total wishlists
$wishResult = $conn->query("SELECT COUNT(*) as total FROM wishlists");
$totalWishlist = $wishResult->fetch_assoc()['total'];

// Hitung dari wishlist
$obtainedResult = $conn->query("SELECT COUNT(*) as total FROM collections WHERE notes LIKE '%Dari wishlist%'");
$obtained = $obtainedResult->fetch_assoc()['total'];

echo json_encode([
    'success' => true,
    'totalCollection' => $totalCollection,
    'totalWishlist' => $totalWishlist,
    'obtainedFromWishlist' => $obtained,
    'wishlistByPriority' => $priorityStats
]);
?>