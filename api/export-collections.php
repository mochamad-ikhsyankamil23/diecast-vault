<?php
header('Content-Type: application/vnd.ms-excel');
header('Content-Disposition: attachment; filename="collections_export.xls"');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require 'config.php';

$sql = "SELECT id, brand, model, year, scale, color, series, number, `condition`, storage_location, notes, date_added 
        FROM collections 
        ORDER BY date_added DESC";

$result = $conn->query($sql);

// Header Excel
echo "ID\tBrand\tModel\tYear\tScale\tColor\tSeries\tNumber\tCondition\tStorage Location\tNotes\tDate Added\n";

while ($row = $result->fetch_assoc()) {
    echo $row['id'] . "\t";
    echo $row['brand'] . "\t";
    echo $row['model'] . "\t";
    echo ($row['year'] ?? '-') . "\t";
    echo $row['scale'] . "\t";
    echo $row['color'] . "\t";
    echo $row['series'] . "\t";
    echo $row['number'] . "\t";
    echo $row['condition'] . "\t";
    echo $row['storage_location'] . "\t";
    echo $row['notes'] . "\t";
    echo $row['date_added'] . "\n";
}
?>