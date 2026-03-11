<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$action = $_GET['action'] ?? '';
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$input = json_decode(file_get_contents('php://input') ?: '[]', true);
if (!is_array($input)) {
    $input = [];
}

try {
    switch ($action) {
        case 'login':
            ensureMethod($method, 'POST');
            response(login($input));
            break;
        case 'dashboard':
            response(dashboard($_GET['role'] ?? 'staff'));
            break;
        case 'students':
            response(students());
            break;
        case 'save_student':
            ensureMethod($method, 'POST');
            response(saveStudent($input));
            break;
        case 'student_history':
            response(studentHistory((int)($_GET['student_id'] ?? 0)));
            break;
        case 'patient_profile':
            response(patientProfile((int)($_GET['student_id'] ?? 0)));
            break;
        case 'delete_patient':
            ensureMethod($method, 'POST');
            response(deletePatient((int)($input['id'] ?? 0)));
            break;
        case 'beds':
            response(beds());
            break;
        case 'admissions':
            response(admissions());
            break;
        case 'vital_signs':
            response(vitalSigns());
            break;
        case 'under_observation':
            response(underObservation());
            break;
        case 'observation_history':
            response(observationHistory($_GET));
            break;
        case 'delete_observation_history':
            ensureMethod($method, 'POST');
            response(deleteObservationHistory($input));
            break;
        case 'delete_observation_history_item':
            ensureMethod($method, 'POST');
            response(deleteObservationHistoryItem($input));
            break;
        case 'observation_timeline':
            response(observationTimeline((int)($_GET['session_id'] ?? 0)));
            break;
        case 'observation_control':
            ensureMethod($method, 'POST');
            response(observationControl($input));
            break;
        case 'quick_admit':
            ensureMethod($method, 'POST');
            response(quickAdmit($input));
            break;
        case 'discharge':
            ensureMethod($method, 'POST');
            response(discharge((int)($input['admission_id'] ?? 0)));
            break;
        case 'update_vitals':
            ensureMethod($method, 'POST');
            response(updateVitals($input));
            break;
        case 'delete_vital_sign':
            ensureMethod($method, 'POST');
            response(deleteVitalSign((int)($input['admission_id'] ?? 0)));
            break;
        case 'treatments':
            response(treatments());
            break;
        case 'add_treatment':
            ensureMethod($method, 'POST');
            response(addTreatment($input));
            break;
        case 'delete_treatment':
            ensureMethod($method, 'POST');
            response(deleteTreatment((int)($input['treatment_id'] ?? 0)));
            break;
        case 'medicines':
            response(medicines());
            break;
        case 'save_medicine':
            ensureMethod($method, 'POST');
            response(saveMedicine($input));
            break;
        case 'add_stock':
            ensureMethod($method, 'POST');
            response(addStock($input));
            break;
        case 'remove_medicine':
            ensureMethod($method, 'POST');
            response(removeMedicine((int)($input['medicine_id'] ?? 0)));
            break;
        case 'medicine_history':
            response(medicineHistory());
            break;
        case 'certificate_templates':
            response(certificateTemplates());
            break;
        case 'certificates':
            response(certificates());
            break;
        case 'generate_certificate':
            ensureMethod($method, 'POST');
            response(generateCertificate($input));
            break;
        case 'approve_certificate':
            ensureMethod($method, 'POST');
            response(approveCertificate($input));
            break;
        case 'reports':
            response(reports());
            break;
        case 'report_schedule':
            response(reportSchedule());
            break;
        case 'save_report_schedule':
            ensureMethod($method, 'POST');
            response(saveReportSchedule($input));
            break;
        case 'staff':
            response(staff());
            break;
        case 'save_staff':
            ensureMethod($method, 'POST');
            response(saveStaff($input));
            break;
        case 'toggle_staff_status':
            ensureMethod($method, 'POST');
            response(toggleStaffStatus((int)($input['id'] ?? 0)));
            break;
        case 'delete_staff':
            ensureMethod($method, 'POST');
            response(deleteStaff((int)($input['id'] ?? 0), (int)($input['actor_id'] ?? 0)));
            break;
        case 'settings':
            response(settings());
            break;
        case 'save_settings':
            ensureMethod($method, 'POST');
            response(saveSettings($input));
            break;
        case 'backup_system':
            ensureMethod($method, 'POST');
            response(backupSystem($input));
            break;
        case 'restore_system':
            ensureMethod($method, 'POST');
            response(restoreSystem($input));
            break;
        case 'save_profile':
            ensureMethod($method, 'POST');
            response(saveProfile($input));
            break;
        case 'save_profile_photo':
            ensureMethod($method, 'POST');
            response(saveProfilePhoto($input));
            break;
        case 'verify_admin_auth_code':
            ensureMethod($method, 'POST');
            response(verifyAdminAuthCode($input));
            break;
        case 'change_admin_auth_code':
            ensureMethod($method, 'POST');
            response(changeAdminAuthCode($input));
            break;
        case 'request_password_code':
            ensureMethod($method, 'POST');
            response(requestPasswordCode($input));
            break;
        case 'verify_password_code':
            ensureMethod($method, 'POST');
            response(verifyPasswordCode($input));
            break;
        case 'notifications':
            response(notifications((int)($_GET['user_id'] ?? 0), (string)($_GET['category'] ?? ''), (string)($_GET['status'] ?? 'all')));
            break;
        case 'mark_notification_read':
            ensureMethod($method, 'POST');
            response(markNotificationRead((int)($input['notification_id'] ?? 0), (int)($input['user_id'] ?? 0)));
            break;
        case 'mark_all_notifications_read':
            ensureMethod($method, 'POST');
            response(markAllNotificationsRead((int)($input['user_id'] ?? 0), (string)($input['category'] ?? '')));
            break;
        case 'delete_all_notifications':
            ensureMethod($method, 'POST');
            response(deleteAllNotifications(
                (int)($input['user_id'] ?? 0),
                (string)($input['category'] ?? ''),
                (string)($input['status'] ?? 'all')
            ));
            break;
        case 'sync_stamp':
            response(syncStamp());
            break;
        default:
            throw new RuntimeException('Unknown API action.');
    }
} catch (Throwable $e) {
    errorResponse($e->getMessage(), 400);
}

function ensureMethod(string $actual, string $expected): void
{
    if ($actual !== strtoupper($expected)) {
        throw new RuntimeException('Invalid request method.');
    }
}

function response($data, string $message = 'OK', int $status = 200): void
{
    http_response_code($status);
    echo json_encode([
        'success' => true,
        'message' => $message,
        'data' => $data,
    ]);
    exit;
}

function errorResponse(string $message, int $status = 400): void
{
    http_response_code($status);
    echo json_encode([
        'success' => false,
        'message' => $message,
        'data' => null,
    ]);
    exit;
}

function login(array $payload): array
{
    ensureUserProfilePhotoColumn();

    $email = trim((string)($payload['email'] ?? ''));
    $password = (string)($payload['password'] ?? '');
    if ($email === '' || $password === '') {
        throw new RuntimeException('Email and password are required.');
    }

    $stmt = db()->prepare('SELECT id, staff_id, name, role, email, status, profile_photo, password FROM users WHERE email = :email LIMIT 1');
    $stmt->execute(['email' => $email]);
    $user = $stmt->fetch();
    if (!$user || $user['status'] !== 'active') {
        throw new RuntimeException('Invalid or inactive account.');
    }
    if (!hash_equals((string)$user['password'], $password)) {
        throw new RuntimeException('Invalid email or password.');
    }

    unset($user['password']);
    return $user;
}

