<?php
// backend-php/add_evaluacion.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://127.0.0.1:5500');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include 'config.php';

$response = [];

$data = json_decode(file_get_contents('php://input'), true);

$studentId = $data['studentId'] ?? null;
$teacherId = $data['teacherId'] ?? null;
$calificacion = $data['calificacion'] ?? null;
$comentarios = $data['comentarios'] ?? '';

if (!$studentId || !$teacherId || !$calificacion) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Datos incompletos.']);
    exit;
}

$stmt = $conn->prepare("INSERT INTO evaluaciones (id_estudiante, id_profesor, calificacion, comentarios) VALUES (?, ?, ?, ?)");
$stmt->bind_param("iids", $studentId, $teacherId, $calificacion, $comentarios);

if ($stmt->execute()) {
    $response['success'] = true;
    $response['message'] = "Evaluación guardada correctamente.";
} else {
    $response['success'] = false;
    $response['message'] = "Error al guardar la evaluación: " . $stmt->error;
}

$stmt->close();
$conn->close();

echo json_encode($response);
?>