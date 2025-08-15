const API_BASE_URL = 'http://localhost/Frank-David-Escobedo/Ciroalegria/conexion-php';

let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// Inicialización cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    if (currentUser) {
        showUserInterface(currentUser);
    }
});

function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
        modal.style.display = 'block';
        clearModalMessages(id);
    }
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
        modal.style.display = 'none';
        clearModalMessages(id);
        const form = modal.querySelector('form');
        if (form) form.reset();
    }
}

function clearModalMessages(modalId) {
    const modal = document.getElementById(modalId);
    const successMsg = modal.querySelector('.success-message');
    const errorMsg = modal.querySelector('.error-message');
    if (successMsg) successMsg.style.display = 'none';
    if (errorMsg) errorMsg.style.display = 'none';
}

// Cerrar modales al hacer click fuera
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = "none";
            clearModalMessages(modal.id);
        }
    });
};

// FUNCIÓN showMessage (ÚNICA VERSIÓN)
function showMessage(elementId, message, type = 'info') {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.className = 'message';
        if (type === 'error') {
            element.classList.add('error-message');
        } else if (type === 'success') {
            element.classList.add('success-message');
        }
        element.style.display = 'block';
        
        setTimeout(() => {
            element.style.display = 'none';
            element.className = 'message';
        }, 5000);
    }
}

// REGISTRO - Event Listener (ÚNICO)
document.getElementById('registerForm').addEventListener('submit', handleRegister);

async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim().toLowerCase();
    const password = document.getElementById('registerPassword').value;
    const userType = document.getElementById('registerUserType').value;
    
    const specialtyElement = document.getElementById('registerSpecialty');
    let specialty = specialtyElement ? specialtyElement.options[specialtyElement.selectedIndex].text : '';

    if (userType === 'admin') {
        specialty = 'admin_specialty_placeholder';
    }

    if (!name || !email || !password || !userType || !specialty) {
        showMessage('registerError', 'Por favor, completa todos los campos.', 'error');
        return;
    }

    if (!validateRegistration(name, email, password, userType, specialty)) return;

    try {
        const response = await fetch(`${API_BASE_URL}/register.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, email, password, userType, specialty }),
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('registerSuccess', data.message, 'success');
            setTimeout(() => {
                closeModal('registerModal');
                openModal('loginModal');
            }, 2000);
        } else {
            showMessage('registerError', data.message || 'Error en el registro.', 'error');
        }
    } catch (error) {
        console.error('Error de red al registrar:', error);
        showMessage('registerError', 'Error de conexión con el servidor.', 'error');
    }
}

function validateRegistration(name, email, password, userType, specialty) {
    if (name.length < 2) {
        showMessage('registerError', "Nombre muy corto.", 'error');
        return false;
    }
    if (!isValidEmail(email)) {
        showMessage('registerError', "Email inválido.", 'error');
        return false;
    }
    if (password.length < 6) {
        showMessage('registerError', "Contraseña muy corta.", 'error');
        return false;
    }
    if (!userType) {
        showMessage('registerError', "Selecciona tipo de usuario.", 'error');
        return false;
    }
    if (!specialty) {
        showMessage('registerError', "Selecciona una especialidad.", 'error');
        return false;
    }
    return true;
}

// LOGIN - Event Listener
document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        showMessage('loginError', 'Por favor, ingresa tu email y contraseña.', 'error');
        return;
    }

    await handleLogin(email, password);
});

// FUNCIÓN handleLogin (LA QUE FALTABA)
async function handleLogin(email, password) {
    try {
        console.log('Intentando login con:', email); // Debug
        
        const response = await fetch(`${API_BASE_URL}/login.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        console.log('Respuesta del servidor:', response.status); // Debug
        const data = await response.json();
        console.log('Datos recibidos:', data); // Debug

        if (response.ok) {
            showMessage('loginSuccess', data.message, 'success');
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            showUserInterface(currentUser);
            setTimeout(() => closeModal('loginModal'), 1000);
        } else {
            showMessage('loginError', data.message || 'Error al iniciar sesión.', 'error');
        }
    } catch (error) {
        console.error('Error de red al iniciar sesión:', error);
        showMessage('loginError', 'Error de conexión con el servidor.', 'error');
    }
}

function createUserIndicator(user) {
    const existing = document.querySelector('.user-indicator');
    if (existing) existing.remove();

    const indicator = document.createElement('div');
    indicator.className = 'user-indicator';
    indicator.innerHTML = `<span>Hola, ${user.name}</span>
        <button class="btn btn-secondary" onclick="logout()">
        <i class="fas fa-sign-out-alt"></i> Cerrar Sesión</button>`;
    document.querySelector('.header-content').appendChild(indicator);
}

