<?php
// backend-php/get_students_for_teacher.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://127.0.0.1:5500');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include 'config.php';

$response = array();

// Suponiendo que el ID de especialidad del profesor es el mismo que el del estudiante
$teacher_id = $_GET['teacherId'] ?? '';

if (empty($teacher_id)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'ID de profesor no proporcionado.']);
    exit;
}

// Primero, obtener el ID de especialidad del profesor
$stmt = $conn->prepare("SELECT id_especialidad FROM usuarios WHERE id_usuario = ? AND tipo_usuario = 'teacher'");
$stmt->bind_param("i", $teacher_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $teacher = $result->fetch_assoc();
    $specialtyId = $teacher['id_especialidad'];

    // Luego, obtener los estudiantes de esa misma especialidad
    $sql = "
        SELECT 
            u.id_usuario, 
            u.nombre_completo, 
            u.email, 
            e.nombre AS nombre_especialidad
        FROM 
            usuarios u
        LEFT JOIN 
            especialidades e ON u.id_especialidad = e.id_especialidad
        WHERE
            u.tipo_usuario = 'student' AND u.id_especialidad = ?
        ORDER BY u.nombre_completo ASC
    ";

    $stmt_students = $conn->prepare($sql);
    $stmt_students->bind_param("i", $specialtyId);
    $stmt_students->execute();
    $result_students = $stmt_students->get_result();

    $students = [];
    while ($row = $result_students->fetch_assoc()) {
        $students[] = $row;
    }
    
    $response['success'] = true;
    $response['students'] = $students;
    $stmt_students->close();

} else {
    $response['success'] = false;
    $response['message'] = "Profesor no encontrado o sin especialidad asignada.";
}

$stmt->close();
$conn->close();

echo json_encode($response);
?>