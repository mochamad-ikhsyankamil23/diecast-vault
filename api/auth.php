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

$action = $_GET['action'] ?? '';

switch ($action) {
    case 'register':
        $input = json_decode(file_get_contents('php://input'), true);
        $username = $conn->real_escape_string(trim($input['username'] ?? ''));
        $email = $conn->real_escape_string(trim($input['email'] ?? ''));
        $password = $conn->real_escape_string($input['password'] ?? '');
        
        if (empty($username) || empty($email) || empty($password)) {
            echo json_encode(['success' => false, 'message' => 'Semua field wajib diisi!']);
            exit;
        }
        
        // Cek email duplikat
        $check = $conn->query("SELECT id FROM users WHERE email='$email'");
        if ($check && $check->num_rows > 0) {
            echo json_encode(['success' => false, 'message' => 'Email sudah terdaftar!']);
            exit;
        }
        
        $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
        
        $sql = "INSERT INTO users (username, email, password) VALUES ('$username', '$email', '$hashedPassword')";
        
        if ($conn->query($sql)) {
            $userId = $conn->insert_id;
            echo json_encode([
                'success' => true,
                'message' => 'Registrasi berhasil!',
                'user' => ['id' => $userId, 'username' => $username, 'email' => $email]
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Gagal registrasi: ' . $conn->error]);
        }
        break;
        
    case 'login':
        $input = json_decode(file_get_contents('php://input'), true);
        $email = $conn->real_escape_string(trim($input['email'] ?? ''));
        $password = $conn->real_escape_string($input['password'] ?? '');
        
        if (empty($email) || empty($password)) {
            echo json_encode(['success' => false, 'message' => 'Email & password wajib diisi!']);
            exit;
        }
        
        $sql = "SELECT * FROM users WHERE email='$email'";
        $result = $conn->query($sql);
        
        if ($result && $result->num_rows > 0) {
            $user = $result->fetch_assoc();
            if (password_verify($password, $user['password'])) {
                unset($user['password']); // Jangan kirim password
                echo json_encode([
                    'success' => true,
                    'message' => 'Login berhasil!',
                    'user' => $user
                ]);
            } else {
                echo json_encode(['success' => false, 'message' => 'Password salah!']);
            }
        } else {
            echo json_encode(['success' => false, 'message' => 'Email tidak ditemukan!']);
        }
        break;
        
    default:
        echo json_encode(['success' => false, 'message' => 'Action tidak valid']);
        break;
}
?>