function showUserInterface(user) {
    document.querySelector('.auth-buttons').style.display = 'none';
    createUserIndicator(user);

    // Ocultar todos los paneles
    const userPanel = document.getElementById('userDashboard');
    const adminPanel = document.getElementById('adminPanel');
    const teacherPanel = document.getElementById('teacherPanel');

    if (userPanel) userPanel.style.display = 'none';
    if (adminPanel) adminPanel.style.display = 'none';
    if (teacherPanel) teacherPanel.style.display = 'none';

    // Mostrar panel según tipo de usuario
    switch (user.userType) {
        case 'admin':
            showAdminPanel();
            break;
        case 'teacher':
            showTeacherPanel(user);
            break;
        case 'student':
            showUserDashboard(user);
            break;
        default:
            console.warn('Tipo de usuario desconocido:', user.userType);
    }
}


function showAdminPanel() {
    document.getElementById('adminPanel').style.display = 'block';
    document.getElementById('adminPanel').scrollIntoView({ behavior: 'smooth' });
    fetchAndDisplayUsers(); // <--- AÑADE ESTO
}

// Función para obtener y mostrar los usuarios y sus conteos
async function fetchAndDisplayUsers() {
    const usersTableBody = document.getElementById('usersTableBody');
    usersTableBody.innerHTML = '<tr><td colspan="6" class="loading-message">Cargando usuarios...</td></tr>';

    try {
        const response = await fetch(`${API_BASE_URL}/get_users.php`);
        const data = await response.json();

        if (response.ok && data.success) {
            document.getElementById('totalUsers').textContent = data.counts.totalUsers;
            document.getElementById('totalStudents').textContent = data.counts.totalStudents;
            document.getElementById('totalTeachers').textContent = data.counts.totalTeachers;

            usersTableBody.innerHTML = '';
            data.users.forEach(user => {
                const row = `
                    <tr data-user-id="${user.id_usuario}" data-specialty-id="${user.id_especialidad}" data-user-type="${user.tipo_usuario}">
                        <td>${user.nombre_completo}</td>
                        <td>${user.email}</td>
                        <td>${getUserTypeLabel(user.tipo_usuario)}</td>
                        <td>${user.nombre_especialidad || 'N/A'}</td>
                        <td>${user.fecha_registro}</td>
                        <td>
                            <button class="btn btn-sm btn-edit" onclick="openEditModal(${user.id_usuario})"><i class="fas fa-edit"></i></button>
                            <button class="btn btn-sm btn-delete" onclick="deleteUser(${user.id_usuario})"><i class="fas fa-trash-alt"></i></button>
                        </td>
                    </tr>
                `;
                usersTableBody.innerHTML += row;
            });
        } else {
            usersTableBody.innerHTML = `<tr><td colspan="6" class="error-message">Error: ${data.message}</td></tr>`;
        }
    } catch (error) {
        console.error('Error al obtener usuarios:', error);
        usersTableBody.innerHTML = '<tr><td colspan="6" class="error-message">Error de conexión con el servidor.</td></tr>';
    }
}

// Función para eliminar un usuario
async function deleteUser(userId) {
    if (confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
        try {
            const response = await fetch(`${API_BASE_URL}/delete_user.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ id: userId }),
            });
            const data = await response.json();

            if (data.success) {
                alert(data.message);
                fetchAndDisplayUsers(); // Refrescar la tabla
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.error('Error al eliminar usuario:', error);
            alert('Error de conexión con el servidor.');
        }
    }
}

// Función para abrir el modal de edición
function openEditModal(userId) {
    const row = document.querySelector(`tr[data-user-id="${userId}"]`);
    if (!row) {
        alert('Usuario no encontrado.');
        return;
    }

    const userName = row.querySelector('td:nth-child(1)').textContent;
    const userEmail = row.querySelector('td:nth-child(2)').textContent;
    const userType = row.dataset.userType; // <-- ¡CORREGIDO AQUÍ!
    const specialtyId = row.dataset.specialtyId;

    // Llenar el modal con los datos del usuario
    document.getElementById('editUserId').value = userId;
    document.getElementById('editName').value = userName;
    document.getElementById('editEmail').value = userEmail;
    document.getElementById('editUserType').value = userType;
    document.getElementById('editSpecialty').value = specialtyId;

    // Mostrar el modal
    openModal('editUserModal');
}

// Event listener para el formulario de edición
document.getElementById('editUserForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const userId = document.getElementById('editUserId').value;
    const fullName = document.getElementById('editName').value;
    const email = document.getElementById('editEmail').value;
    const userType = document.getElementById('editUserType').value;
    const specialtyId = document.getElementById('editSpecialty').value;

    try {
        const response = await fetch(`${API_BASE_URL}/edit_user.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                id: userId,
                fullName,
                email,
                userType,
                specialtyId
            }),
        });

        const data = await response.json();

        if (data.success) {
            showMessage('editUserSuccess', data.message, 'success');
            closeModal('editUserModal');
            fetchAndDisplayUsers(); // Refrescar la tabla
        } else {
            showMessage('editUserError', data.message, 'error');
        }
    } catch (error) {
        console.error('Error al editar usuario:', error);
        showMessage('editUserError', 'Error de conexión con el servidor.', 'error');
    }
});