function dashboard(string $role): array
{
    refreshMedicineStatuses();
    synchronizeObservationStates();
    generateSystemNotifications();

    if ($role === 'admin') {
        $totalPatientsToday = (int)scalar('SELECT COUNT(*) FROM admissions WHERE DATE(admission_time) = CURRENT_DATE()');
        $obs = (int)scalar('SELECT COUNT(*) FROM admissions WHERE discharge_time IS NULL AND status = "under_observation"');
        $lowStock = (int)scalar('SELECT COUNT(*) FROM medicines WHERE is_removed = 0 AND status = "low_stock"');
        $expiringSoon = (int)scalar('
            SELECT COUNT(*)
            FROM medicines
            WHERE is_removed = 0
              AND status <> "expired"
              AND expiration_date BETWEEN CURRENT_DATE() AND CURRENT_DATE() + INTERVAL 30 DAY
        ');
        $slipsToday = (int)scalar('SELECT COUNT(*) FROM certificates WHERE DATE(generated_at) = CURRENT_DATE()');
        $activeStaff = (int)scalar('SELECT COUNT(*) FROM users WHERE status = "active"');

        $illness = fetchAll('SELECT month_label, total_cases FROM illness_statistics ORDER BY month_order');
        $caseSums = fetchOne('SELECT SUM(headache) AS headache, SUM(fever) AS fever, SUM(stomach_ache) AS stomach_ache, SUM(injury) AS injury, SUM(others) AS others FROM illness_statistics');
        $inventoryOverview = fetchOne('
            SELECT
                SUM(CASE WHEN status = "in_stock" THEN 1 ELSE 0 END) AS in_stock,
                SUM(CASE WHEN status = "low_stock" THEN 1 ELSE 0 END) AS low_stock,
                SUM(CASE WHEN status = "expired" THEN 1 ELSE 0 END) AS expired
            FROM medicines
            WHERE is_removed = 0
        ');
        $beds = fetchAll('
            SELECT b.id, b.bed_number,
                   COALESCE(a.status, "available") AS status,
                   s.full_name AS student_name,
                   a.admission_time
            FROM beds b
            LEFT JOIN admissions a ON b.current_admission_id = a.id
            LEFT JOIN students s ON a.student_id = s.id
            ORDER BY b.id
        ');

        return [
            'stats' => [
                ['title' => 'Total Patients Today', 'value' => $totalPatientsToday, 'description' => 'All categories', 'icon' => 'PT', 'color' => 'blue'],
                ['title' => 'Patients Under Observation', 'value' => $obs, 'description' => 'Live monitored patients', 'icon' => 'OBS', 'color' => 'orange'],
                ['title' => 'Low Stock Medicines', 'value' => $lowStock, 'description' => 'Needs reorder', 'icon' => 'LOW', 'color' => 'orange'],
                ['title' => 'Expiring Medicines (30d)', 'value' => $expiringSoon, 'description' => 'Review urgently', 'icon' => 'EXP', 'color' => 'red'],
                ['title' => 'Slips Generated Today', 'value' => $slipsToday, 'description' => 'Medical slips issued', 'icon' => 'SLIP', 'color' => 'cyan'],
                ['title' => 'Active Staff Members', 'value' => $activeStaff, 'description' => 'On duty', 'icon' => 'STAFF', 'color' => 'purple'],
            ],
            'illnessStats' => array_map(static fn(array $x): array => ['label' => $x['month_label'], 'value' => (int)$x['total_cases']], $illness),
            'caseDistribution' => [
                ['label' => 'Headache', 'value' => (int)$caseSums['headache']],
                ['label' => 'Fever', 'value' => (int)$caseSums['fever']],
                ['label' => 'Stomach Ache', 'value' => (int)$caseSums['stomach_ache']],
                ['label' => 'Injury', 'value' => (int)$caseSums['injury']],
                ['label' => 'Others', 'value' => (int)$caseSums['others']],
            ],
            'inventoryOverview' => [
                'in_stock' => (int)($inventoryOverview['in_stock'] ?? 0),
                'low_stock' => (int)($inventoryOverview['low_stock'] ?? 0),
                'expired' => (int)($inventoryOverview['expired'] ?? 0),
            ],
            'recentBeds' => $beds,
        ];
    }

    $underObservation = (int)scalar('SELECT COUNT(*) FROM admissions WHERE discharge_time IS NULL AND status = "under_observation"');
    $escalatedCases = (int)scalar('SELECT COUNT(*) FROM observation_sessions WHERE final_status IN ("referred", "follow_up")');
    $slipsToday = (int)scalar('SELECT COUNT(*) FROM certificates WHERE DATE(generated_at) = CURRENT_DATE()');
    $inventoryQuick = fetchOne('
        SELECT
            SUM(CASE WHEN status = "in_stock" THEN 1 ELSE 0 END) AS in_stock,
            SUM(CASE WHEN status = "low_stock" THEN 1 ELSE 0 END) AS low_stock,
            SUM(CASE WHEN status = "expired" THEN 1 ELSE 0 END) AS expired
        FROM medicines
        WHERE is_removed = 0
    ');
    $dailyActivity = fetchAll('
        SELECT activity_type, description, actor_name, created_at
        FROM activities
        WHERE DATE(created_at) = CURRENT_DATE()
        ORDER BY created_at DESC
        LIMIT 8
    ');

    $activePatients = fetchAll('
        SELECT a.id, b.bed_number, a.bed_id, a.status, a.admission_time, s.full_name AS student_name,
               os.id AS observation_session_id, os.duration_seconds, os.ends_at, os.is_paused, os.paused_remaining_seconds, os.status AS observation_status
        FROM admissions a
        INNER JOIN beds b ON a.bed_id = b.id
        INNER JOIN students s ON a.student_id = s.id
        LEFT JOIN observation_sessions os ON os.admission_id = a.id
        WHERE a.discharge_time IS NULL
        ORDER BY b.id
    ');

    $recentTreatments = fetchAll('
        SELECT t.id, t.treatment_given, t.created_at, s.full_name AS student_name, u.name AS nurse_name
        FROM treatments t
        INNER JOIN students s ON t.student_id = s.id
        LEFT JOIN users u ON t.nurse_id = u.id
        ORDER BY t.created_at DESC
        LIMIT 5
    ');

    return [
        'stats' => [
            ['title' => 'Under Observation', 'value' => $underObservation, 'description' => 'Live timers running', 'icon' => 'OBS', 'color' => 'orange'],
            ['title' => 'Slips Generated Today', 'value' => $slipsToday, 'description' => 'Medical slips', 'icon' => 'SLIP', 'color' => 'cyan'],
            ['title' => 'Transferred / Referred', 'value' => $escalatedCases, 'description' => 'Escalated cases', 'icon' => 'XFER', 'color' => 'purple'],
        ],
        'activePatients' => $activePatients,
        'recentTreatments' => $recentTreatments,
        'inventoryQuick' => [
            'in_stock' => (int)($inventoryQuick['in_stock'] ?? 0),
            'low_stock' => (int)($inventoryQuick['low_stock'] ?? 0),
            'expired' => (int)($inventoryQuick['expired'] ?? 0),
        ],
        'dailyActivity' => $dailyActivity,
    ];
}

function students(): array
{
    ensureStudentsGenderColumn();

    return fetchAll('
        SELECT id, student_id, patient_category, full_name, grade_level, section, age, gender, contact_no, medical_history
        FROM students
        WHERE is_deleted = 0
        ORDER BY full_name
    ');
}

function saveStudent(array $payload): array
{
    ensureStudentsGenderColumn();

    $id = (int)($payload['id'] ?? 0);
    $studentId = trim((string)($payload['student_id'] ?? ''));
    $patientCategory = trim((string)($payload['patient_category'] ?? 'Student'));
    $allowedCategories = ['Student', 'Instructor', 'Admin Staff', 'School Staff'];
    if (!in_array($patientCategory, $allowedCategories, true)) {
        $patientCategory = 'Student';
    }

    $fullName = trim((string)($payload['full_name'] ?? ''));
    $gradeLevel = trim((string)($payload['grade_level'] ?? ''));
    $section = trim((string)($payload['section'] ?? ''));
    $age = (int)($payload['age'] ?? 0);
    $gender = trim((string)($payload['gender'] ?? ''));
    $contactNo = trim((string)($payload['contact_no'] ?? ''));
    $history = trim((string)($payload['medical_history'] ?? ''));

    if ($id > 0) {
        $existing = fetchOne('
            SELECT id, student_id, full_name, grade_level, section, age, gender, contact_no, medical_history
            FROM students
            WHERE id = :id AND is_deleted = 0
            LIMIT 1
        ', ['id' => $id]);
        if (!$existing) {
            throw new RuntimeException('Patient record not found.');
        }

        if ($studentId === '') {
            $studentId = trim((string)$existing['student_id']);
        }
        if ($fullName === '') {
            $fullName = trim((string)$existing['full_name']);
        }
        if ($gradeLevel === '') {
            $gradeLevel = trim((string)$existing['grade_level']);
        }
        if ($section === '') {
            $section = trim((string)$existing['section']);
        }
        if ($age <= 0) {
            $age = (int)($existing['age'] ?? 0);
        }
        if ($gender === '') {
            $gender = trim((string)($existing['gender'] ?? ''));
        }
        if ($contactNo === '') {
            $contactNo = trim((string)$existing['contact_no']);
        }
        if ($history === '') {
            $history = trim((string)$existing['medical_history']);
        }

        $duplicate = (int)scalar('
            SELECT COUNT(*)
            FROM students
            WHERE student_id = :student_id
              AND id <> :id
        ', [
            'student_id' => $studentId,
            'id' => $id,
        ]);
        if ($duplicate > 0) {
            throw new RuntimeException('Student ID already exists. Use a different ID.');
        }

        execute('
            UPDATE students
            SET student_id = :student_id,
                patient_category = :patient_category, full_name = :full_name, grade_level = :grade_level, section = :section,
                age = :age, gender = :gender, contact_no = :contact_no, medical_history = :medical_history
            WHERE id = :id AND is_deleted = 0
        ', [
            'id' => $id,
            'student_id' => $studentId,
            'patient_category' => $patientCategory,
            'full_name' => $fullName,
            'grade_level' => $gradeLevel,
            'section' => $section,
            'age' => $age,
            'gender' => $gender === '' ? 'N/A' : $gender,
            'contact_no' => $contactNo,
            'medical_history' => $history,
        ]);

        addActivity('patient', 'Updated patient record for ' . $fullName, 'System');
        return ['updated' => true, 'id' => $id];
    }

    if ($studentId === '') {
        $studentId = generateUniqueStudentId();
    }

    if ($fullName === '') {
        $fullName = 'Unknown Patient';
    }
    if ($gradeLevel === '') {
        $gradeLevel = 'N/A';
    }
    if ($section === '') {
        $section = 'N/A';
    }
    if ($age < 0) {
        $age = 0;
    }
    if ($gender === '') {
        $gender = 'N/A';
    }
    if ($contactNo === '') {
        $contactNo = 'N/A';
    }
    if ($history === '') {
        $history = 'N/A';
    }

    $duplicate = (int)scalar('SELECT COUNT(*) FROM students WHERE student_id = :student_id', ['student_id' => $studentId]);
    if ($duplicate > 0) {
        throw new RuntimeException('Student ID already exists. Use a different ID.');
    }

    execute('
        INSERT INTO students (student_id, patient_category, full_name, grade_level, section, age, gender, contact_no, medical_history, is_deleted, created_at)
        VALUES (:student_id, :patient_category, :full_name, :grade_level, :section, :age, :gender, :contact_no, :medical_history, 0, NOW())
    ', [
        'student_id' => $studentId,
        'patient_category' => $patientCategory,
        'full_name' => $fullName,
        'grade_level' => $gradeLevel,
        'section' => $section,
        'age' => $age,
        'gender' => $gender,
        'contact_no' => $contactNo,
        'medical_history' => $history,
    ]);

    addActivity('patient', 'Added patient record for ' . $fullName, 'System');
    return ['created' => true, 'id' => (int)db()->lastInsertId()];
}

function generateUniqueStudentId(): string
{
    for ($i = 0; $i < 10; $i++) {
        $candidate = 'PT-' . date('ymdHis') . '-' . str_pad((string)random_int(0, 999), 3, '0', STR_PAD_LEFT);
        $exists = (int)scalar('SELECT COUNT(*) FROM students WHERE student_id = :student_id', ['student_id' => $candidate]);
        if ($exists === 0) {
            return $candidate;
        }
        usleep(10000);
    }

    return 'PT-' . strtoupper(bin2hex(random_bytes(4)));
}

function deletePatient(int $id): array
{
    if ($id <= 0) {
        throw new RuntimeException('Invalid patient selected.');
    }

    $active = (int)scalar('SELECT COUNT(*) FROM admissions WHERE student_id = :id AND discharge_time IS NULL', ['id' => $id]);
    if ($active > 0) {
        throw new RuntimeException('Cannot delete patient with active admission.');
    }

    execute('UPDATE students SET is_deleted = 1 WHERE id = :id', ['id' => $id]);
    touchDataSyncStamp();
    addActivity('patient', 'Patient record archived (ID ' . $id . ')', 'System');
    return ['deleted' => true];
}

function patientProfile(int $studentId): array
{
    ensureStudentsGenderColumn();

    if ($studentId <= 0) {
        throw new RuntimeException('Invalid patient selected.');
    }

    $patient = fetchOne('
        SELECT id, student_id, patient_category, full_name, grade_level, section, age, gender, contact_no, medical_history, created_at
        FROM students
        WHERE id = :id AND is_deleted = 0
        LIMIT 1
    ', ['id' => $studentId]);

    if (!$patient) {
        throw new RuntimeException('Patient record not found.');
    }

    $visits = fetchAll('
        SELECT a.id, a.admission_time, a.discharge_time, a.status, a.chief_complaint, b.bed_number,
               TIMESTAMPDIFF(SECOND, a.admission_time, COALESCE(a.discharge_time, NOW())) AS total_seconds
        FROM admissions a
        LEFT JOIN beds b ON b.id = a.bed_id
        WHERE a.student_id = :student_id
        ORDER BY a.admission_time DESC
        LIMIT 50
    ', ['student_id' => $studentId]);

    $logs = fetchAll('
        SELECT t.id, t.created_at, t.treatment_type, t.treatment_given, t.medicine_administered, t.notes,
               COALESCE(u.name, "Unassigned") AS nurse_name
        FROM treatments t
        LEFT JOIN users u ON u.id = t.nurse_id
        WHERE t.student_id = :student_id
        ORDER BY t.created_at DESC
        LIMIT 50
    ', ['student_id' => $studentId]);

    $slips = fetchAll('
        SELECT c.id, c.certificate_type, c.generated_at, c.notes, COALESCE(u.name, "System") AS generated_by_name
        FROM certificates c
        LEFT JOIN users u ON u.id = c.generated_by
        WHERE c.student_id = :student_id
        ORDER BY c.generated_at DESC
        LIMIT 30
    ', ['student_id' => $studentId]);

    return [
        'patient' => $patient,
        'visits' => $visits,
        'treatmentLogs' => $logs,
        'slips' => $slips,
    ];
}

function ensureStudentsGenderColumn(): void
{
    static $isReady = false;
    if ($isReady) {
        return;
    }

    $exists = (int)scalar('
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = "students"
          AND COLUMN_NAME = "gender"
    ');

    if ($exists === 0) {
        execute('ALTER TABLE students ADD COLUMN gender VARCHAR(20) NOT NULL DEFAULT "N/A" AFTER age');
    }

    $isReady = true;
}

function studentHistory(int $studentId): array
{
    if ($studentId <= 0) {
        return [];
    }

    return fetchAll('
        SELECT a.admission_time AS created_at, a.chief_complaint, a.status,
               t.treatment_given, t.medicine_administered, u.name AS nurse_name
        FROM admissions a
        LEFT JOIN treatments t ON t.admission_id = a.id
        LEFT JOIN users u ON t.nurse_id = u.id
        WHERE a.student_id = :student_id
        ORDER BY a.admission_time DESC, t.created_at DESC
        LIMIT 60
    ', ['student_id' => $studentId]);
}

function beds(): array
{
    return fetchAll('SELECT id, bed_number, status, current_admission_id FROM beds ORDER BY id');
}

function admissions(): array
{
    ensureAdmissionsRespiratoryRateColumn();
    synchronizeObservationStates();

    return fetchAll('
        SELECT
            a.id, a.student_id AS student_pk, a.bed_id, a.status, a.admission_time, a.discharge_time, a.chief_complaint,
            a.temperature, a.blood_pressure, a.heart_rate, a.respiratory_rate, a.oxygen_saturation, a.updated_at,
            b.bed_number,
            s.student_id, s.patient_category, s.full_name AS student_name,
            COALESCE(u.name, "Unassigned") AS assigned_nurse,
            os.id AS observation_session_id,
            os.start_time AS observation_start_time,
            os.duration_seconds,
            os.ends_at,
            os.is_paused,
            os.paused_remaining_seconds,
            os.status AS observation_status,
            os.notes AS observation_notes,
            os.final_status
        FROM admissions a
        INNER JOIN beds b ON a.bed_id = b.id
        INNER JOIN students s ON a.student_id = s.id
        LEFT JOIN users u ON a.assigned_nurse_id = u.id
        LEFT JOIN observation_sessions os ON os.admission_id = a.id
        WHERE a.discharge_time IS NULL
          AND s.is_deleted = 0
        ORDER BY b.id
    ');
}

function vitalSigns(): array
{
    ensureAdmissionsRespiratoryRateColumn();
    synchronizeObservationStates();

    return fetchAll('
        SELECT
            a.id, a.student_id AS student_pk, a.bed_id, a.status, a.admission_time, a.discharge_time, a.chief_complaint,
            a.temperature, a.blood_pressure, a.heart_rate, a.respiratory_rate, a.oxygen_saturation, a.updated_at,
            b.bed_number,
            s.student_id, s.patient_category, s.full_name AS student_name,
            COALESCE(u.name, "Unassigned") AS assigned_nurse
        FROM admissions a
        INNER JOIN beds b ON a.bed_id = b.id
        INNER JOIN students s ON a.student_id = s.id
        LEFT JOIN users u ON a.assigned_nurse_id = u.id
        WHERE s.is_deleted = 0
        ORDER BY COALESCE(a.updated_at, a.admission_time) DESC, a.id DESC
    ');
}

function quickAdmit(array $payload): array
{
    ensureAdmissionsRespiratoryRateColumn();
    $studentPk = (int)($payload['student_id'] ?? 0);
    $bedId = (int)($payload['bed_id'] ?? 0);
    $status = 'under_observation';
    $complaint = trim((string)($payload['chief_complaint'] ?? ''));
    $temp = (float)($payload['temperature'] ?? 36.8);
    $bp = trim((string)($payload['blood_pressure'] ?? '120/80'));
    $hr = (int)($payload['heart_rate'] ?? 80);
    $rr = (int)($payload['respiratory_rate'] ?? 20);
    $o2 = (int)($payload['oxygen_saturation'] ?? 98);

    if ($studentPk <= 0 || $bedId <= 0 || $complaint === '') {
        throw new RuntimeException('Incomplete admission details.');
    }

    $student = fetchOne('SELECT id, full_name FROM students WHERE id = :id AND is_deleted = 0 LIMIT 1', ['id' => $studentPk]);
    if (!$student) {
        throw new RuntimeException('Patient not found.');
    }

    $bed = fetchOne('SELECT id, bed_number, status, current_admission_id FROM beds WHERE id = :id', ['id' => $bedId]);
    if (!$bed) {
        throw new RuntimeException('Invalid bed selected.');
    }
    if ($bed['status'] !== 'available' || !empty($bed['current_admission_id'])) {
        throw new RuntimeException('Selected bed is not available.');
    }

    $admittedBy = (int)scalar('SELECT id FROM users WHERE role = "admin" AND status = "active" ORDER BY id LIMIT 1');
    $nurseId = (int)scalar('SELECT id FROM users WHERE role = "staff" AND status = "active" ORDER BY id LIMIT 1');

    execute('
        INSERT INTO admissions (
            student_id, bed_id, admitted_by, assigned_nurse_id, admission_time, chief_complaint, status,
            temperature, blood_pressure, heart_rate, respiratory_rate, oxygen_saturation, notes, updated_at
        )
        VALUES (
            :student_id, :bed_id, :admitted_by, :assigned_nurse_id, NOW(), :chief_complaint, :status,
            :temperature, :blood_pressure, :heart_rate, :respiratory_rate, :oxygen_saturation, "", NOW()
        )
    ', [
        'student_id' => $studentPk,
        'bed_id' => $bedId,
        'admitted_by' => $admittedBy,
        'assigned_nurse_id' => $nurseId,
        'chief_complaint' => $complaint,
        'status' => $status,
        'temperature' => $temp,
        'blood_pressure' => $bp,
        'heart_rate' => $hr,
        'respiratory_rate' => $rr,
        'oxygen_saturation' => $o2,
    ]);

    $admissionId = (int)db()->lastInsertId();
    $bedStatus = 'occupied';
    execute('UPDATE beds SET status = :status, current_admission_id = :admission_id WHERE id = :id', [
        'status' => $bedStatus,
        'admission_id' => $admissionId,
        'id' => $bedId,
    ]);

    // Automatically create an observation session per admission.
    execute('
        INSERT INTO observation_sessions (
            admission_id, patient_id, assigned_staff_id, start_time, duration_seconds, ends_at, is_paused,
            paused_remaining_seconds, status, notes, timeline_json, last_notified_status, end_time,
            final_status, created_at, updated_at
        )
        VALUES (
            :admission_id, :patient_id, :assigned_staff_id, NOW(), 0,
            NULL, 0, NULL,
            "running", "", NULL, NULL, NULL, "active", NOW(), NOW()
        )
        ON DUPLICATE KEY UPDATE
            assigned_staff_id = VALUES(assigned_staff_id),
            duration_seconds = 0,
            ends_at = NULL,
            status = "running",
            is_paused = 0,
            paused_remaining_seconds = NULL,
            updated_at = NOW()
    ', [
        'admission_id' => $admissionId,
        'patient_id' => $studentPk,
        'assigned_staff_id' => $nurseId,
    ]);

    addObservationTimeline($admissionId, 'Observation session started for ' . $student['full_name'] . '.');
    addActivity('admission', 'Admitted patient ' . ($student['full_name'] ?? 'Unknown') . ' to bed #' . $bedId, 'System');
    notifyRole('staff', 'patients', 'new_observation', 'New Patient Under Observation', $student['full_name'] . ' admitted to ' . ($bed['bed_number'] ?? ('Bed ' . $bedId)) . '.', 'under-observation', $admissionId);
    notifyRole('admin', 'patients', 'new_observation', 'New Patient Under Observation', $student['full_name'] . ' admitted to clinic.', 'under-observation', $admissionId);

    return ['admission_id' => $admissionId];
}

function discharge(int $admissionId): array
{
    if ($admissionId <= 0) {
        throw new RuntimeException('Invalid admission selected.');
    }

    $admission = fetchOne('SELECT id, bed_id, student_id FROM admissions WHERE id = :id', ['id' => $admissionId]);
    if (!$admission) {
        throw new RuntimeException('Admission record not found.');
    }

    execute('UPDATE admissions SET discharge_time = NOW(), status = "discharged", updated_at = NOW() WHERE id = :id', ['id' => $admissionId]);
    execute('UPDATE beds SET status = "available", current_admission_id = NULL WHERE id = :id', ['id' => (int)$admission['bed_id']]);

    execute('
        UPDATE observation_sessions
        SET status = "discharged",
            final_status = "discharged",
            end_time = NOW(),
            ends_at = COALESCE(ends_at, NOW()),
            is_paused = 0,
            paused_remaining_seconds = NULL,
            updated_at = NOW()
        WHERE admission_id = :admission_id
    ', ['admission_id' => $admissionId]);

    addObservationTimeline($admissionId, 'Patient discharged. Observation session closed.');

    $student = fetchOne('SELECT full_name FROM students WHERE id = :id', ['id' => (int)$admission['student_id']]);
    $name = (string)($student['full_name'] ?? 'Unknown');
    addActivity('discharge', 'Discharged patient ' . $name, 'System');
    notifyRole('admin', 'patients', 'patient_discharged', 'Patient Discharged', $name . ' has been discharged.', 'observation-history', $admissionId);
    notifyRole('staff', 'patients', 'patient_discharged', 'Patient Discharged', $name . ' has been discharged.', 'observation-history', $admissionId);

    return ['discharged' => true];
}

function updateVitals(array $payload): array
{
    ensureAdmissionsRespiratoryRateColumn();
    $admissionId = (int)($payload['admission_id'] ?? 0);
    if ($admissionId <= 0) {
        throw new RuntimeException('Invalid admission selected.');
    }

    $temp = (float)($payload['temperature'] ?? 36.8);
    $bp = trim((string)($payload['blood_pressure'] ?? '120/80'));
    $hr = (int)($payload['heart_rate'] ?? 80);
    $rrRaw = $payload['respiratory_rate'] ?? null;
    $o2 = (int)($payload['oxygen_saturation'] ?? 98);
    $admission = fetchOne('SELECT bed_id, student_id, respiratory_rate, status, discharge_time FROM admissions WHERE id = :id', ['id' => $admissionId]);
    if (!$admission) {
        throw new RuntimeException('Admission record not found.');
    }
    $status = trim((string)($admission['status'] ?? 'under_observation'));
    if ($status === '') {
        $status = 'under_observation';
    }
    $rr = ($rrRaw === null || $rrRaw === '') ? (int)($admission['respiratory_rate'] ?? 20) : (int)$rrRaw;

    execute('
        UPDATE admissions
        SET temperature = :temperature, blood_pressure = :blood_pressure, heart_rate = :heart_rate,
            respiratory_rate = :respiratory_rate, oxygen_saturation = :oxygen_saturation, status = :status, updated_at = NOW()
        WHERE id = :id
    ', [
        'id' => $admissionId,
        'temperature' => $temp,
        'blood_pressure' => $bp,
        'heart_rate' => $hr,
        'respiratory_rate' => $rr,
        'oxygen_saturation' => $o2,
        'status' => $status,
    ]);

    // Keep bed state intact for discharged records; only active admissions keep occupied state.
    if (empty($admission['discharge_time'])) {
        execute('UPDATE beds SET status = :status WHERE id = :id', [
            'status' => 'occupied',
            'id' => (int)$admission['bed_id'],
        ]);
    }

    $student = fetchOne('SELECT full_name FROM students WHERE id = :id', ['id' => (int)$admission['student_id']]);
    addActivity('vitals', 'Updated vitals for ' . ($student['full_name'] ?? 'Unknown'), 'System');

    return ['updated' => true];
}

function deleteVitalSign(int $admissionId): array
{
    if ($admissionId <= 0) {
        throw new RuntimeException('Invalid vital signs record selected.');
    }

    $admission = fetchOne('
        SELECT id, student_id
        FROM admissions
        WHERE id = :id
        LIMIT 1
    ', ['id' => $admissionId]);

    if (!$admission) {
        throw new RuntimeException('Vital signs record not found.');
    }

    $patient = fetchOne('SELECT full_name FROM students WHERE id = :id LIMIT 1', [
        'id' => (int)$admission['student_id'],
    ]);
    $patientName = trim((string)($patient['full_name'] ?? 'Patient'));

    db()->beginTransaction();
    try {
        execute('DELETE FROM observation_sessions WHERE admission_id = :admission_id', [
            'admission_id' => $admissionId,
        ]);
        execute('DELETE FROM treatments WHERE admission_id = :admission_id', [
            'admission_id' => $admissionId,
        ]);
        execute('
            UPDATE beds
            SET status = "available", current_admission_id = NULL
            WHERE current_admission_id = :admission_id
        ', [
            'admission_id' => $admissionId,
        ]);
        execute('DELETE FROM admissions WHERE id = :id LIMIT 1', ['id' => $admissionId]);
        db()->commit();
    } catch (Throwable $e) {
        if (db()->inTransaction()) {
            db()->rollBack();
        }
        throw $e;
    }

    touchDataSyncStamp();
    addActivity('vitals', 'Deleted vital signs record for ' . $patientName, 'System', 'vital-signs', $admissionId);

    return ['deleted' => true];
}

function treatments(): array
{
    return fetchAll('
        SELECT
            t.id, t.admission_id, t.student_id AS student_pk, t.treatment_type, t.treatment_given, t.medicine_administered, t.notes, t.created_at,
            t.chief_complaint,
            s.full_name AS student_name,
            COALESCE(u.name, "Unassigned") AS nurse_name
        FROM treatments t
        INNER JOIN students s ON t.student_id = s.id
        LEFT JOIN users u ON t.nurse_id = u.id
        ORDER BY t.created_at DESC
    ');
}

function addTreatment(array $payload): array
{
    $admissionId = (int)($payload['admission_id'] ?? 0);
    $treatmentType = trim((string)($payload['treatment_type'] ?? 'Medication'));
    $given = trim((string)($payload['treatment_given'] ?? ''));
    $medicineName = trim((string)($payload['medicine_administered'] ?? ''));
    $notes = trim((string)($payload['notes'] ?? ''));
    if ($admissionId <= 0 || $given === '') {
        throw new RuntimeException('Treatment details are incomplete.');
    }

    $admission = fetchOne('SELECT id, student_id, assigned_nurse_id, chief_complaint FROM admissions WHERE id = :id', ['id' => $admissionId]);
    if (!$admission) {
        throw new RuntimeException('Admission record not found.');
    }

    execute('
        INSERT INTO treatments (admission_id, student_id, nurse_id, chief_complaint, treatment_type, treatment_given, medicine_administered, notes, created_at)
        VALUES (:admission_id, :student_id, :nurse_id, :chief_complaint, :treatment_type, :treatment_given, :medicine_administered, :notes, NOW())
    ', [
        'admission_id' => $admissionId,
        'student_id' => (int)$admission['student_id'],
        'nurse_id' => (int)($admission['assigned_nurse_id'] ?? 0),
        'chief_complaint' => (string)$admission['chief_complaint'],
        'treatment_type' => $treatmentType,
        'treatment_given' => $given,
        'medicine_administered' => $medicineName,
        'notes' => $notes,
    ]);

    if ($medicineName !== '') {
        $medicine = fetchOne('SELECT id, stock_quantity FROM medicines WHERE name = :name AND is_removed = 0 LIMIT 1', ['name' => $medicineName]);
        if ($medicine) {
            execute('UPDATE medicines SET stock_quantity = GREATEST(stock_quantity - 1, 0) WHERE id = :id', ['id' => (int)$medicine['id']]);
            execute('
                INSERT INTO medicine_movements (medicine_id, movement_type, quantity, staff_id, created_at)
                VALUES (:medicine_id, "stock_out", 1, :staff_id, NOW())
            ', [
                'medicine_id' => (int)$medicine['id'],
                'staff_id' => (int)($admission['assigned_nurse_id'] ?? 0),
            ]);
        }
    }

    refreshMedicineStatuses();
    addActivity('treatment', 'New treatment logged: ' . $given, 'System');
    return ['created' => true];
}

function deleteTreatment(int $treatmentId): array
{
    if ($treatmentId <= 0) {
        throw new RuntimeException('Invalid treatment selected.');
    }

    $row = fetchOne('
        SELECT id, treatment_given, medicine_administered, nurse_id
        FROM treatments
        WHERE id = :id
        LIMIT 1
    ', ['id' => $treatmentId]);

    if (!$row) {
        throw new RuntimeException('Treatment log not found.');
    }

    $medicineName = trim((string)($row['medicine_administered'] ?? ''));
    if ($medicineName !== '') {
        $medicine = fetchOne('SELECT id FROM medicines WHERE name = :name AND is_removed = 0 LIMIT 1', ['name' => $medicineName]);
        if ($medicine) {
            execute('UPDATE medicines SET stock_quantity = stock_quantity + 1 WHERE id = :id', ['id' => (int)$medicine['id']]);
            execute('
                INSERT INTO medicine_movements (medicine_id, movement_type, quantity, staff_id, created_at)
                VALUES (:medicine_id, "stock_in", 1, :staff_id, NOW())
            ', [
                'medicine_id' => (int)$medicine['id'],
                'staff_id' => (int)($row['nurse_id'] ?? 0) ?: null,
            ]);
            refreshMedicineStatuses();
        }
    }

    execute('DELETE FROM treatments WHERE id = :id', ['id' => $treatmentId]);
    touchDataSyncStamp();
    addActivity('treatment', 'Deleted treatment log ID ' . $treatmentId, 'System');
    return ['deleted' => true];
}

function medicines(): array
{
    refreshMedicineStatuses();
    return fetchAll('
        SELECT id, name, category, stock_quantity, unit, reorder_level, expiration_date, supplier, status
        FROM medicines
        WHERE is_removed = 0
        ORDER BY name
    ');
}

function saveMedicine(array $payload): array
{
    $id = (int)($payload['id'] ?? 0);
    $name = trim((string)($payload['name'] ?? ''));
    $category = trim((string)($payload['category'] ?? ''));
    $stock = (int)($payload['stock_quantity'] ?? 0);
    $unit = trim((string)($payload['unit'] ?? 'pcs'));
    $reorder = (int)($payload['reorder_level'] ?? 0);
    $expiry = trim((string)($payload['expiration_date'] ?? ''));
    $supplier = trim((string)($payload['supplier'] ?? ''));

    if ($id > 0) {
        $existing = fetchOne('
            SELECT id, name, category, stock_quantity, unit, reorder_level, expiration_date, supplier
            FROM medicines
            WHERE id = :id
            LIMIT 1
        ', ['id' => $id]);
        if (!$existing) {
            throw new RuntimeException('Medicine record not found.');
        }

        if ($name === '') {
            $name = trim((string)($existing['name'] ?? 'Unnamed Medicine'));
        }
        if ($category === '') {
            $category = trim((string)($existing['category'] ?? 'General'));
        }
        if ($unit === '') {
            $unit = trim((string)($existing['unit'] ?? 'pcs'));
        }
        if ($expiry === '') {
            $expiry = trim((string)($existing['expiration_date'] ?? ''));
            if ($expiry === '') {
                $expiry = date('Y-m-d', strtotime('+1 year'));
            }
        }
        if ($supplier === '') {
            $supplier = trim((string)($existing['supplier'] ?? 'N/A'));
        }

        execute('
            UPDATE medicines
            SET name = :name, category = :category, stock_quantity = :stock_quantity, unit = :unit, reorder_level = :reorder_level,
                expiration_date = :expiration_date, supplier = :supplier
            WHERE id = :id
        ', [
            'id' => $id,
            'name' => $name,
            'category' => $category,
            'stock_quantity' => $stock,
            'unit' => $unit,
            'reorder_level' => $reorder,
            'expiration_date' => $expiry,
            'supplier' => $supplier,
        ]);
    } else {
        if ($name === '') {
            $name = 'Unnamed Medicine';
        }
        if ($category === '') {
            $category = 'General';
        }
        if ($unit === '') {
            $unit = 'pcs';
        }
        if ($expiry === '') {
            $expiry = date('Y-m-d', strtotime('+1 year'));
        }
        if ($supplier === '') {
            $supplier = 'N/A';
        }

        execute('
            INSERT INTO medicines (name, category, stock_quantity, unit, reorder_level, expiration_date, supplier, status, is_removed, created_at)
            VALUES (:name, :category, :stock_quantity, :unit, :reorder_level, :expiration_date, :supplier, "in_stock", 0, NOW())
        ', [
            'name' => $name,
            'category' => $category,
            'stock_quantity' => $stock,
            'unit' => $unit,
            'reorder_level' => $reorder,
            'expiration_date' => $expiry,
            'supplier' => $supplier,
        ]);
        $id = (int)db()->lastInsertId();
    }

    refreshMedicineStatuses();
    addActivity('inventory', 'Saved medicine record for ' . $name, 'System');
    return ['saved' => true, 'id' => $id];
}

function addStock(array $payload): array
{
    $medicineId = (int)($payload['medicine_id'] ?? 0);
    $quantity = (int)($payload['quantity'] ?? 0);
    if ($medicineId <= 0 || $quantity <= 0) {
        throw new RuntimeException('Invalid stock update request.');
    }

    $staffId = (int)scalar('SELECT id FROM users WHERE status = "active" ORDER BY id LIMIT 1');
    execute('UPDATE medicines SET stock_quantity = stock_quantity + :quantity WHERE id = :id AND is_removed = 0', [
        'quantity' => $quantity,
        'id' => $medicineId,
    ]);
    execute('
        INSERT INTO medicine_movements (medicine_id, movement_type, quantity, staff_id, created_at)
        VALUES (:medicine_id, "stock_in", :quantity, :staff_id, NOW())
    ', [
        'medicine_id' => $medicineId,
        'quantity' => $quantity,
        'staff_id' => $staffId,
    ]);
    refreshMedicineStatuses();
    $medicineName = (string)scalar('SELECT name FROM medicines WHERE id = :id LIMIT 1', ['id' => $medicineId]);
    addActivity('inventory', 'Added stock (' . $quantity . ') for ' . ($medicineName !== '' ? $medicineName : ('medicine ID ' . $medicineId)), 'System');
    return ['updated' => true];
}

function removeMedicine(int $medicineId): array
{
    if ($medicineId <= 0) {
        throw new RuntimeException('Invalid medicine selected.');
    }
    $medicineName = (string)scalar('SELECT name FROM medicines WHERE id = :id LIMIT 1', ['id' => $medicineId]);
    execute('UPDATE medicines SET is_removed = 1, status = "inactive" WHERE id = :id', ['id' => $medicineId]);
    touchDataSyncStamp();
    addActivity('inventory', 'Removed medicine ' . ($medicineName !== '' ? $medicineName : ('ID ' . $medicineId)), 'System');
    return ['removed' => true];
}

function medicineHistory(): array
{
    return fetchAll('
        SELECT mm.id, mm.created_at, mm.movement_type, mm.quantity,
               m.name AS medicine_name,
               COALESCE(u.name, "System") AS staff_name
        FROM medicine_movements mm
        LEFT JOIN medicines m ON mm.medicine_id = m.id
        LEFT JOIN users u ON mm.staff_id = u.id
        ORDER BY mm.created_at DESC
    ');
}

function certificateTemplates(): array
{
    ensureClinicSlipTemplates();
    return fetchAll('
        SELECT id, template_name, template_body
        FROM certificate_templates
        WHERE is_active = 1
        ORDER BY FIELD(template_name, "Medical Slip", "Excuse Slip", "Monitoring Sheet", "Referral Form"), id
    ');
}

function clinicSlipTemplateDefaults(): array
{
    return [
        [
            'name' => 'Medical Slip',
            'body' => 'CDM/MEDICAL/FORM-03',
        ],
        [
            'name' => 'Excuse Slip',
            'body' => '',
        ],
        [
            'name' => 'Monitoring Sheet',
            'body' => 'CDMMEDICAL/MC01',
        ],
        [
            'name' => 'Referral Form',
            'body' => '',
        ],
    ];
}

function ensureClinicSlipTemplates(): void
{
    $defaults = clinicSlipTemplateDefaults();
    $names = [];

    foreach ($defaults as $tpl) {
        $name = trim((string)($tpl['name'] ?? ''));
        $body = trim((string)($tpl['body'] ?? ''));
        if ($name === '') {
            continue;
        }
        $names[] = $name;

        $existing = fetchOne('SELECT id FROM certificate_templates WHERE template_name = :name ORDER BY id LIMIT 1', ['name' => $name]);
        if ($existing) {
            execute('
                UPDATE certificate_templates
                SET template_body = :template_body, is_active = 1
                WHERE id = :id
            ', [
                'template_body' => $body,
                'id' => (int)$existing['id'],
            ]);
            continue;
        }

        execute('
            INSERT INTO certificate_templates (template_name, template_body, is_active)
            VALUES (:template_name, :template_body, 1)
        ', [
            'template_name' => $name,
            'template_body' => $body,
        ]);
    }

    if (!$names) {
        return;
    }

    $placeholders = [];
    $params = [];
    foreach ($names as $idx => $name) {
        $ph = ':name' . $idx;
        $placeholders[] = $ph;
        $params['name' . $idx] = $name;
    }

    execute('
        UPDATE certificate_templates
        SET is_active = CASE WHEN template_name IN (' . implode(', ', $placeholders) . ') THEN 1 ELSE 0 END
    ', $params);
}

function certificates(): array
{
    return fetchAll('
        SELECT c.id, c.certificate_type, c.generated_at, c.approval_status, c.approved_at, s.full_name AS student_name, u.name AS generated_by_name
        FROM certificates c
        INNER JOIN students s ON c.student_id = s.id
        LEFT JOIN users u ON c.generated_by = u.id
        ORDER BY c.generated_at DESC
    ');
}

function generateCertificate(array $payload): array
{
    $templateId = (int)($payload['template_id'] ?? 0);
    $studentId = (int)($payload['student_id'] ?? 0);
    $notes = trim((string)($payload['notes'] ?? ''));
    $content = trim((string)($payload['content'] ?? ''));
    $needApproval = !empty($payload['need_approval']);
    if ($templateId <= 0 || $studentId <= 0 || $content === '') {
        throw new RuntimeException('Invalid certificate request.');
    }

    $template = fetchOne('SELECT template_name FROM certificate_templates WHERE id = :id', ['id' => $templateId]);
    if (!$template) {
        throw new RuntimeException('Certificate template not found.');
    }
    $student = fetchOne('SELECT full_name FROM students WHERE id = :id', ['id' => $studentId]);
    $generatedBy = (int)scalar('SELECT id FROM users WHERE status = "active" ORDER BY id LIMIT 1');
    $approvalStatus = $needApproval ? 'pending' : 'approved';
    $approvedBy = $needApproval ? null : $generatedBy;
    $approvedAt = $needApproval ? null : date('Y-m-d H:i:s');

    execute('
        INSERT INTO certificates (student_id, certificate_type, content_text, notes, generated_by, generated_at, approval_status, approved_by, approved_at)
        VALUES (:student_id, :certificate_type, :content_text, :notes, :generated_by, NOW(), :approval_status, :approved_by, :approved_at)
    ', [
        'student_id' => $studentId,
        'certificate_type' => (string)$template['template_name'],
        'content_text' => $content,
        'notes' => $notes,
        'generated_by' => $generatedBy,
        'approval_status' => $approvalStatus,
        'approved_by' => $approvedBy,
        'approved_at' => $approvedAt,
    ]);

    $certificateId = (int)db()->lastInsertId();
    $patientName = (string)($student['full_name'] ?? 'Patient');
    addActivity('certificate', $template['template_name'] . ' generated for ' . $patientName, 'System');
    if ($needApproval) {
        notifyRole('admin', 'slips', 'slip_requires_approval', 'Certificate Approval Needed', 'Requires admin approval before release.', 'certificate-generator', $certificateId);
        notifyRole('staff', 'slips', 'slip_generated', 'Medical Slip Generated', $template['template_name'] . ' generated for ' . $patientName . ' (pending approval).', 'certificate-generator', $certificateId);
    } else {
        notifyRole('admin', 'slips', 'slip_generated', 'Medical Slip Generated', $template['template_name'] . ' generated for ' . $patientName . '.', 'certificate-generator', $certificateId);
        notifyRole('staff', 'slips', 'slip_generated', 'Medical Slip Generated', $template['template_name'] . ' generated for ' . $patientName . '.', 'certificate-generator', $certificateId);
    }

    return ['generated' => true, 'id' => $certificateId];
}

function approveCertificate(array $payload): array
{
    $certificateId = (int)($payload['certificate_id'] ?? 0);
    $userId = (int)($payload['user_id'] ?? 0);
    if ($certificateId <= 0 || $userId <= 0) {
        throw new RuntimeException('Invalid approval request.');
    }

    $cert = fetchOne('
        SELECT c.certificate_type, s.full_name AS student_name
        FROM certificates c
        INNER JOIN students s ON c.student_id = s.id
        WHERE c.id = :id
    ', ['id' => $certificateId]);

    execute('
        UPDATE certificates
        SET approval_status = "approved", approved_by = :user_id, approved_at = NOW()
        WHERE id = :id
    ', [
        'id' => $certificateId,
        'user_id' => $userId,
    ]);

    $title = 'Certificate Approved';
    $message = $cert
        ? $cert['certificate_type'] . ' approved for ' . $cert['student_name'] . '.'
        : 'Certificate approved.';

    addActivity('certificate', $message, 'System');
    notifyRole('staff', 'slips', 'slip_approved', $title, $message, 'certificate-generator', $certificateId);

    return ['approved' => true];
}

function reports(): array
{
    $summary = [
        ['title' => 'Daily Patient Report', 'value' => (int)scalar('SELECT COUNT(*) FROM observation_sessions WHERE DATE(COALESCE(start_time, created_at)) = CURRENT_DATE()'), 'description' => 'Today observation', 'icon' => 'DAY', 'color' => 'blue'],
        ['title' => 'Monthly Illness Cases', 'value' => (int)scalar('SELECT SUM(total_cases) FROM illness_statistics'), 'description' => '6-month total', 'icon' => 'MON', 'color' => 'green'],
        ['title' => 'Medicine Usage Logs', 'value' => (int)scalar('SELECT COUNT(*) FROM medicine_movements WHERE movement_type = "stock_out"'), 'description' => 'Dispensed entries', 'icon' => 'MED', 'color' => 'orange'],
        ['title' => 'Staff Performance Logs', 'value' => (int)scalar('SELECT COUNT(*) FROM treatments'), 'description' => 'Treatment entries', 'icon' => 'STF', 'color' => 'purple'],
        ['title' => 'Bed Utilization Report', 'value' => (int)scalar('SELECT COUNT(*) FROM admissions WHERE discharge_time IS NULL'), 'description' => 'Currently occupied', 'icon' => 'BED', 'color' => 'cyan'],
    ];

    $bedUtil = fetchAll('SELECT month_label, utilization_rate FROM illness_statistics ORDER BY month_order');
    $medicineUsage = fetchAll('
        SELECT m.name, COALESCE(SUM(mm.quantity), 0) AS used_units
        FROM medicines m
        LEFT JOIN medicine_movements mm ON mm.medicine_id = m.id AND mm.movement_type = "stock_out"
        WHERE m.is_removed = 0
        GROUP BY m.id
        ORDER BY used_units DESC, m.name
        LIMIT 8
    ');

    $medicineUsage = array_map(static function (array $row): array {
        $used = (int)$row['used_units'];
        $trend = $used >= 20 ? 'high' : ($used >= 8 ? 'medium' : 'low');
        return ['name' => $row['name'], 'used_units' => $used, 'trend' => $trend];
    }, $medicineUsage);

    return [
        'summary' => $summary,
        'bedUtilization' => array_map(static fn(array $x): array => ['label' => $x['month_label'], 'value' => (int)$x['utilization_rate']], $bedUtil),
        'medicineUsage' => $medicineUsage,
    ];
}

function reportSchedule(): array
{
    ensureScheduledReportsTable();
    $rows = fetchAll('
        SELECT setting_key, setting_value
        FROM settings
        WHERE setting_key IN (
            "report_schedule_enabled",
            "report_schedule_frequency",
            "report_schedule_time",
            "report_schedule_format",
            "report_schedule_email",
            "report_schedule_next_run",
            "report_schedule_last_run",
            "report_schedule_last_status",
            "report_schedule_last_error",
            "report_schedule_last_report_id"
        )
    ');

    $cfg = [];
    foreach ($rows as $row) {
        $cfg[(string)$row['setting_key']] = (string)$row['setting_value'];
    }

    $enabled = ((string)($cfg['report_schedule_enabled'] ?? '0')) === '1';
    $frequency = strtolower(trim((string)($cfg['report_schedule_frequency'] ?? 'daily')));
    if (!in_array($frequency, ['daily', 'weekly', 'monthly'], true)) {
        $frequency = 'daily';
    }

    $time = trim((string)($cfg['report_schedule_time'] ?? '08:00'));
    if (!preg_match('/^([01]\d|2[0-3]):([0-5]\d)$/', $time)) {
        $time = '08:00';
    }

    $format = strtolower(trim((string)($cfg['report_schedule_format'] ?? 'pdf')));
    if (!in_array($format, ['pdf', 'excel'], true)) {
        $format = 'pdf';
    }

    $fallbackEmail = trim((string)(defined('PASSWORD_CODE_EMAIL_TO') ? PASSWORD_CODE_EMAIL_TO : ''));
    $recipient = strtolower(trim((string)($cfg['report_schedule_email'] ?? '')));
    if ($recipient === '') {
        $recipient = $fallbackEmail;
    }

    $nextRunRaw = trim((string)($cfg['report_schedule_next_run'] ?? ''));
    $nextRun = parseScheduleDateTime($nextRunRaw);
    if ($enabled && !$nextRun) {
        $generated = computeReportNextRun($frequency, $time);
        if ($generated !== null) {
            upsertSetting('report_schedule_next_run', $generated);
            $nextRun = parseScheduleDateTime($generated);
        }
    }

    $lastRunRaw = trim((string)($cfg['report_schedule_last_run'] ?? ''));
    $lastRun = parseScheduleDateTime($lastRunRaw);
    $lastStatus = trim((string)($cfg['report_schedule_last_status'] ?? ''));
    $lastError = trim((string)($cfg['report_schedule_last_error'] ?? ''));
    $lastReportId = (int)($cfg['report_schedule_last_report_id'] ?? 0);

    return [
        'enabled' => $enabled,
        'frequency' => $frequency,
        'time' => $time,
        'time_12h' => date('g:i A', strtotime($time)),
        'format' => $format,
        'recipient_email' => $recipient,
        'next_run' => $nextRun?->format('c'),
        'last_run' => $lastRun?->format('c'),
        'last_status' => $lastStatus,
        'last_error' => $lastError,
        'last_report_id' => $lastReportId > 0 ? $lastReportId : null,
    ];
}

function saveReportSchedule(array $payload): array
{
    $actor = requireAdminActor((int)($payload['actor_id'] ?? 0));
    ensureScheduledReportsTable();

    $enabled = ((string)($payload['enabled'] ?? '0')) === '1';
    $frequency = strtolower(trim((string)($payload['frequency'] ?? 'daily')));
    if (!in_array($frequency, ['daily', 'weekly', 'monthly'], true)) {
        throw new RuntimeException('Invalid schedule frequency.');
    }

    $time = trim((string)($payload['time'] ?? '08:00'));
    if (!preg_match('/^([01]\d|2[0-3]):([0-5]\d)$/', $time)) {
        throw new RuntimeException('Schedule time must be in HH:MM format.');
    }

    $format = strtolower(trim((string)($payload['format'] ?? 'pdf')));
    if (!in_array($format, ['pdf', 'excel'], true)) {
        throw new RuntimeException('Invalid report format.');
    }

    $recipient = strtolower(trim((string)($payload['recipient_email'] ?? '')));
    if ($recipient !== '' && !filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
        throw new RuntimeException('Recipient email is invalid.');
    }

    $nextRun = $enabled ? computeReportNextRun($frequency, $time) : '';

    $updates = [
        'report_schedule_enabled' => $enabled ? '1' : '0',
        'report_schedule_frequency' => $frequency,
        'report_schedule_time' => $time,
        'report_schedule_format' => $format,
        'report_schedule_email' => $recipient,
        'report_schedule_next_run' => (string)$nextRun,
        'report_schedule_last_status' => $enabled ? 'scheduled' : 'disabled',
        'report_schedule_last_error' => '',
    ];

    foreach ($updates as $key => $value) {
        execute('
            INSERT INTO settings (setting_key, setting_value, updated_at)
            VALUES (:setting_key, :setting_value, NOW())
            ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = NOW()
        ', [
            'setting_key' => $key,
            'setting_value' => $value,
        ]);
    }

    addActivity(
        'reports',
        'Updated automated report schedule (' . strtoupper($frequency) . ' ' . $time . ', ' . strtoupper($format) . ').',
        (string)$actor['name']
    );

    return reportSchedule();
}

function computeReportNextRun(string $frequency, string $time): ?string
{
    if (!preg_match('/^([01]\d|2[0-3]):([0-5]\d)$/', $time, $m)) {
        return null;
    }
    $hour = (int)$m[1];
    $minute = (int)$m[2];

    $now = new DateTimeImmutable('now');
    $next = $now->setTime($hour, $minute, 0);

    if ($frequency === 'daily') {
        if ($next <= $now) {
            $next = $next->modify('+1 day');
        }
        return $next->format('c');
    }

    if ($frequency === 'weekly') {
        if ($next <= $now) {
            $next = $next->modify('+7 days');
        }
        return $next->format('c');
    }

    if ($frequency === 'monthly') {
        if ($next <= $now) {
            $next = $next->modify('+1 month');
        }
        return $next->format('c');
    }

    return null;
}

function parseScheduleDateTime(string $value): ?DateTimeImmutable
{
    $value = trim($value);
    if ($value === '') {
        return null;
    }

    try {
        return new DateTimeImmutable($value);
    } catch (Throwable $e) {
        return null;
    }
}

function advanceReportRun(DateTimeImmutable $from, string $frequency): DateTimeImmutable
{
    if ($frequency === 'weekly') {
        return $from->modify('+7 days');
    }
    if ($frequency === 'monthly') {
        return $from->modify('+1 month');
    }
    return $from->modify('+1 day');
}

function reportPeriodLabel(DateTimeImmutable $runTime, string $frequency): string
{
    if ($frequency === 'weekly') {
        return 'Week ' . $runTime->format('W, Y');
    }
    if ($frequency === 'monthly') {
        return $runTime->format('F Y');
    }
    return $runTime->format('Y-m-d');
}

function upsertSetting(string $key, string $value): void
{
    execute('
        INSERT INTO settings (setting_key, setting_value, updated_at)
        VALUES (:setting_key, :setting_value, NOW())
        ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = NOW()
    ', [
        'setting_key' => $key,
        'setting_value' => $value,
    ]);
}

function ensureScheduledReportsTable(): void
{
    execute('
        CREATE TABLE IF NOT EXISTS scheduled_reports (
            id INT AUTO_INCREMENT PRIMARY KEY,
            job_key VARCHAR(100) NOT NULL UNIQUE,
            frequency ENUM("daily","weekly","monthly") NOT NULL,
            report_format ENUM("pdf","excel") NOT NULL,
            recipient_email VARCHAR(120) NOT NULL DEFAULT "",
            period_label VARCHAR(80) NOT NULL,
            summary_json LONGTEXT NOT NULL,
            generated_at DATETIME NOT NULL,
            created_at DATETIME NOT NULL,
            INDEX idx_scheduled_reports_generated (generated_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ');
}

function processScheduledReports(): void
{
    ensureScheduledReportsTable();
    $schedule = reportSchedule();
    if (!(bool)($schedule['enabled'] ?? false)) {
        return;
    }

    $frequency = (string)($schedule['frequency'] ?? 'daily');
    $format = (string)($schedule['format'] ?? 'pdf');
    $recipient = trim((string)($schedule['recipient_email'] ?? ''));
    $nextRunObj = parseScheduleDateTime((string)($schedule['next_run'] ?? ''));
    if (!$nextRunObj) {
        $generated = computeReportNextRun($frequency, (string)($schedule['time'] ?? '08:00'));
        if ($generated === null) {
            return;
        }
        upsertSetting('report_schedule_next_run', $generated);
        $nextRunObj = parseScheduleDateTime($generated);
        if (!$nextRunObj) {
            return;
        }
    }

    $now = new DateTimeImmutable('now');
    if ($nextRunObj > $now) {
        return;
    }

    $jobKey = hash('sha256', $frequency . '|' . $format . '|' . $nextRunObj->format('c'));
    $existingId = (int)scalar('SELECT id FROM scheduled_reports WHERE job_key = :job_key LIMIT 1', ['job_key' => $jobKey]);
    $reportId = $existingId;

    if ($existingId <= 0) {
        $data = reports();
        $periodLabel = reportPeriodLabel($nextRunObj, $frequency);
        $summary = [
            'summary' => $data['summary'] ?? [],
            'bedUtilization' => $data['bedUtilization'] ?? [],
            'medicineUsage' => $data['medicineUsage'] ?? [],
        ];

        execute('
            INSERT INTO scheduled_reports (job_key, frequency, report_format, recipient_email, period_label, summary_json, generated_at, created_at)
            VALUES (:job_key, :frequency, :report_format, :recipient_email, :period_label, :summary_json, NOW(), NOW())
        ', [
            'job_key' => $jobKey,
            'frequency' => $frequency,
            'report_format' => $format,
            'recipient_email' => $recipient,
            'period_label' => $periodLabel,
            'summary_json' => json_encode($summary, JSON_UNESCAPED_UNICODE),
        ]);
        $reportId = (int)db()->lastInsertId();

        $mailError = '';
        $mailSent = true;
        if ($recipient !== '') {
            $mailSent = sendScheduledReportSummaryEmail($recipient, $frequency, $format, $periodLabel, $summary, $mailError);
        }

        upsertSetting('report_schedule_last_run', date('c'));
        upsertSetting('report_schedule_last_report_id', (string)$reportId);
        upsertSetting('report_schedule_last_status', $mailSent ? 'sent' : 'generated');
        upsertSetting('report_schedule_last_error', $mailSent ? '' : $mailError);

        addActivity(
            'reports',
            'Scheduled ' . strtoupper($format) . ' report generated for ' . $periodLabel . ($mailSent ? '.' : ' (email not sent).'),
            'System',
            'reports',
            $reportId
        );
    }

    $next = $nextRunObj;
    while ($next <= $now) {
        $next = advanceReportRun($next, $frequency);
    }
    upsertSetting('report_schedule_next_run', $next->format('c'));
}

function sendScheduledReportSummaryEmail(string $to, string $frequency, string $format, string $periodLabel, array $summaryData, string &$error = ''): bool
{
    $error = '';
    $to = trim($to);
    if ($to === '' || !filter_var($to, FILTER_VALIDATE_EMAIL)) {
        $error = 'Invalid recipient email.';
        return false;
    }

    $subject = 'Clinic Scheduled Report - ' . strtoupper($frequency) . ' - ' . $periodLabel;
    $lines = [
        'Clinic Monitoring System - Scheduled Report',
        '',
        'Period: ' . $periodLabel,
        'Frequency: ' . strtoupper($frequency),
        'Format: ' . strtoupper($format),
        'Generated at: ' . date('Y-m-d h:i A'),
        '',
        'Summary:',
    ];

    foreach (($summaryData['summary'] ?? []) as $stat) {
        $title = (string)($stat['title'] ?? 'Report');
        $value = (string)($stat['value'] ?? '0');
        $description = (string)($stat['description'] ?? '');
        $lines[] = '- ' . $title . ': ' . $value . ($description !== '' ? ' (' . $description . ')' : '');
    }

    $lines[] = '';
    $lines[] = 'This is an automated report summary from CDM Clinic System.';
    $message = implode("\r\n", $lines);

    $fromEmail = trim((string)(defined('PASSWORD_CODE_EMAIL_FROM') ? PASSWORD_CODE_EMAIL_FROM : 'no-reply@clinic.local'));
    $fromName = trim((string)(defined('PASSWORD_CODE_EMAIL_FROM_NAME') ? PASSWORD_CODE_EMAIL_FROM_NAME : 'CDM Clinic System'));
    if (!filter_var($fromEmail, FILTER_VALIDATE_EMAIL)) {
        $fromEmail = 'no-reply@clinic.local';
    }

    $headers = [
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'From: "' . addslashes($fromName) . '" <' . $fromEmail . '>',
        'Reply-To: ' . $fromEmail,
        'X-Mailer: PHP/' . PHP_VERSION,
    ];

    if (isSmtpEnabled()) {
        if (sendPasswordCodeEmailSmtp($fromEmail, $fromName, $to, $subject, $message, $error)) {
            return true;
        }
        $fallbackSent = @mail($to, $subject, $message, implode("\r\n", $headers));
        if ($fallbackSent) {
            return true;
        }
        if ($error === '') {
            $error = 'SMTP and mail() fallback failed.';
        } else {
            $error .= ' mail() fallback failed.';
        }
        return false;
    }

    $sent = @mail($to, $subject, $message, implode("\r\n", $headers));
    if (!$sent) {
        $error = 'Mail transport unavailable. Configure SMTP in config.php.';
        return false;
    }
    return true;
}

function staff(): array
{
    return fetchAll('SELECT id, staff_id, name, role, contact_no, email, schedule, status FROM users ORDER BY role DESC, name');
}

function saveStaff(array $payload): array
{
    $id = (int)($payload['id'] ?? 0);
    $staffId = trim((string)($payload['staff_id'] ?? ''));
    $name = trim((string)($payload['name'] ?? ''));
    $role = trim((string)($payload['role'] ?? 'staff'));
    $contact = trim((string)($payload['contact_no'] ?? ''));
    $email = trim((string)($payload['email'] ?? ''));
    $schedule = trim((string)($payload['schedule'] ?? ''));
    $password = trim((string)($payload['password'] ?? ''));

    if ($name === '' || $contact === '' || $email === '' || $schedule === '') {
        throw new RuntimeException('Staff details are incomplete.');
    }

    if ($id > 0) {
        execute('UPDATE users SET name = :name, contact_no = :contact_no, email = :email, schedule = :schedule WHERE id = :id', [
            'id' => $id,
            'name' => $name,
            'contact_no' => $contact,
            'email' => $email,
            'schedule' => $schedule,
        ]);
        addActivity('staff', 'Updated staff account for ' . $name, 'System');
        return ['updated' => true, 'id' => $id];
    }

    if ($password === '') {
        throw new RuntimeException('Password is required for new staff.');
    }

    if ($staffId === '') {
        $staffId = generateUniqueStaffId();
    } else {
        $exists = (int)scalar('SELECT COUNT(*) FROM users WHERE staff_id = :staff_id', ['staff_id' => $staffId]);
        if ($exists > 0) {
            throw new RuntimeException('Staff ID already exists. Please use a different Staff ID.');
        }
    }

    execute('
        INSERT INTO users (staff_id, name, role, contact_no, email, schedule, status, password, created_at)
        VALUES (:staff_id, :name, :role, :contact_no, :email, :schedule, "active", :password, NOW())
    ', [
        'staff_id' => $staffId,
        'name' => $name,
        'role' => $role,
        'contact_no' => $contact,
        'email' => $email,
        'schedule' => $schedule,
        'password' => $password,
    ]);
    addActivity('staff', 'Added staff account for ' . $name, 'System');
    $newId = (int)db()->lastInsertId();

    $mailSent = false;
    $mailError = '';
    if (isDeliverableEmailAddress($email)) {
        $mailSent = sendStaffAccountCreatedEmail($email, $name, $staffId, $role, $schedule, $password, $mailError);
    } else {
        $mailError = 'Invalid staff email address.';
    }

    if ($mailSent) {
        addActivity('staff', 'Sent account notification email to ' . $email, 'System');
    } elseif ($mailError !== '') {
        addActivity('staff', 'Could not send account notification email to ' . $email . ': ' . $mailError, 'System');
    }

    return [
        'created' => true,
        'id' => $newId,
        'email_sent' => $mailSent,
        'email_error' => $mailSent ? '' : $mailError,
    ];
}

function generateUniqueStaffId(): string
{
    $prefix = 'STF-' . date('y');
    for ($i = 0; $i < 20; $i++) {
        $candidate = $prefix . str_pad((string)random_int(1, 99999), 5, '0', STR_PAD_LEFT);
        $exists = (int)scalar('SELECT COUNT(*) FROM users WHERE staff_id = :staff_id', ['staff_id' => $candidate]);
        if ($exists === 0) {
            return $candidate;
        }
    }

    return $prefix . str_pad((string)time() % 100000, 5, '0', STR_PAD_LEFT);
}

function toggleStaffStatus(int $id): array
{
    if ($id <= 0) {
        throw new RuntimeException('Invalid staff selected.');
    }

    execute('
        UPDATE users
        SET status = CASE WHEN status = "active" THEN "inactive" ELSE "active" END
        WHERE id = :id
    ', ['id' => $id]);

    $updated = fetchOne('SELECT name, status FROM users WHERE id = :id', ['id' => $id]);
    if ($updated) {
        addActivity('staff', 'Set staff account ' . $updated['name'] . ' to ' . $updated['status'], 'System');
    }

    return ['updated' => true];
}

function deleteStaff(int $id, int $actorId = 0): array
{
    if ($id <= 0) {
        throw new RuntimeException('Invalid staff selected.');
    }

    if ($actorId > 0 && $actorId === $id) {
        throw new RuntimeException('You cannot delete your own account.');
    }

    $row = fetchOne('SELECT id, name, role FROM users WHERE id = :id', ['id' => $id]);
    if (!$row) {
        throw new RuntimeException('Staff account not found.');
    }

    if (($row['role'] ?? '') === 'admin') {
        $adminCount = (int)scalar('SELECT COUNT(*) FROM users WHERE role = "admin"');
        if ($adminCount <= 1) {
            throw new RuntimeException('Cannot delete the last admin account.');
        }
    }

    db()->beginTransaction();
    try {
        // Keep historical records while unlinking the deleted account.
        execute('UPDATE admissions SET admitted_by = NULL WHERE admitted_by = :id', ['id' => $id]);
        execute('UPDATE admissions SET assigned_nurse_id = NULL WHERE assigned_nurse_id = :id', ['id' => $id]);
        execute('UPDATE treatments SET nurse_id = NULL WHERE nurse_id = :id', ['id' => $id]);
        execute('UPDATE medicine_movements SET staff_id = NULL WHERE staff_id = :id', ['id' => $id]);
        execute('UPDATE observation_sessions SET assigned_staff_id = NULL WHERE assigned_staff_id = :id', ['id' => $id]);
        execute('UPDATE observation_notes SET created_by = NULL WHERE created_by = :id', ['id' => $id]);
        execute('UPDATE certificates SET generated_by = NULL WHERE generated_by = :id', ['id' => $id]);
        execute('UPDATE certificates SET approved_by = NULL WHERE approved_by = :id', ['id' => $id]);
        execute('DELETE FROM notifications WHERE user_id = :id', ['id' => $id]);
        execute('DELETE FROM users WHERE id = :id', ['id' => $id]);
        db()->commit();
    } catch (Throwable $e) {
        if (db()->inTransaction()) {
            db()->rollBack();
        }
        throw $e;
    }

    touchDataSyncStamp();
    addActivity('staff', 'Deleted staff account: ' . ($row['name'] ?? ('ID ' . $id)), 'System');
    return ['deleted' => true];
}

function settings(): array
{
    $rows = fetchAll('SELECT setting_key, setting_value FROM settings');
    $result = [];
    foreach ($rows as $row) {
        $key = (string)$row['setting_key'];
        if ($key === 'admin_auth_code_hash') {
            continue;
        }
        $result[$key] = (string)$row['setting_value'];
    }
    $result['bed_capacity'] = (string)((int)scalar('SELECT COUNT(*) FROM beds'));
    $result['password_code_default_email'] = trim((string)(defined('PASSWORD_CODE_EMAIL_TO') ? PASSWORD_CODE_EMAIL_TO : ''));
    $configuredRecipient = trim((string)($result['password_code_email_to'] ?? ''));
    if (!isGmailAddress($configuredRecipient)) {
        $configuredRecipient = $result['password_code_default_email'];
    }
    $result['password_code_email_to'] = $configuredRecipient;
    return $result;
}

function saveSettings(array $payload): array
{
    $actor = requireAdminActor((int)($payload['actor_id'] ?? 0));
    $authCode = trim((string)($payload['auth_code'] ?? ''));
    if (!preg_match('/^\d{6}$/', $authCode)) {
        throw new RuntimeException('Authentication code must be exactly 6 digits.');
    }
    $expectedHash = adminAuthCodeHash();
    if (!hash_equals($expectedHash, hash('sha256', $authCode))) {
        throw new RuntimeException('Invalid admin authentication code.');
    }

    $allowed = ['clinic_hours', 'bed_capacity', 'notifications', 'password_code_email_to'];
    $updates = [];
    foreach ($allowed as $key) {
        if (!array_key_exists($key, $payload)) {
            continue;
        }
        $updates[$key] = trim((string)$payload[$key]);
    }

    if (array_key_exists('bed_capacity', $updates)) {
        if (!preg_match('/^\d+$/', $updates['bed_capacity'])) {
            throw new RuntimeException('Bed capacity must be a whole number.');
        }
        $capacity = (int)$updates['bed_capacity'];
        if ($capacity < 1 || $capacity > 50) {
            throw new RuntimeException('Bed capacity must be between 1 and 50.');
        }
        $updates['bed_capacity'] = (string)$capacity;
    }

    if (array_key_exists('password_code_email_to', $updates)) {
        $recipient = strtolower(trim((string)$updates['password_code_email_to']));
        if ($recipient === '') {
            $recipient = trim((string)(defined('PASSWORD_CODE_EMAIL_TO') ? PASSWORD_CODE_EMAIL_TO : ''));
        }
        if (!isGmailAddress($recipient)) {
            throw new RuntimeException('Password code recipient must be a valid Gmail address.');
        }
        $updates['password_code_email_to'] = $recipient;
    }

    db()->beginTransaction();
    try {
        foreach ($updates as $key => $value) {
            execute('
                INSERT INTO settings (setting_key, setting_value, updated_at)
                VALUES (:setting_key, :setting_value, NOW())
                ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = NOW()
            ', [
                'setting_key' => $key,
                'setting_value' => $value,
            ]);
        }

        if (array_key_exists('bed_capacity', $updates)) {
            synchronizeBedCapacity((int)$updates['bed_capacity']);
        }

        db()->commit();
    } catch (Throwable $e) {
        if (db()->inTransaction()) {
            db()->rollBack();
        }
        throw $e;
    }

    addActivity('system', 'Updated system settings', (string)$actor['name']);
    return [
        'saved' => true,
        'bed_capacity' => (int)scalar('SELECT COUNT(*) FROM beds'),
        'updated_by' => (int)$actor['id'],
    ];
}

function backupSystem(array $payload): array
{
    $actor = requireAdminActor((int)($payload['actor_id'] ?? 0));
    $tableOrderMap = backupTableOrderMap();

    $tables = [];
    $counts = [];
    $totalRecords = 0;

    foreach ($tableOrderMap as $table => $orderBy) {
        $rows = fetchAll('SELECT * FROM `' . $table . '` ORDER BY ' . $orderBy);
        $tables[$table] = $rows;
        $count = count($rows);
        $counts[$table] = $count;
        $totalRecords += $count;
    }

    addActivity('system', 'Created system backup (' . $totalRecords . ' records).', (string)$actor['name']);

    $timestamp = date('Ymd-His');
    return [
        'filename' => 'clinic-system-backup-' . $timestamp . '.json',
        'total_records' => $totalRecords,
        'counts' => $counts,
        'snapshot' => [
            'metadata' => [
                'schema_version' => 1,
                'system' => 'Clinic Monitoring System',
                'generated_at' => date('c'),
                'generated_by' => [
                    'id' => (int)$actor['id'],
                    'name' => (string)$actor['name'],
                ],
            ],
            'tables' => $tables,
        ],
    ];
}

function restoreSystem(array $payload): array
{
    $actor = requireAdminActor((int)($payload['actor_id'] ?? 0));
    $snapshotRaw = $payload['snapshot'] ?? null;
    if (is_string($snapshotRaw)) {
        $decoded = json_decode($snapshotRaw, true);
        if (!is_array($decoded)) {
            throw new RuntimeException('Invalid backup file format.');
        }
        $snapshotRaw = $decoded;
    }
    if (!is_array($snapshotRaw)) {
        throw new RuntimeException('Backup snapshot is required.');
    }

    $tablesPayload = $snapshotRaw['tables'] ?? null;
    if (!is_array($tablesPayload)) {
        throw new RuntimeException('Backup file is missing tables data.');
    }

    $tableOrderMap = backupTableOrderMap();
    $insertOrder = array_keys($tableOrderMap);
    foreach ($insertOrder as $requiredTable) {
        if (!array_key_exists($requiredTable, $tablesPayload)) {
            if ($requiredTable === 'scheduled_reports') {
                $tablesPayload[$requiredTable] = [];
                continue;
            }
            throw new RuntimeException('Backup file is missing required table: ' . $requiredTable);
        }
        if (!is_array($tablesPayload[$requiredTable])) {
            throw new RuntimeException('Backup table payload must be an array: ' . $requiredTable);
        }
    }

    $truncateOrder = [
        'observation_notes',
        'observation_sessions',
        'scheduled_reports',
        'notifications',
        'certificates',
        'certificate_templates',
        'activities',
        'medicine_movements',
        'treatments',
        'admissions',
        'beds',
        'medicines',
        'illness_statistics',
        'settings',
        'password_change_codes',
        'students',
        'users',
    ];

    $restoredRecords = 0;
    $foreignKeysDisabled = false;
    db()->beginTransaction();
    try {
        execute('SET FOREIGN_KEY_CHECKS = 0');
        $foreignKeysDisabled = true;

        foreach ($truncateOrder as $table) {
            execute('DELETE FROM `' . $table . '`');
        }

        foreach ($insertOrder as $table) {
            $rows = $tablesPayload[$table];
            insertRowsForRestore($table, $rows);
            $restoredRecords += count($rows);
        }

        execute('SET FOREIGN_KEY_CHECKS = 1');
        $foreignKeysDisabled = false;
        db()->commit();
    } catch (Throwable $e) {
        if ($foreignKeysDisabled) {
            try {
                execute('SET FOREIGN_KEY_CHECKS = 1');
            } catch (Throwable $ignored) {
                // Ignore secondary cleanup failures and surface original error.
            }
        }
        if (db()->inTransaction()) {
            db()->rollBack();
        }
        throw $e;
    }

    refreshMedicineStatuses();
    addActivity('system', 'Restored system backup (' . $restoredRecords . ' records).', (string)$actor['name']);

    return [
        'restored' => true,
        'restored_records' => $restoredRecords,
        'restored_tables' => count($insertOrder),
    ];
}

function backupTableOrderMap(): array
{
    return [
        'users' => '`id` ASC',
        'students' => '`id` ASC',
        'beds' => '`id` ASC',
        'medicines' => '`id` ASC',
        'admissions' => '`id` ASC',
        'observation_sessions' => '`id` ASC',
        'observation_notes' => '`id` ASC',
        'scheduled_reports' => '`id` ASC',
        'treatments' => '`id` ASC',
        'medicine_movements' => '`id` ASC',
        'activities' => '`id` ASC',
        'notifications' => '`id` ASC',
        'illness_statistics' => '`month_order` ASC, `id` ASC',
        'certificate_templates' => '`id` ASC',
        'certificates' => '`id` ASC',
        'settings' => '`setting_key` ASC',
    ];
}

function requireAdminActor(int $actorId): array
{
    if ($actorId <= 0) {
        throw new RuntimeException('Admin account is required.');
    }

    $actor = fetchOne('SELECT id, name, role, status FROM users WHERE id = :id LIMIT 1', ['id' => $actorId]);
    if (!$actor || (string)$actor['status'] !== 'active') {
        throw new RuntimeException('Admin account is invalid or inactive.');
    }
    if ((string)$actor['role'] !== 'admin') {
        throw new RuntimeException('Only admin can perform backup and restore.');
    }

    return $actor;
}

function insertRowsForRestore(string $table, array $rows): void
{
    if (!preg_match('/^[a-zA-Z0-9_]+$/', $table)) {
        throw new RuntimeException('Invalid backup table name.');
    }

    foreach ($rows as $row) {
        if (!is_array($row)) {
            throw new RuntimeException('Invalid backup row format for table: ' . $table);
        }
        if ($row === []) {
            continue;
        }

        $columnsSql = [];
        $placeholderSql = [];
        $params = [];

        foreach ($row as $column => $value) {
            $columnName = (string)$column;
            if (!preg_match('/^[a-zA-Z0-9_]+$/', $columnName)) {
                throw new RuntimeException('Invalid backup column name in table: ' . $table);
            }
            $columnsSql[] = '`' . $columnName . '`';
            $placeholderSql[] = ':' . $columnName;
            $params[$columnName] = $value;
        }

        $sql = 'INSERT INTO `' . $table . '` (' . implode(', ', $columnsSql) . ') VALUES (' . implode(', ', $placeholderSql) . ')';
        $stmt = db()->prepare($sql);
        $stmt->execute($params);
    }
}

function synchronizeBedCapacity(int $targetCapacity): void
{
    $target = max(1, $targetCapacity);
    $currentBeds = fetchAll('SELECT id, bed_number, status, current_admission_id FROM beds ORDER BY id');
    $currentCount = count($currentBeds);

    if ($target === $currentCount) {
        return;
    }

    if ($target > $currentCount) {
        $usedOrdinals = [];
        foreach ($currentBeds as $bed) {
            $ordinal = bedOrdinal((string)($bed['bed_number'] ?? ''));
            if ($ordinal > 0) {
                $usedOrdinals[$ordinal] = true;
            }
        }

        while ($currentCount < $target) {
            $nextOrdinal = 1;
            while (isset($usedOrdinals[$nextOrdinal])) {
                $nextOrdinal++;
            }

            execute('
                INSERT INTO beds (bed_number, status, current_admission_id)
                VALUES (:bed_number, "available", NULL)
            ', [
                'bed_number' => 'Bed ' . $nextOrdinal,
            ]);
            $usedOrdinals[$nextOrdinal] = true;
            $currentCount++;
        }
        return;
    }

    $bedsToRemove = $currentCount - $target;
    $removableBeds = fetchAll('
        SELECT b.id, b.bed_number
        FROM beds b
        WHERE b.status = "available"
          AND b.current_admission_id IS NULL
          AND NOT EXISTS (
              SELECT 1
              FROM admissions a_active
              WHERE a_active.bed_id = b.id
                AND a_active.discharge_time IS NULL
          )
          AND NOT EXISTS (
              SELECT 1
              FROM admissions a_any
              WHERE a_any.bed_id = b.id
          )
    ');

    usort($removableBeds, static function (array $a, array $b): int {
        $aOrdinal = bedOrdinal((string)($a['bed_number'] ?? ''));
        $bOrdinal = bedOrdinal((string)($b['bed_number'] ?? ''));
        if ($aOrdinal === $bOrdinal) {
            return (int)$b['id'] <=> (int)$a['id'];
        }
        return $bOrdinal <=> $aOrdinal;
    });

    if (count($removableBeds) < $bedsToRemove) {
        throw new RuntimeException('Cannot reduce bed capacity while beds are occupied or already used in records.');
    }

    $toDelete = array_slice($removableBeds, 0, $bedsToRemove);
    foreach ($toDelete as $bed) {
        execute('DELETE FROM beds WHERE id = :id LIMIT 1', [
            'id' => (int)$bed['id'],
        ]);
    }
}

function bedOrdinal(string $bedNumber): int
{
    if (preg_match('/(\d+)/', $bedNumber, $m)) {
        return max(0, (int)$m[1]);
    }
    return 0;
}

function verifyAdminAuthCode(array $payload): array
{
    $userId = (int)($payload['user_id'] ?? 0);
    $authCode = trim((string)($payload['auth_code'] ?? ''));

    if ($userId <= 0) {
        throw new RuntimeException('Invalid admin account.');
    }
    if ($authCode === '') {
        throw new RuntimeException('Authentication code is required.');
    }
    if (!preg_match('/^\d{6}$/', $authCode)) {
        throw new RuntimeException('Authentication code must be exactly 6 digits.');
    }

    $user = fetchOne('SELECT id, role, status FROM users WHERE id = :id LIMIT 1', ['id' => $userId]);
    if (!$user || (string)$user['status'] !== 'active') {
        throw new RuntimeException('Invalid or inactive account.');
    }
    if ((string)$user['role'] !== 'admin') {
        throw new RuntimeException('Authentication code verification is for admin only.');
    }

    $expectedHash = adminAuthCodeHash();
    if (!hash_equals($expectedHash, hash('sha256', $authCode))) {
        throw new RuntimeException('Invalid admin authentication code.');
    }

    return ['verified' => true];
}

function changeAdminAuthCode(array $payload): array
{
    $actorId = (int)($payload['actor_id'] ?? 0);
    $currentCode = trim((string)($payload['current_code'] ?? ''));
    $newCode = trim((string)($payload['new_code'] ?? ''));
    $confirmCode = trim((string)($payload['confirm_code'] ?? ''));

    if ($actorId <= 0) {
        throw new RuntimeException('Invalid account.');
    }

    $actor = fetchOne('SELECT id, name, role, status FROM users WHERE id = :id', ['id' => $actorId]);
    if (!$actor || (string)$actor['status'] !== 'active') {
        throw new RuntimeException('Inactive account cannot change admin code.');
    }
    if ((string)$actor['role'] !== 'admin') {
        throw new RuntimeException('Only admin can change authentication code.');
    }
    if ($currentCode === '' || $newCode === '' || $confirmCode === '') {
        throw new RuntimeException('Current, new, and confirm codes are required.');
    }
    if (!preg_match('/^\d{6}$/', $currentCode) || !preg_match('/^\d{6}$/', $newCode) || !preg_match('/^\d{6}$/', $confirmCode)) {
        throw new RuntimeException('Authentication code must be exactly 6 digits.');
    }
    if ($newCode !== $confirmCode) {
        throw new RuntimeException('New code and confirm code do not match.');
    }

    $existingHash = adminAuthCodeHash();
    if (!hash_equals($existingHash, hash('sha256', $currentCode))) {
        throw new RuntimeException('Current authentication code is incorrect.');
    }

    $newHash = hash('sha256', $newCode);
    execute('
        INSERT INTO settings (setting_key, setting_value, updated_at)
        VALUES ("admin_auth_code_hash", :setting_value, NOW())
        ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = NOW()
    ', [
        'setting_value' => $newHash,
    ]);

    addActivity('security', 'Updated admin authentication code', (string)$actor['name']);
    return ['updated' => true];
}

function adminAuthCodeHash(): string
{
    $row = fetchOne('SELECT setting_value FROM settings WHERE setting_key = "admin_auth_code_hash" LIMIT 1');
    $stored = trim((string)($row['setting_value'] ?? ''));
    if ($stored !== '') {
        return $stored;
    }

    $defaultCode = trim((string)(defined('DEFAULT_ADMIN_LOGIN_AUTH_CODE') ? DEFAULT_ADMIN_LOGIN_AUTH_CODE : '202626'));
    if ($defaultCode === '') {
        $defaultCode = '202626';
    }
    $seedHash = hash('sha256', $defaultCode);
    execute('
        INSERT INTO settings (setting_key, setting_value, updated_at)
        VALUES ("admin_auth_code_hash", :setting_value, NOW())
        ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = NOW()
    ', [
        'setting_value' => $seedHash,
    ]);

    return $seedHash;
}

function saveProfile(array $payload): array
{
    ensureUserProfilePhotoColumn();

    $id = (int)($payload['id'] ?? 0);
    $name = trim((string)($payload['name'] ?? ''));
    $email = trim((string)($payload['email'] ?? ''));
    $password = trim((string)($payload['password'] ?? ''));
    $verificationToken = trim((string)($payload['verification_token'] ?? ''));
    if ($id <= 0 || $name === '' || $email === '') {
        throw new RuntimeException('Invalid profile update.');
    }

    if ($password !== '') {
        consumePasswordVerificationToken($id, $verificationToken);
        execute('UPDATE users SET name = :name, email = :email, password = :password WHERE id = :id', [
            'id' => $id,
            'name' => $name,
            'email' => $email,
            'password' => $password,
        ]);
    } else {
        execute('UPDATE users SET name = :name, email = :email WHERE id = :id', [
            'id' => $id,
            'name' => $name,
            'email' => $email,
        ]);
    }

    $row = fetchOne('SELECT id, staff_id, name, role, email, status, profile_photo FROM users WHERE id = :id', ['id' => $id]);
    if (!$row) {
        throw new RuntimeException('Profile not found after update.');
    }

    return $row;
}

function saveProfilePhoto(array $payload): array
{
    ensureUserProfilePhotoColumn();

    $id = (int)($payload['id'] ?? 0);
    if ($id <= 0) {
        throw new RuntimeException('Invalid profile account.');
    }

    $photoRaw = trim((string)($payload['profile_photo'] ?? ''));
    if ($photoRaw === '') {
        throw new RuntimeException('Profile photo is required.');
    }

    if (!preg_match('/^data:image\/(?:png|jpg|jpeg|webp|gif);base64,[A-Za-z0-9+\/=]+$/i', $photoRaw)) {
        throw new RuntimeException('Invalid image format.');
    }

    if (strlen($photoRaw) > 2_200_000) {
        throw new RuntimeException('Profile photo is too large.');
    }

    execute('UPDATE users SET profile_photo = :profile_photo WHERE id = :id', [
        'id' => $id,
        'profile_photo' => $photoRaw,
    ]);

    $row = fetchOne('SELECT id, profile_photo FROM users WHERE id = :id LIMIT 1', ['id' => $id]);
    if (!$row) {
        throw new RuntimeException('Unable to save profile photo.');
    }

    return $row;
}

function ensureUserProfilePhotoColumn(): void
{
    static $ready = false;
    if ($ready) {
        return;
    }

    try {
        execute('ALTER TABLE users ADD COLUMN profile_photo LONGTEXT NULL AFTER password');
    } catch (Throwable $e) {
        $message = strtolower((string)$e->getMessage());
        if (strpos($message, 'duplicate column') === false && strpos($message, '1060') === false) {
            throw $e;
        }
    }

    $ready = true;
}

function requestPasswordCode(array $payload): array
{
    ensurePasswordCodeTable();

    $userId = (int)($payload['id'] ?? 0);
    if ($userId <= 0) {
        throw new RuntimeException('Invalid user account.');
    }

    $user = fetchOne('SELECT id, name, role, email, status FROM users WHERE id = :id', ['id' => $userId]);
    if (!$user || (string)$user['status'] !== 'active') {
        throw new RuntimeException('Only active accounts can request a verification code.');
    }

    $code = (string)random_int(100000, 999999);
    $ttlMinutes = 10;
    $expiresAt = date('Y-m-d H:i:s', time() + ($ttlMinutes * 60));
    $requestedRecipient = trim((string)($payload['email'] ?? ''));
    $recipient = resolvePasswordCodeRecipient($requestedRecipient);

    // Invalidate previous pending codes and keep only the latest request active.
    execute('UPDATE password_change_codes SET is_used = 1, used_at = NOW() WHERE user_id = :user_id AND is_used = 0', [
        'user_id' => $userId,
    ]);

    execute('
        INSERT INTO password_change_codes (
            user_id,
            code_hash,
            email_snapshot,
            sent_to_email,
            expires_at,
            attempt_count,
            is_used,
            created_at
        )
        VALUES (
            :user_id,
            :code_hash,
            :email_snapshot,
            :sent_to_email,
            :expires_at,
            0,
            0,
            NOW()
        )
    ', [
        'user_id' => $userId,
        'code_hash' => hash('sha256', $code),
        'email_snapshot' => (string)$user['email'],
        'sent_to_email' => $recipient,
        'expires_at' => $expiresAt,
    ]);

    $mailSent = sendPasswordCodeEmail((string)$user['name'], (string)$user['role'], $code, $recipient, $ttlMinutes);
    if (!$mailSent) {
        $mailError = passwordCodeMailError();
        if (isLocalDebugMode()) {
            return [
                'sent' => false,
                'sent_to' => $recipient,
                'expires_at' => $expiresAt,
                'debug_code' => $code,
                'warning' => $mailError !== '' ? $mailError : 'Mail transport unavailable on localhost.',
            ];
        }
        if ($mailError !== '') {
            throw new RuntimeException($mailError);
        }
        throw new RuntimeException('Unable to send verification code email. Configure Gmail SMTP in config.php.');
    }

    return [
        'sent' => true,
        'sent_to' => $recipient,
        'expires_at' => $expiresAt,
    ];
}

function verifyPasswordCode(array $payload): array
{
    ensurePasswordCodeTable();

    $userId = (int)($payload['id'] ?? 0);
    $verificationCode = trim((string)($payload['verification_code'] ?? ''));
    if ($userId <= 0) {
        throw new RuntimeException('Invalid user account.');
    }
    if ($verificationCode === '') {
        throw new RuntimeException('Verification code is required.');
    }

    $row = fetchOne('
        SELECT id, code_hash, expires_at, attempt_count, is_used
        FROM password_change_codes
        WHERE user_id = :user_id
        ORDER BY id DESC
        LIMIT 1
    ', [
        'user_id' => $userId,
    ]);
    if (!$row || (int)$row['is_used'] === 1) {
        throw new RuntimeException('Request a new verification code first.');
    }

    $codeId = (int)$row['id'];
    $attemptCount = (int)$row['attempt_count'];
    $expiresAt = strtotime((string)$row['expires_at']);
    if ($expiresAt === false || $expiresAt < time()) {
        execute('UPDATE password_change_codes SET is_used = 1, used_at = NOW() WHERE id = :id', ['id' => $codeId]);
        throw new RuntimeException('Verification code expired. Request a new code.');
    }

    $incomingHash = hash('sha256', $verificationCode);
    if (!hash_equals((string)$row['code_hash'], $incomingHash)) {
        $nextAttempts = $attemptCount + 1;
        if ($nextAttempts >= 5) {
            execute('
                UPDATE password_change_codes
                SET attempt_count = :attempt_count, is_used = 1, used_at = NOW()
                WHERE id = :id
            ', [
                'id' => $codeId,
                'attempt_count' => $nextAttempts,
            ]);
            throw new RuntimeException('Invalid verification code. Too many attempts; request a new code.');
        }

        execute('UPDATE password_change_codes SET attempt_count = :attempt_count WHERE id = :id', [
            'id' => $codeId,
            'attempt_count' => $nextAttempts,
        ]);
        throw new RuntimeException('Invalid verification code.');
    }

    $token = bin2hex(random_bytes(24));
    $tokenHash = hash('sha256', $token);
    $verifiedUntil = date('Y-m-d H:i:s', time() + (10 * 60));

    execute('
        UPDATE password_change_codes
        SET verified_token_hash = :token_hash, verified_until = :verified_until
        WHERE id = :id
    ', [
        'id' => $codeId,
        'token_hash' => $tokenHash,
        'verified_until' => $verifiedUntil,
    ]);

    return [
        'verified' => true,
        'verification_token' => $token,
        'verified_until' => $verifiedUntil,
        'verified_until_unix' => time() + (10 * 60),
    ];
}

function consumePasswordVerificationCode(int $userId, string $verificationCode): void
{
    ensurePasswordCodeTable();

    if ($userId <= 0 || $verificationCode === '') {
        throw new RuntimeException('Verification code is required to change password.');
    }

    $row = fetchOne('
        SELECT id, code_hash, expires_at, attempt_count
        FROM password_change_codes
        WHERE user_id = :user_id AND is_used = 0
        ORDER BY id DESC
        LIMIT 1
    ', [
        'user_id' => $userId,
    ]);

    if (!$row) {
        throw new RuntimeException('Request a verification code first.');
    }

    $codeId = (int)$row['id'];
    $attemptCount = (int)$row['attempt_count'];
    $expiresAt = strtotime((string)$row['expires_at']);
    if ($expiresAt === false || $expiresAt < time()) {
        execute('UPDATE password_change_codes SET is_used = 1, used_at = NOW() WHERE id = :id', ['id' => $codeId]);
        throw new RuntimeException('Verification code expired. Request a new code.');
    }

    $incomingHash = hash('sha256', $verificationCode);
    if (!hash_equals((string)$row['code_hash'], $incomingHash)) {
        $nextAttempts = $attemptCount + 1;
        if ($nextAttempts >= 5) {
            execute('
                UPDATE password_change_codes
                SET attempt_count = :attempt_count, is_used = 1, used_at = NOW()
                WHERE id = :id
            ', [
                'id' => $codeId,
                'attempt_count' => $nextAttempts,
            ]);
            throw new RuntimeException('Invalid verification code. Too many attempts; request a new code.');
        }

        execute('UPDATE password_change_codes SET attempt_count = :attempt_count WHERE id = :id', [
            'id' => $codeId,
            'attempt_count' => $nextAttempts,
        ]);
        throw new RuntimeException('Invalid verification code.');
    }

    execute('UPDATE password_change_codes SET is_used = 1, used_at = NOW() WHERE id = :id', ['id' => $codeId]);
}

function consumePasswordVerificationToken(int $userId, string $verificationToken): void
{
    ensurePasswordCodeTable();

    if ($userId <= 0 || $verificationToken === '') {
        throw new RuntimeException('Verify the code first before changing password.');
    }

    $row = fetchOne('
        SELECT id, verified_token_hash, verified_until, is_used
        FROM password_change_codes
        WHERE user_id = :user_id
        ORDER BY id DESC
        LIMIT 1
    ', [
        'user_id' => $userId,
    ]);

    if (!$row || (int)$row['is_used'] === 1) {
        throw new RuntimeException('Request and verify a new code before changing password.');
    }

    $codeId = (int)$row['id'];
    $storedTokenHash = trim((string)($row['verified_token_hash'] ?? ''));
    if ($storedTokenHash === '') {
        throw new RuntimeException('Verification pending. Click Verify Code first.');
    }

    $verifiedUntilTs = strtotime((string)($row['verified_until'] ?? ''));
    if ($verifiedUntilTs === false || $verifiedUntilTs < time()) {
        execute('
            UPDATE password_change_codes
            SET verified_token_hash = NULL, verified_until = NULL
            WHERE id = :id
        ', ['id' => $codeId]);
        throw new RuntimeException('Verification expired. Verify code again.');
    }

    $incomingTokenHash = hash('sha256', $verificationToken);
    if (!hash_equals($storedTokenHash, $incomingTokenHash)) {
        throw new RuntimeException('Verification invalid. Verify code again.');
    }

    execute('
        UPDATE password_change_codes
        SET is_used = 1, used_at = NOW(), verified_token_hash = NULL, verified_until = NULL
        WHERE id = :id
    ', ['id' => $codeId]);
}

function ensurePasswordCodeTable(): void
{
    static $isReady = false;
    if ($isReady) {
        return;
    }

    execute('
        CREATE TABLE IF NOT EXISTS password_change_codes (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            code_hash VARCHAR(64) NOT NULL,
            email_snapshot VARCHAR(120) NOT NULL,
            sent_to_email VARCHAR(120) NOT NULL,
            expires_at DATETIME NOT NULL,
            attempt_count INT NOT NULL DEFAULT 0,
            verified_token_hash VARCHAR(64) NULL,
            verified_until DATETIME NULL,
            is_used TINYINT(1) NOT NULL DEFAULT 0,
            created_at DATETIME NOT NULL,
            used_at DATETIME NULL,
            CONSTRAINT fk_password_change_codes_user
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            INDEX idx_password_change_codes_user (user_id, is_used, created_at),
            INDEX idx_password_change_codes_expiry (expires_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ');

    ensurePasswordCodeColumn('verified_token_hash', 'VARCHAR(64) NULL');
    ensurePasswordCodeColumn('verified_until', 'DATETIME NULL');

    $isReady = true;
}

function ensurePasswordCodeColumn(string $columnName, string $definition): void
{
    $exists = (int)scalar('
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = "password_change_codes"
          AND COLUMN_NAME = :column_name
    ', [
        'column_name' => $columnName,
    ]);

    if ($exists > 0) {
        return;
    }

    execute(sprintf('ALTER TABLE password_change_codes ADD COLUMN %s %s', $columnName, $definition));
}

function ensureAdmissionsRespiratoryRateColumn(): void
{
    static $isReady = false;
    if ($isReady) {
        return;
    }

    $exists = (int)scalar('
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = "admissions"
          AND COLUMN_NAME = "respiratory_rate"
    ');

    if ($exists === 0) {
        execute('ALTER TABLE admissions ADD COLUMN respiratory_rate INT NOT NULL DEFAULT 20 AFTER heart_rate');
    }

    $isReady = true;
}

function passwordCodeRecipientEmail(): string
{
    $override = fetchOne('SELECT setting_value FROM settings WHERE setting_key = "password_code_email_to" LIMIT 1');
    $overrideEmail = trim((string)($override['setting_value'] ?? ''));
    if (isGmailAddress($overrideEmail)) {
        return strtolower($overrideEmail);
    }

    $recipient = trim((string)(defined('PASSWORD_CODE_EMAIL_TO') ? PASSWORD_CODE_EMAIL_TO : ''));
    if (!isGmailAddress($recipient)) {
        throw new RuntimeException('Password code recipient Gmail is not configured.');
    }
    return strtolower($recipient);
}

function resolvePasswordCodeRecipient(string $requestedEmail): string
{
    // Always use configured recipient from System Settings.
    // The requestedEmail parameter is kept for backward compatibility.
    return passwordCodeRecipientEmail();
}

function isGmailAddress(string $email): bool
{
    $email = strtolower(trim($email));
    if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return false;
    }
    return str_ends_with($email, '@gmail.com') || str_ends_with($email, '@googlemail.com');
}

function isDeliverableEmailAddress(string $email): bool
{
    $email = trim($email);
    if ($email === '') {
        return false;
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return false;
    }

    $domain = strtolower((string)substr(strrchr($email, '@') ?: '', 1));
    if ($domain === '' || $domain === 'localhost') {
        return false;
    }
    if (preg_match('/\.(local|test|invalid)$/', $domain)) {
        return false;
    }

    return true;
}

function sendPasswordCodeEmail(string $name, string $role, string $code, string $to, int $ttlMinutes): bool
{
    setPasswordCodeMailError('');

    $subject = 'Clinic System Password Change Verification Code';
    $message = "A password change request was made for the Clinic System.\n\n"
        . "Account Name: {$name}\n"
        . "Role: {$role}\n"
        . "Verification Code: {$code}\n"
        . "Expires In: {$ttlMinutes} minutes\n\n"
        . "If you did not request this change, ignore this email.\n\n"
        . "CDM Clinic System";

    $headers = [
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
    ];

    $fromEmail = trim((string)(defined('PASSWORD_CODE_EMAIL_FROM') ? PASSWORD_CODE_EMAIL_FROM : ''));
    $fromName = trim((string)(defined('PASSWORD_CODE_EMAIL_FROM_NAME') ? PASSWORD_CODE_EMAIL_FROM_NAME : 'CDM Clinic System'));
    if ($fromEmail !== '') {
        $headers[] = 'From: ' . $fromName . ' <' . $fromEmail . '>';
        $headers[] = 'Reply-To: ' . $fromEmail;
    }

    if (passwordCodeSmtpEnabled()) {
        $smtpError = '';
        if (sendPasswordCodeEmailSmtp($fromEmail, $fromName, $to, $subject, $message, $smtpError)) {
            return true;
        }

        // Try PHP mail() as fallback for shared-hosting environments.
        $fallbackSent = @mail($to, $subject, $message, implode("\r\n", $headers));
        if ($fallbackSent) {
            setPasswordCodeMailError('');
            return true;
        }

        if ($smtpError === '') {
            $smtpError = 'Unable to send verification code via SMTP and mail() fallback.';
        } else {
            $smtpError .= ' mail() fallback also failed.';
        }
        setPasswordCodeMailError($smtpError);
        return false;
    }

    $sent = @mail($to, $subject, $message, implode("\r\n", $headers));
    if (!$sent) {
        setPasswordCodeMailError('Mail transport unavailable. Enable SMTP in config.php for Gmail delivery.');
    }
    return $sent;
}

function sendStaffAccountCreatedEmail(string $to, string $name, string $staffId, string $role, string $schedule, string $password, string &$error = ''): bool
{
    $error = '';

    $subject = 'Clinic System Account Created';
    $roleLabel = ucfirst(trim($role) !== '' ? $role : 'staff');
    $message = "Hello {$name},\n\n"
        . "Your Clinic System account has been created.\n\n"
        . "Staff ID: {$staffId}\n"
        . "Role: {$roleLabel}\n"
        . "Email: {$to}\n"
        . "Schedule: {$schedule}\n"
        . "Temporary Password: {$password}\n\n"
        . "Please sign in and change your password after first login.\n\n"
        . "CDM Clinic System";

    $headers = [
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
    ];

    $fromEmail = trim((string)(defined('PASSWORD_CODE_EMAIL_FROM') ? PASSWORD_CODE_EMAIL_FROM : ''));
    $fromName = trim((string)(defined('PASSWORD_CODE_EMAIL_FROM_NAME') ? PASSWORD_CODE_EMAIL_FROM_NAME : 'CDM Clinic System'));
    if ($fromEmail !== '') {
        $headers[] = 'From: ' . $fromName . ' <' . $fromEmail . '>';
        $headers[] = 'Reply-To: ' . $fromEmail;
    }

    if (passwordCodeSmtpEnabled()) {
        $smtpError = '';
        if (sendPasswordCodeEmailSmtp($fromEmail, $fromName, $to, $subject, $message, $smtpError)) {
            return true;
        }

        $fallbackSent = @mail($to, $subject, $message, implode("\r\n", $headers));
        if ($fallbackSent) {
            return true;
        }

        if ($smtpError === '') {
            $error = 'Unable to send account notification via SMTP and mail() fallback.';
        } else {
            $error = $smtpError . ' mail() fallback also failed.';
        }
        return false;
    }

    $sent = @mail($to, $subject, $message, implode("\r\n", $headers));
    if (!$sent) {
        $error = 'Mail transport unavailable. Enable SMTP in config.php for Gmail delivery.';
        return false;
    }

    return true;
}

function passwordCodeSmtpEnabled(): bool
{
    return (bool)(defined('PASSWORD_CODE_SMTP_ENABLED') ? PASSWORD_CODE_SMTP_ENABLED : false);
}

function passwordCodeMailError(): string
{
    return trim((string)($GLOBALS['PASSWORD_CODE_MAIL_ERROR'] ?? ''));
}

function setPasswordCodeMailError(string $message): void
{
    $GLOBALS['PASSWORD_CODE_MAIL_ERROR'] = $message;
}

function sendPasswordCodeEmailSmtp(string $fromEmail, string $fromName, string $to, string $subject, string $message, string &$error): bool
{
    $host = trim((string)(defined('PASSWORD_CODE_SMTP_HOST') ? PASSWORD_CODE_SMTP_HOST : ''));
    $port = (int)(defined('PASSWORD_CODE_SMTP_PORT') ? PASSWORD_CODE_SMTP_PORT : 587);
    $encryption = strtolower(trim((string)(defined('PASSWORD_CODE_SMTP_ENCRYPTION') ? PASSWORD_CODE_SMTP_ENCRYPTION : 'tls')));
    $username = trim((string)(defined('PASSWORD_CODE_SMTP_USERNAME') ? PASSWORD_CODE_SMTP_USERNAME : ''));
    $password = trim((string)(defined('PASSWORD_CODE_SMTP_APP_PASSWORD') ? PASSWORD_CODE_SMTP_APP_PASSWORD : ''));
    if ($password === '') {
        $password = trim((string)(getenv('CDM_GMAIL_APP_PASSWORD') ?: ''));
    }
    // Gmail App Password is shown in groups (e.g., "abcd efgh ijkl mnop");
    // remove spaces/tabs/newlines so SMTP AUTH gets the real secret.
    $password = preg_replace('/\s+/', '', $password);
    $timeout = (int)(defined('PASSWORD_CODE_SMTP_TIMEOUT') ? PASSWORD_CODE_SMTP_TIMEOUT : 20);

    if ($host === '' || $username === '' || $password === '') {
        $error = 'SMTP is enabled but not fully configured. Set PASSWORD_CODE_SMTP_APP_PASSWORD in config.php or CDM_GMAIL_APP_PASSWORD in server env.';
        return false;
    }

    if ($fromEmail === '') {
        $fromEmail = $username;
    }

    $context = stream_context_create([
        'ssl' => [
            'verify_peer' => false,
            'verify_peer_name' => false,
            'allow_self_signed' => true,
        ],
    ]);

    $socket = @stream_socket_client(
        'tcp://' . $host . ':' . $port,
        $errno,
        $errstr,
        max(5, $timeout),
        STREAM_CLIENT_CONNECT,
        $context
    );
    if (!$socket) {
        $error = 'SMTP connection failed: ' . $errstr . ' (' . $errno . ')';
        return false;
    }

    stream_set_timeout($socket, max(5, $timeout));

    if (!smtpExpectCodes($socket, [220], $error)) {
        fclose($socket);
        return false;
    }
    if (!smtpSendCommand($socket, 'EHLO clinic.local', [250], $error)) {
        fclose($socket);
        return false;
    }

    if ($encryption === 'tls') {
        if (!smtpSendCommand($socket, 'STARTTLS', [220], $error)) {
            fclose($socket);
            return false;
        }
        $cryptoOk = @stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT);
        if ($cryptoOk !== true) {
            fclose($socket);
            $error = 'SMTP STARTTLS failed.';
            return false;
        }
        if (!smtpSendCommand($socket, 'EHLO clinic.local', [250], $error)) {
            fclose($socket);
            return false;
        }
    }

    if (!smtpSendCommand($socket, 'AUTH LOGIN', [334], $error)) {
        fclose($socket);
        return false;
    }
    if (!smtpSendCommand($socket, base64_encode($username), [334], $error)) {
        fclose($socket);
        return false;
    }
    if (!smtpSendCommand($socket, base64_encode($password), [235], $error)) {
        fclose($socket);
        return false;
    }
    if (!smtpSendCommand($socket, 'MAIL FROM:<' . $fromEmail . '>', [250], $error)) {
        fclose($socket);
        return false;
    }
    if (!smtpSendCommand($socket, 'RCPT TO:<' . $to . '>', [250, 251], $error)) {
        fclose($socket);
        return false;
    }
    if (!smtpSendCommand($socket, 'DATA', [354], $error)) {
        fclose($socket);
        return false;
    }

    $subjectHeader = function_exists('mb_encode_mimeheader')
        ? mb_encode_mimeheader($subject, 'UTF-8')
        : $subject;

    $safeMessage = preg_replace("/\r\n|\r|\n/", "\r\n", $message);
    $safeMessage = preg_replace('/^\./m', '..', (string)$safeMessage);

    $dataLines = [
        'Date: ' . gmdate('D, d M Y H:i:s') . ' +0000',
        'From: ' . $fromName . ' <' . $fromEmail . '>',
        'To: ' . $to,
        'Subject: ' . $subjectHeader,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
        '',
        $safeMessage,
    ];
    $data = implode("\r\n", $dataLines) . "\r\n.\r\n";
    fwrite($socket, $data);

    if (!smtpExpectCodes($socket, [250], $error)) {
        fclose($socket);
        return false;
    }

    smtpSendCommand($socket, 'QUIT', [221], $error);
    fclose($socket);
    return true;
}

function smtpSendCommand($socket, string $command, array $expectedCodes, string &$error): bool
{
    fwrite($socket, $command . "\r\n");
    return smtpExpectCodes($socket, $expectedCodes, $error);
}

function smtpExpectCodes($socket, array $expectedCodes, string &$error): bool
{
    $response = '';
    $lastLine = '';

    while (!feof($socket)) {
        $line = fgets($socket, 515);
        if ($line === false) {
            break;
        }
        $response .= $line;
        $lastLine = trim($line);
        if (preg_match('/^\d{3}\s/', $line)) {
            break;
        }
    }

    if ($lastLine === '' || !preg_match('/^(\d{3})/', $lastLine, $m)) {
        $error = 'SMTP invalid response: ' . trim($response);
        return false;
    }

    $code = (int)$m[1];
    if (!in_array($code, $expectedCodes, true)) {
        $error = 'SMTP rejected request (' . $code . '): ' . trim($response);
        return false;
    }

    return true;
}

function isLocalDebugMode(): bool
{
    $host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ($_SERVER['SERVER_NAME'] ?? '')));
    return $host === '' || strpos($host, 'localhost') !== false || strpos($host, '127.0.0.1') !== false;
}

function underObservation(): array
{
    synchronizeObservationStates();

    return fetchAll('
        SELECT
            os.id,
            os.admission_id,
            os.patient_id,
            s.student_id,
            s.patient_category,
            s.full_name AS patient_name,
            a.status AS admission_status,
            a.chief_complaint,
            b.bed_number,
            COALESCE(u.name, "Unassigned") AS assigned_staff,
            os.start_time,
            os.duration_seconds,
            os.ends_at,
            os.is_paused,
            os.paused_remaining_seconds,
            os.status,
            os.notes,
            os.final_status,
            os.end_time,
            CASE
                WHEN os.final_status <> "active" THEN GREATEST(TIMESTAMPDIFF(SECOND, os.start_time, COALESCE(os.end_time, NOW())), 0)
                WHEN os.is_paused = 1 THEN GREATEST(COALESCE(os.paused_remaining_seconds, 0), 0)
                ELSE GREATEST(TIMESTAMPDIFF(SECOND, os.start_time, NOW()), 0)
            END AS elapsed_seconds,
            0 AS remaining_seconds,
            0 AS is_overdue
        FROM observation_sessions os
        INNER JOIN admissions a ON a.id = os.admission_id
        INNER JOIN students s ON s.id = os.patient_id
        LEFT JOIN beds b ON b.id = a.bed_id
        LEFT JOIN users u ON u.id = os.assigned_staff_id
        WHERE a.discharge_time IS NULL
          AND s.is_deleted = 0
        ORDER BY b.id, os.id
    ');
}

function observationControl(array $payload): array
{
    $action = trim((string)($payload['control_action'] ?? ''));
    $admissionId = (int)($payload['admission_id'] ?? 0);
    $sessionId = (int)($payload['session_id'] ?? 0);
    $userId = (int)($payload['user_id'] ?? 0);

    $session = null;
    if ($sessionId > 0) {
        $session = fetchOne('SELECT * FROM observation_sessions WHERE id = :id LIMIT 1', ['id' => $sessionId]);
    } elseif ($admissionId > 0) {
        $session = fetchOne('SELECT * FROM observation_sessions WHERE admission_id = :admission_id LIMIT 1', ['admission_id' => $admissionId]);
    }

    if (!$session) {
        throw new RuntimeException('Observation session not found.');
    }

    $sessionId = (int)$session['id'];
    $admissionId = (int)$session['admission_id'];
    $patient = fetchOne('SELECT full_name FROM students WHERE id = :id', ['id' => (int)$session['patient_id']]);
    $patientName = (string)($patient['full_name'] ?? 'Patient');

    if ($action === 'start') {
        execute('
            UPDATE observation_sessions
            SET start_time = NOW(),
                duration_seconds = 0,
                ends_at = NULL,
                is_paused = 0,
                paused_remaining_seconds = NULL,
                status = "running",
                final_status = "active",
                end_time = NULL,
                updated_at = NOW()
            WHERE id = :id
        ', [
            'id' => $sessionId,
        ]);
        addObservationTimeline($admissionId, 'Observation timer started.', $userId > 0 ? $userId : null);
    } elseif ($action === 'pause') {
        $elapsed = (int)max(0, (int)scalar('SELECT GREATEST(TIMESTAMPDIFF(SECOND, start_time, NOW()), 0) FROM observation_sessions WHERE id = :id', ['id' => $sessionId]));
        execute('
            UPDATE observation_sessions
            SET is_paused = 1,
                paused_remaining_seconds = :elapsed,
                status = "paused",
                updated_at = NOW()
            WHERE id = :id
        ', [
            'id' => $sessionId,
            'elapsed' => $elapsed,
        ]);
        addObservationTimeline($admissionId, 'Observation timer paused.', $userId > 0 ? $userId : null);
    } elseif ($action === 'resume') {
        $elapsed = max(0, (int)($session['paused_remaining_seconds'] ?? 0));
        execute('
            UPDATE observation_sessions
            SET is_paused = 0,
                paused_remaining_seconds = NULL,
                start_time = DATE_SUB(NOW(), INTERVAL :elapsed SECOND),
                status = "running",
                updated_at = NOW()
            WHERE id = :id
        ', [
            'id' => $sessionId,
            'elapsed' => $elapsed,
        ]);
        addObservationTimeline($admissionId, 'Observation timer resumed.', $userId > 0 ? $userId : null);
    } elseif ($action === 'extend') {
        $extraMinutes = max(1, (int)($payload['extend_minutes'] ?? 5));
        $extraSeconds = $extraMinutes * 60;

        if ((int)$session['is_paused'] === 1) {
            execute('
                UPDATE observation_sessions
                SET paused_remaining_seconds = COALESCE(paused_remaining_seconds, 0) + :extra_seconds,
                    updated_at = NOW()
                WHERE id = :id
            ', [
                'id' => $sessionId,
                'extra_seconds' => $extraSeconds,
            ]);
        } else {
            execute('
                UPDATE observation_sessions
                SET start_time = DATE_SUB(start_time, INTERVAL :extra_seconds SECOND),
                    status = "running",
                    updated_at = NOW()
                WHERE id = :id
            ', [
                'id' => $sessionId,
                'extra_seconds' => $extraSeconds,
            ]);
        }
        addObservationTimeline($admissionId, 'Observation extended by ' . $extraMinutes . ' minutes.', $userId > 0 ? $userId : null);
    } elseif ($action === 'add_note') {
        $note = trim((string)($payload['note'] ?? ''));
        if ($note === '') {
            throw new RuntimeException('Observation note is required.');
        }
        execute('
            INSERT INTO observation_notes (session_id, note_text, created_by, created_at)
            VALUES (:session_id, :note_text, :created_by, NOW())
        ', [
            'session_id' => $sessionId,
            'note_text' => $note,
            'created_by' => $userId > 0 ? $userId : null,
        ]);
        execute('UPDATE observation_sessions SET notes = :notes, updated_at = NOW() WHERE id = :id', [
            'id' => $sessionId,
            'notes' => $note,
        ]);
    } elseif ($action === 'discharge') {
        $finalStatus = trim((string)($payload['final_status'] ?? 'discharged'));
        if (!in_array($finalStatus, ['discharged', 'referred', 'follow_up'], true)) {
            $finalStatus = 'discharged';
        }

        $admissionStatus = $finalStatus === 'follow_up' ? 'discharged' : $finalStatus;
        execute('
            UPDATE admissions
            SET discharge_time = NOW(), status = :status, updated_at = NOW()
            WHERE id = :id
        ', [
            'id' => $admissionId,
            'status' => $admissionStatus,
        ]);

        execute('
            UPDATE beds
            SET status = "available", current_admission_id = NULL
            WHERE id = (SELECT bed_id FROM admissions WHERE id = :admission_id)
        ', ['admission_id' => $admissionId]);

        execute('
            UPDATE observation_sessions
            SET status = :status,
                final_status = :status,
                end_time = NOW(),
                is_paused = 0,
                paused_remaining_seconds = NULL,
                updated_at = NOW()
            WHERE id = :id
        ', [
            'id' => $sessionId,
            'status' => $finalStatus,
        ]);

        addObservationTimeline($admissionId, 'Patient marked as ' . str_replace('_', ' ', $finalStatus) . '.', $userId > 0 ? $userId : null);
        notifyRole('admin', 'patients', 'patient_discharged', 'Patient Disposition Updated', $patientName . ' marked as ' . str_replace('_', ' ', $finalStatus) . '.', 'observation-history', $admissionId);
        notifyRole('staff', 'patients', 'patient_discharged', 'Patient Disposition Updated', $patientName . ' marked as ' . str_replace('_', ' ', $finalStatus) . '.', 'observation-history', $admissionId);
    } else {
        throw new RuntimeException('Invalid observation control action.');
    }

    synchronizeObservationStates();
    return ['updated' => true];
}

