<?php
// backend-php/delete_user.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://127.0.0.1:5500');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include 'config.php';

$response = array();
$data = json_decode(file_get_contents('php://input'), true);
$userId = $data['id'] ?? null;

if ($userId) {
    $stmt = $conn->prepare("DELETE FROM usuarios WHERE id_usuario = ?");
    $stmt->bind_param("i", $userId);

    if ($stmt->execute()) {
        $response['success'] = true;
        $response['message'] = "Usuario eliminado correctamente.";
    } else {
        $response['success'] = false;
        $response['message'] = "Error al eliminar el usuario: " . $stmt->error;
    }
    $stmt->close();
} else {
    $response['success'] = false;
    $response['message'] = "ID de usuario no proporcionado.";
}

$conn->close();
echo json_encode($response);
?>