// ... (código existente, asegúrate de tener las funciones getUserTypeLabel, getSpecialtyLabel, etc.)

// Modifica esta función para cargar los datos del profesor
function showTeacherPanel(user) {
    document.getElementById('teacherPanel').style.display = 'block';
    document.getElementById('teacherPanel').scrollIntoView({ behavior: 'smooth' });
    
    // Asumiendo que el objeto 'user' tiene el 'id' del usuario logueado
    if (user && user.id) {
        fetchAndDisplayStudentsForTeacher(user.id);
    }
}

// Función para obtener y mostrar la lista de estudiantes para un profesor
async function fetchAndDisplayStudentsForTeacher(teacherId) {
    const studentsTableBody = document.getElementById('studentsTableBody'); 
    if (!studentsTableBody) return;
    
    studentsTableBody.innerHTML = '<tr><td colspan="4" class="loading-message">Cargando estudiantes...</td></tr>';

    try {
        const response = await fetch(`${API_BASE_URL}/panel_teacher.php?teacherId=${teacherId}`);
        const data = await response.json();

        if (response.ok && data.success) {
            studentsTableBody.innerHTML = '';
            if (data.students.length > 0) {
                data.students.forEach(student => {
                    const row = `
                        <tr>
                            <td>${student.nombre_completo}</td>
                            <td>${student.email}</td>
                            <td>${student.nombre_especialidad || 'N/A'}</td>
                            <td>
                                <button class="btn btn-sm btn-view-progress"><i class="fas fa-eye"></i></button>
                            </td>
                        </tr>
                    `;
                    studentsTableBody.innerHTML += row;
                });
            } else {
                 studentsTableBody.innerHTML = '<tr><td colspan="4" class="empty-message">No hay estudiantes asignados a tu especialidad.</td></tr>';
            }
        } else {
            studentsTableBody.innerHTML = `<tr><td colspan="4" class="error-message">Error: ${data.message}</td></tr>`;
        }
    } catch (error) {
        console.error('Error al obtener estudiantes:', error);
        studentsTableBody.innerHTML = '<tr><td colspan="4" class="error-message">Error de conexión con el servidor.</td></tr>';
    }
}

function showUserDashboard(user) {
    const userNameEl = document.getElementById('userName');
    const panel = document.getElementById('userDashboard');

    if (userNameEl && panel) {
        userNameEl.textContent = user.name;
        panel.style.display = 'block';
        panel.scrollIntoView({ behavior: 'smooth' });
    } else {
        console.warn("Panel de estudiante no encontrado.");
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    
    const indicator = document.querySelector('.user-indicator');
    if (indicator) indicator.remove();
    
    document.querySelector('.auth-buttons').style.display = 'flex';
    document.getElementById('userDashboard').style.display = 'none';
    document.getElementById('adminPanel').style.display = 'none';
    document.getElementById('teacherPanel').style.display = 'none';
    
    document.getElementById('inicio').scrollIntoView({ behavior: 'smooth' });
    alert('Sesión cerrada correctamente.');
}

function scrollToSection(id) {
    const section = document.getElementById(id);
    if (section) section.scrollIntoView({ behavior: 'smooth' });
}

function toggleMobileMenu() {
    document.getElementById('navMenu').classList.toggle('active');
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function getUserTypeLabel(type) {
    return { student: 'Estudiante', teacher: 'Profesor', admin: 'Administrador' }[type] || type;
}

function getSpecialtyLabel(specialty) {
    return {
        confeccion: 'Confección Textil',
        panaderia: 'Panadería y Pastelería',
        computacion: 'Computación e Informática',
        administracion: 'Administración'
    }[specialty] || specialty;
}