function observationHistory(array $query): array
{
    $search = trim((string)($query['search'] ?? ''));
    $dateFrom = trim((string)($query['date_from'] ?? ''));
    $dateTo = trim((string)($query['date_to'] ?? ''));
    $status = trim((string)($query['status'] ?? ''));

    $where = ['os.final_status <> "active"'];
    $params = [];

    if ($search !== '') {
        $where[] = '(s.full_name LIKE :search OR s.student_id LIKE :search)';
        $params['search'] = '%' . $search . '%';
    }
    if ($dateFrom !== '') {
        $where[] = 'DATE(os.start_time) >= :date_from';
        $params['date_from'] = $dateFrom;
    }
    if ($dateTo !== '') {
        $where[] = 'DATE(COALESCE(os.end_time, os.ends_at, os.updated_at)) <= :date_to';
        $params['date_to'] = $dateTo;
    }
    if ($status !== '') {
        if ($status === 'escalated') {
            $where[] = '(a.status IN ("transferred","referred") OR os.final_status IN ("referred","follow_up"))';
        } elseif (in_array($status, ['discharged', 'referred', 'follow_up'], true)) {
            $where[] = 'os.final_status = :status';
            $params['status'] = $status;
        }
    }

    $sql = '
        SELECT
            os.id,
            os.admission_id,
            a.status AS admission_status,
            s.student_id,
            s.full_name AS patient_name,
            s.patient_category,
            os.start_time,
            COALESCE(os.end_time, os.ends_at, os.updated_at) AS end_time,
            TIMESTAMPDIFF(SECOND, os.start_time, COALESCE(os.end_time, os.ends_at, os.updated_at)) AS total_duration_seconds,
            COALESCE(u.name, "Unassigned") AS assigned_staff,
            os.notes,
            os.final_status
        FROM observation_sessions os
        INNER JOIN students s ON s.id = os.patient_id
        INNER JOIN admissions a ON a.id = os.admission_id
        LEFT JOIN users u ON u.id = os.assigned_staff_id
        WHERE ' . implode(' AND ', $where) . '
        ORDER BY COALESCE(os.end_time, os.ends_at, os.updated_at) DESC
    ';

    return fetchAll($sql, $params);
}

