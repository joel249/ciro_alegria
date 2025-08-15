<?php
// backend-php/get_evaluaciones.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://127.0.0.1:5500');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include 'config.php';

$response = [];

$teacherId = $_GET['teacherId'] ?? null;

if (!$teacherId) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'ID de profesor no proporcionado.']);
    exit;
}

$sql = "
    SELECT 
        e.id_evaluacion, 
        e.calificacion, 
        e.comentarios, 
        e.fecha_evaluacion, 
        u.nombre_completo AS nombre_estudiante
    FROM 
        evaluaciones e
    JOIN 
        usuarios u ON e.id_estudiante = u.id_usuario
    WHERE 
        e.id_profesor = ?
    ORDER BY e.fecha_evaluacion DESC
";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $teacherId);
$stmt->execute();
$result = $stmt->get_result();

$evaluaciones = [];
while ($row = $result->fetch_assoc()) {
    $evaluaciones[] = $row;
}

$response['success'] = true;
$response['evaluaciones'] = $evaluaciones;

$stmt->close();
$conn->close();

echo json_encode($response);
?>