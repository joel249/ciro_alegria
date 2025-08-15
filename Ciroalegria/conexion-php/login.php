<?php
// backend-php/login.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://127.0.0.1:5500');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

$email = $data['email'] ?? '';
$password = $data['password'] ?? '';

if (empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode(['message' => 'Por favor, ingresa tu email y contraseña.']);
    exit();
}

$stmt = $conn->prepare("SELECT id_usuario, nombre_completo, email, password_hash, tipo_usuario, id_especialidad FROM usuarios WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(401);
    echo json_encode(['message' => 'Credenciales inválidas.']);
    $stmt->close();
    $conn->close();
    exit();
}

$user = $result->fetch_assoc();

if (password_verify($password, $user['password_hash'])) {
    $responseUser = [
        'id' => $user['id_usuario'],
        'name' => $user['nombre_completo'],
        'email' => $user['email'],
        'userType' => $user['tipo_usuario'],
        'specialtyId' => $user['id_especialidad']
    ];
    http_response_code(200);
    echo json_encode(['message' => 'Inicio de sesión exitoso.', 'user' => $responseUser]);
} else {
    http_response_code(401);
    echo json_encode(['message' => 'Credenciales inválidas.']);
}

$stmt->close();
$conn->close();
?>