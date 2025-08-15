<?php
// backend-php/get_users.php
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

// Conteo de usuarios
$count_users_sql = "SELECT COUNT(*) AS total_users FROM usuarios";
$count_students_sql = "SELECT COUNT(*) AS total_students FROM usuarios WHERE tipo_usuario = 'student'";
$count_teachers_sql = "SELECT COUNT(*) AS total_teachers FROM usuarios WHERE tipo_usuario = 'teacher'";

$total_users_result = $conn->query($count_users_sql)->fetch_assoc();
$total_students_result = $conn->query($count_students_sql)->fetch_assoc();
$total_teachers_result = $conn->query($count_teachers_sql)->fetch_assoc();

$response['counts'] = [
    'totalUsers' => $total_users_result['total_users'],
    'totalStudents' => $total_students_result['total_students'],
    'totalTeachers' => $total_teachers_result['total_teachers']
];

// Consulta para obtener todos los usuarios, incluyendo el nombre de la especialidad
$sql = "
    SELECT 
        u.id_usuario, 
        u.nombre_completo, 
        u.email, 
        u.tipo_usuario,
        e.nombre AS nombre_especialidad,
        u.fecha_registro
    FROM 
        usuarios u
    LEFT JOIN 
        especialidades e ON u.id_especialidad = e.id_especialidad
    ORDER BY u.fecha_registro DESC
";

$result = $conn->query($sql);

if ($result) {
    $users = array();
    while ($row = $result->fetch_assoc()) {
        $users[] = $row;
    }
    $response['success'] = true;
    $response['users'] = $users;
} else {
    $response['success'] = false;
    $response['message'] = "Error al obtener usuarios: " . $conn->error;
}

$conn->close();

echo json_encode($response);
?>