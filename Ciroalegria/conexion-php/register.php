<?php
// backend-php/register.php
header('Content-Type: application/json'); // Indicar que la respuesta será JSON
header('Access-Control-Allow-Origin: http://127.0.0.1:5500'); // Permite solicitudes desde tu frontend (Live Server)
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Manejar la solicitud OPTIONS previa al POST (preflight request de CORS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include 'config.php'; // Incluir el archivo de conexión a la base de datos

$data = json_decode(file_get_contents('php://input'), true);

$name = $data['name'] ?? '';
$email = $data['email'] ?? '';
$password = $data['password'] ?? '';
$userType = $data['userType'] ?? '';
$specialtyName = $data['specialty'] ?? ''; // El nombre de la especialidad desde el frontend

// Validación básica
if (empty($name) || empty($email) || empty($password) || empty($userType) || empty($specialtyName)) {
    echo json_encode(['message' => 'Por favor, completa todos los campos.']);
    exit();
}

// Verificar si el email ya existe
$stmt = $conn->prepare("SELECT email FROM usuarios WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows > 0) {
    echo json_encode(['message' => 'Este email ya está registrado.']);
    $stmt->close();
    $conn->close();
    exit();
}
$stmt->close();

// Hashear la contraseña
$password_hash = password_hash($password, PASSWORD_DEFAULT); // Usa PASSWORD_DEFAULT para un hashing seguro

$id_especialidad = NULL;
// Si no es un admin, intentar obtener el id_especialidad
if ($userType !== 'admin') {
    // Buscar el id_especialidad por su nombre
    $stmt = $conn->prepare("SELECT id_especialidad FROM especialidades WHERE nombre = ?");
    $stmt->bind_param("s", $specialtyName);
    $stmt->execute();
    $stmt->bind_result($fetched_id_especialidad);
    $stmt->fetch();
    $stmt->close();

    if ($fetched_id_especialidad) {
        $id_especialidad = $fetched_id_especialidad;
    } else {
        // Manejar el caso si la especialidad no se encuentra (opcional, podría ser un error)
        // Por simplicidad, si no se encuentra, id_especialidad sigue siendo NULL
        // o podrías enviar un error: echo json_encode(['message' => 'Especialidad no encontrada.']); exit();
    }
}


// Insertar el nuevo usuario
$stmt = $conn->prepare("INSERT INTO usuarios (nombre_completo, email, password_hash, tipo_usuario, id_especialidad) VALUES (?, ?, ?, ?, ?)");
// 's' para string, 'i' para integer (o null), 's' para string
$stmt->bind_param("ssssi", $name, $email, $password_hash, $userType, $id_especialidad);

if ($stmt->execute()) {
    echo json_encode(['message' => 'Registro exitoso.']);
} else {
    echo json_encode(['message' => 'Error al registrar usuario: ' . $stmt->error]);
}

$stmt->close();
$conn->close();
?>