function deleteObservationHistory(array $payload): array
{
    $search = trim((string)($payload['search'] ?? ''));
    $dateFrom = trim((string)($payload['date_from'] ?? ''));
    $dateTo = trim((string)($payload['date_to'] ?? ''));
    $status = trim((string)($payload['status'] ?? ''));

    $where = ['os.final_status <> "active"'];
    $params = [];

    if ($search !== '') {
        $where[] = '(s.full_name LIKE :search OR s.student_id LIKE :search)';
        $params['search'] = '%' . $search . '%';
    }
    if ($dateFrom !== '') {
        $where[] = 'DATE(os.start_time) >= :date_from';
        $params['date_from'] = $dateFrom;
    }
    if ($dateTo !== '') {
        $where[] = 'DATE(COALESCE(os.end_time, os.ends_at, os.updated_at)) <= :date_to';
        $params['date_to'] = $dateTo;
    }
    if ($status !== '') {
        if ($status === 'escalated') {
            $where[] = '(a.status IN ("transferred","referred") OR os.final_status IN ("referred","follow_up"))';
        } elseif (in_array($status, ['discharged', 'referred', 'follow_up'], true)) {
            $where[] = 'os.final_status = :status';
            $params['status'] = $status;
        }
    }

    $count = (int)scalar('
        SELECT COUNT(*)
        FROM observation_sessions os
        INNER JOIN students s ON s.id = os.patient_id
        INNER JOIN admissions a ON a.id = os.admission_id
        WHERE ' . implode(' AND ', $where) . '
    ', $params);

    if ($count <= 0) {
        return ['deleted' => 0];
    }

    execute('
        DELETE os
        FROM observation_sessions os
        INNER JOIN students s ON s.id = os.patient_id
        INNER JOIN admissions a ON a.id = os.admission_id
        WHERE ' . implode(' AND ', $where) . '
    ', $params);

    touchDataSyncStamp();
    addActivity('observation', 'Deleted ' . $count . ' observation history records', 'System');
    return ['deleted' => $count];
}

function deleteObservationHistoryItem(array $payload): array
{
    $sessionId = (int)($payload['session_id'] ?? 0);
    if ($sessionId <= 0) {
        throw new RuntimeException('Invalid observation history session ID.');
    }

    $session = fetchOne('
        SELECT os.id, s.full_name AS patient_name
        FROM observation_sessions os
        INNER JOIN students s ON s.id = os.patient_id
        WHERE os.id = :id
    ', ['id' => $sessionId]);

    if (!$session) {
        throw new RuntimeException('Observation history record not found.');
    }

    execute('DELETE FROM observation_sessions WHERE id = :id LIMIT 1', ['id' => $sessionId]);
    touchDataSyncStamp();
    addActivity('observation', 'Deleted observation history record for ' . $session['patient_name'], 'System');

    return ['deleted' => 1];
}

function observationTimeline(int $sessionId): array
{
    if ($sessionId <= 0) {
        throw new RuntimeException('Invalid observation session.');
    }

    $session = fetchOne('
        SELECT
            os.id,
            os.admission_id,
            os.start_time,
            os.ends_at,
            os.end_time,
            os.duration_seconds,
            os.is_paused,
            os.paused_remaining_seconds,
            CASE
                WHEN os.final_status <> "active" THEN GREATEST(TIMESTAMPDIFF(SECOND, os.start_time, COALESCE(os.end_time, NOW())), 0)
                WHEN os.is_paused = 1 THEN GREATEST(COALESCE(os.paused_remaining_seconds, 0), 0)
                ELSE GREATEST(TIMESTAMPDIFF(SECOND, os.start_time, NOW()), 0)
            END AS total_duration_seconds,
            os.status,
            os.final_status,
            os.notes,
            s.student_id,
            s.full_name AS patient_name,
            s.patient_category,
            COALESCE(u.name, "Unassigned") AS assigned_staff
        FROM observation_sessions os
        INNER JOIN students s ON s.id = os.patient_id
        LEFT JOIN users u ON u.id = os.assigned_staff_id
        WHERE os.id = :id
        LIMIT 1
    ', ['id' => $sessionId]);

    if (!$session) {
        throw new RuntimeException('Observation session not found.');
    }

    $notes = fetchAll('
        SELECT onote.id, onote.note_text, onote.created_at, COALESCE(u.name, "System") AS created_by_name
        FROM observation_notes onote
        LEFT JOIN users u ON u.id = onote.created_by
        WHERE onote.session_id = :session_id
        ORDER BY onote.created_at ASC
    ', ['session_id' => $sessionId]);

    return [
        'session' => $session,
        'notes' => $notes,
    ];
}

function notifications(int $userId, string $category = '', string $status = 'all'): array
{
    if ($userId <= 0) {
        return ['items' => [], 'unread_count' => 0, 'by_category' => []];
    }

    processScheduledReports();
    synchronizeObservationStates();
    generateSystemNotifications($userId);
    normalizeUserNotifications($userId);

    $where = ['n.user_id = :user_id', 'n.is_read <> 2'];
    $params = ['user_id' => $userId];

    if ($category !== '' && in_array($category, ['inventory', 'patients', 'observation', 'slips', 'system'], true)) {
        $where[] = 'n.category = :category';
        $params['category'] = $category;
    }
    if ($status === 'unread') {
        $where[] = 'n.is_read = 0';
    }

    $items = fetchAll('
        SELECT n.id, n.category, n.type_key, n.title, n.message, n.ref_module, n.ref_id, n.is_read, n.created_at
        FROM notifications n
        WHERE ' . implode(' AND ', $where) . '
        ORDER BY n.created_at DESC
        LIMIT 120
    ', $params);

    $unreadCount = (int)scalar('SELECT COUNT(*) FROM notifications WHERE user_id = :user_id AND is_read = 0', ['user_id' => $userId]);
    $byCategory = fetchAll('
        SELECT category, COUNT(*) AS total, SUM(CASE WHEN is_read = 0 THEN 1 ELSE 0 END) AS unread
        FROM notifications
        WHERE user_id = :user_id
          AND is_read <> 2
        GROUP BY category
    ', ['user_id' => $userId]);

    return [
        'items' => $items,
        'unread_count' => $unreadCount,
        'by_category' => $byCategory,
    ];
}

function markNotificationRead(int $notificationId, int $userId): array
{
    if ($notificationId <= 0 || $userId <= 0) {
        throw new RuntimeException('Invalid notification request.');
    }

    execute('
        UPDATE notifications
        SET is_read = 1, read_at = NOW()
        WHERE id = :id AND user_id = :user_id AND is_read <> 2
    ', [
        'id' => $notificationId,
        'user_id' => $userId,
    ]);

    return ['updated' => true];
}

function markAllNotificationsRead(int $userId, string $category = ''): array
{
    if ($userId <= 0) {
        throw new RuntimeException('Invalid notification request.');
    }

    if ($category !== '' && in_array($category, ['inventory', 'patients', 'observation', 'slips', 'system'], true)) {
        execute('
            UPDATE notifications
            SET is_read = 1, read_at = NOW()
            WHERE user_id = :user_id AND category = :category AND is_read <> 2
        ', [
            'user_id' => $userId,
            'category' => $category,
        ]);
    } else {
        execute('
            UPDATE notifications
            SET is_read = 1, read_at = NOW()
            WHERE user_id = :user_id AND is_read <> 2
        ', ['user_id' => $userId]);
    }

    return ['updated' => true];
}

function deleteAllNotifications(int $userId, string $category = '', string $status = 'all'): array
{
    if ($userId <= 0) {
        throw new RuntimeException('Invalid notification request.');
    }

    $where = ['user_id = :user_id', 'is_read <> 2'];
    $params = ['user_id' => $userId];

    if ($category !== '' && in_array($category, ['inventory', 'patients', 'observation', 'slips', 'system'], true)) {
        $where[] = 'category = :category';
        $params['category'] = $category;
    }

    if ($status === 'unread') {
        $where[] = 'is_read = 0';
    }

    execute('
        UPDATE notifications
        SET is_read = 2, read_at = NOW()
        WHERE ' . implode(' AND ', $where) . '
    ', $params);

    return ['deleted' => true];
}

function synchronizeObservationStates(): void
{
    execute('
        UPDATE admissions
        SET status = "under_observation",
            updated_at = NOW()
        WHERE discharge_time IS NULL
          AND status <> "under_observation"
    ');

    execute('
        UPDATE beds
        SET status = "occupied"
        WHERE current_admission_id IS NOT NULL
          AND status <> "occupied"
    ');

    execute('
        UPDATE observation_sessions
        SET status = "paused", updated_at = NOW()
        WHERE final_status = "active"
          AND is_paused = 1
          AND status <> "paused"
    ');

    execute('
        UPDATE observation_sessions
        SET status = "running", updated_at = NOW()
        WHERE final_status = "active"
          AND is_paused = 0
          AND status <> "running"
    ');
}

function generateSystemNotifications(int $forUserId = 0): void
{
    $lowStock = fetchAll('
        SELECT id, name, stock_quantity, reorder_level
        FROM medicines
        WHERE is_removed = 0 AND status = "low_stock"
        ORDER BY name
        LIMIT 12
    ');

    foreach ($lowStock as $row) {
        notifyRole('all', 'inventory', 'low_stock', 'Low Stock Medicine', $row['name'] . ' stock is ' . $row['stock_quantity'] . ' (reorder at ' . $row['reorder_level'] . ').', 'medicine-inventory', (int)$row['id'], $forUserId);
    }

    $expiring = fetchAll('
        SELECT id, name, expiration_date
        FROM medicines
        WHERE is_removed = 0
          AND expiration_date <= CURRENT_DATE() + INTERVAL 30 DAY
        ORDER BY expiration_date ASC
        LIMIT 12
    ');

    foreach ($expiring as $row) {
        $expired = (string)$row['expiration_date'] < date('Y-m-d');
        $typeKey = $expired ? 'expired_medicine' : 'expiring_medicine';
        $title = $expired ? 'Expired Medicine Alert' : 'Expiring Medicine Alert';
        $message = $expired
            ? $row['name'] . ' is already expired.'
            : $row['name'] . ' expires on ' . $row['expiration_date'] . '.';
        notifyRole('all', 'inventory', $typeKey, $title, $message, 'medicine-inventory', (int)$row['id'], $forUserId);
    }

    // Observation timers are continuous count-up now; no completed/overdue notifications.
}

function notifyRole(string $role, string $category, string $typeKey, string $title, string $message, string $refModule = '', int $refId = 0, int $forUserId = 0): void
{
    if ($forUserId > 0) {
        createNotification($forUserId, $category, $typeKey, $title, $message, $refModule, $refId);
        return;
    }

    if ($role === 'all') {
        $users = fetchAll('SELECT id FROM users WHERE status = "active"');
    } else {
        $users = fetchAll('SELECT id FROM users WHERE status = "active" AND role = :role', ['role' => $role]);
    }

    foreach ($users as $user) {
        createNotification((int)$user['id'], $category, $typeKey, $title, $message, $refModule, $refId);
    }
}

function createNotification(int $userId, string $category, string $typeKey, string $title, string $message, string $refModule = '', int $refId = 0): void
{
    if ($userId <= 0) {
        return;
    }

    $existing = fetchOne('
        SELECT id, category, title, message, is_read
        FROM notifications
        WHERE user_id = :user_id
          AND type_key = :type_key
          AND COALESCE(ref_module, "") = :ref_module
          AND COALESCE(ref_id, 0) = :ref_id
        ORDER BY created_at DESC, id DESC
        LIMIT 1
    ', [
        'user_id' => $userId,
        'type_key' => $typeKey,
        'ref_module' => $refModule,
        'ref_id' => $refId,
    ]);

    if ($existing) {
        $changed = ((string)($existing['category'] ?? '') !== $category)
            || ((string)($existing['title'] ?? '') !== $title)
            || ((string)($existing['message'] ?? '') !== $message);
        $wasTrashed = (int)($existing['is_read'] ?? 0) === 2;

        // Smart behavior:
        // - if user trashed this exact alert and content is unchanged, keep it deleted
        // - only revive/update when content changed
        if (!$changed && $wasTrashed) {
            return;
        }

        if ($changed || $wasTrashed) {
            execute('
                UPDATE notifications
                SET category = :category,
                    title = :title,
                    message = :message,
                    ref_module = :ref_module,
                    ref_id = :ref_id,
                    is_read = 0,
                    created_at = NOW(),
                    read_at = NULL
                WHERE id = :id
            ', [
                'id' => (int)$existing['id'],
                'category' => $category,
                'title' => $title,
                'message' => $message,
                'ref_module' => $refModule !== '' ? $refModule : null,
                'ref_id' => $refId > 0 ? $refId : null,
            ]);
        }

        execute('
            UPDATE notifications
            SET is_read = 2, read_at = NOW()
            WHERE user_id = :user_id
              AND type_key = :type_key
              AND COALESCE(ref_module, "") = :ref_module
              AND COALESCE(ref_id, 0) = :ref_id
              AND id <> :keep_id
              AND is_read <> 2
        ', [
            'user_id' => $userId,
            'type_key' => $typeKey,
            'ref_module' => $refModule,
            'ref_id' => $refId,
            'keep_id' => (int)$existing['id'],
        ]);

        return;
    }

    execute('
        INSERT INTO notifications (user_id, category, type_key, title, message, ref_module, ref_id, is_read, created_at, read_at)
        VALUES (:user_id, :category, :type_key, :title, :message, :ref_module, :ref_id, 0, NOW(), NULL)
    ', [
        'user_id' => $userId,
        'category' => $category,
        'type_key' => $typeKey,
        'title' => $title,
        'message' => $message,
        'ref_module' => $refModule !== '' ? $refModule : null,
        'ref_id' => $refId > 0 ? $refId : null,
    ]);
}

function normalizeUserNotifications(int $userId): void
{
    if ($userId <= 0) {
        return;
    }

    $rows = fetchAll('
        SELECT id, type_key, COALESCE(ref_module, "") AS ref_module, COALESCE(ref_id, 0) AS ref_id
        FROM notifications
        WHERE user_id = :user_id
          AND is_read <> 2
        ORDER BY created_at DESC, id DESC
    ', ['user_id' => $userId]);

    $seen = [];
    $trashIds = [];
    foreach ($rows as $row) {
        $key = (string)$row['type_key'] . '|' . (string)$row['ref_module'] . '|' . (string)$row['ref_id'];
        if (isset($seen[$key])) {
            $trashIds[] = (int)$row['id'];
            continue;
        }
        $seen[$key] = (int)$row['id'];
    }

    if (!$trashIds) {
        return;
    }

    $placeholders = [];
    $params = [];
    foreach ($trashIds as $idx => $id) {
        $ph = ':id' . $idx;
        $placeholders[] = $ph;
        $params['id' . $idx] = $id;
    }

    execute(
        'UPDATE notifications SET is_read = 2, read_at = NOW() WHERE id IN (' . implode(', ', $placeholders) . ')',
        $params
    );
}

function addObservationTimeline(int $admissionId, string $note, ?int $createdBy = null): void
{
    if ($admissionId <= 0 || trim($note) === '') {
        return;
    }
    $sessionId = (int)scalar('SELECT id FROM observation_sessions WHERE admission_id = :admission_id LIMIT 1', ['admission_id' => $admissionId]);
    if ($sessionId <= 0) {
        return;
    }
    execute('
        INSERT INTO observation_notes (session_id, note_text, created_by, created_at)
        VALUES (:session_id, :note_text, :created_by, NOW())
    ', [
        'session_id' => $sessionId,
        'note_text' => $note,
        'created_by' => $createdBy,
    ]);
}

function refreshMedicineStatuses(): void
{
    execute('UPDATE medicines SET status = "expired" WHERE is_removed = 0 AND expiration_date < CURRENT_DATE()');
    execute('
        UPDATE medicines
        SET status = "low_stock"
        WHERE is_removed = 0 AND expiration_date >= CURRENT_DATE() AND stock_quantity <= reorder_level
    ');
    execute('
        UPDATE medicines
        SET status = "in_stock"
        WHERE is_removed = 0 AND expiration_date >= CURRENT_DATE() AND stock_quantity > reorder_level
    ');
}

function touchDataSyncStamp(): void
{
    $stamp = sprintf('%.6f', microtime(true));
    execute('
        INSERT INTO settings (setting_key, setting_value, updated_at)
        VALUES ("data_sync_stamp", :stamp, NOW())
        ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = NOW()
    ', ['stamp' => $stamp]);
}

function syncStamp(): array
{
    processScheduledReports();
    $stamp = (string)scalar('SELECT setting_value FROM settings WHERE setting_key = "data_sync_stamp" LIMIT 1');
    if ($stamp === '') {
        touchDataSyncStamp();
        $stamp = (string)scalar('SELECT setting_value FROM settings WHERE setting_key = "data_sync_stamp" LIMIT 1');
    }
    return ['stamp' => $stamp];
}

function addActivity(string $type, string $description, string $actor, string $refModule = '', int $refId = 0): void
{
    execute('
        INSERT INTO activities (activity_type, description, actor_name, created_at)
        VALUES (:activity_type, :description, :actor_name, NOW())
    ', [
        'activity_type' => $type,
        'description' => $description,
        'actor_name' => $actor,
    ]);

    touchDataSyncStamp();

    $meta = activityNotificationMeta($type);
    $module = $refModule !== '' ? $refModule : (string)$meta['module'];
    $title = (string)$meta['title'];
    $category = (string)$meta['category'];
    $typeKey = 'activity_' . preg_replace('/[^a-z0-9_]+/i', '_', strtolower($type));
    $message = ($actor !== '' ? ($actor . ': ') : '') . $description;

    notifyRole('all', $category, $typeKey, $title, $message, $module, $refId);
}

function activityNotificationMeta(string $type): array
{
    $key = strtolower(trim($type));
    switch ($key) {
        case 'patient':
            return ['category' => 'patients', 'title' => 'Patient Records Updated', 'module' => 'student-records'];
        case 'admission':
            return ['category' => 'patients', 'title' => 'Patient Admission Updated', 'module' => 'under-observation'];
        case 'discharge':
            return ['category' => 'patients', 'title' => 'Patient Discharge Updated', 'module' => 'observation-history'];
        case 'observation':
            return ['category' => 'observation', 'title' => 'Observation Update', 'module' => 'under-observation'];
        case 'vitals':
            return ['category' => 'observation', 'title' => 'Vital Signs Updated', 'module' => 'vital-signs'];
        case 'treatment':
            return ['category' => 'patients', 'title' => 'Treatment Logs Updated', 'module' => 'treatment-logs'];
        case 'inventory':
            return ['category' => 'inventory', 'title' => 'Medicine Inventory Updated', 'module' => 'medicine-inventory'];
        case 'certificate':
            return ['category' => 'slips', 'title' => 'Certificate Update', 'module' => 'certificate-generator'];
        case 'reports':
            return ['category' => 'system', 'title' => 'Scheduled Report Update', 'module' => 'reports'];
        case 'staff':
            return ['category' => 'system', 'title' => 'Staff Management Updated', 'module' => 'settings'];
        case 'security':
            return ['category' => 'system', 'title' => 'Security Update', 'module' => 'settings'];
        case 'system':
            return ['category' => 'system', 'title' => 'System Update', 'module' => 'settings'];
        default:
            return ['category' => 'system', 'title' => 'System Activity Update', 'module' => 'settings'];
    }
}

function fetchAll(string $sql, array $params = []): array
{
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    return $stmt->fetchAll();
}

function fetchOne(string $sql, array $params = []): ?array
{
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    $row = $stmt->fetch();
    return $row ?: null;
}

function scalar(string $sql, array $params = [])
{
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    return $stmt->fetchColumn();
}

function execute(string $sql, array $params = []): void
{
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
}
