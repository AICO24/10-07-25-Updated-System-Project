<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit;
}

// Start session and check authentication
session_start();
if (!isset($_SESSION['username'])) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Unauthorized access']);
    exit;
}

require_once __DIR__ . '/../Includes/db.php';

$action = $_GET['action'] ?? $_POST['action'] ?? '';

switch ($action) {
    case 'inmates':
        getInmates();
        break;
    case 'inmate_full':
        getInmateFull();
        break;
    case 'save_inmate':
        saveInmate();
        break;
    case 'archive_inmate':
        archiveInmate();
        break;
    case 'available_cells':
        getAvailableCells();
        break;
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
        break;
}

function getInmates() {
    global $conn;
    
    $page = (int)($_GET['page'] ?? 1);
    $limit = (int)($_GET['limit'] ?? 10);
    $search = $_GET['search'] ?? '';
    $ageFilter = $_GET['age'] ?? '';
    $genderFilter = $_GET['gender'] ?? '';
    
    $offset = ($page - 1) * $limit;
    
    // Build WHERE clause
    $whereConditions = [];
    $params = [];
    $paramTypes = '';
    
    if (!empty($search)) {
        $whereConditions[] = "(i.first_name LIKE ? OR i.last_name LIKE ? OR i.inmate_id LIKE ?)";
        $searchParam = "%$search%";
        $params[] = $searchParam;
        $params[] = $searchParam;
        $params[] = $searchParam;
        $paramTypes .= 'sss';
    }
    
    if (!empty($genderFilter)) {
        $whereConditions[] = "i.gender = ?";
        $params[] = $genderFilter;
        $paramTypes .= 's';
    }
    
    if (!empty($ageFilter)) {
        switch ($ageFilter) {
            case 'under18':
                $whereConditions[] = "i.age < ?";
                $params[] = 18;
                $paramTypes .= 'i';
                break;
            case '18-25':
                $whereConditions[] = "i.age BETWEEN ? AND ?";
                $params[] = 18;
                $params[] = 25;
                $paramTypes .= 'ii';
                break;
            case '26-35':
                $whereConditions[] = "i.age BETWEEN ? AND ?";
                $params[] = 26;
                $params[] = 35;
                $paramTypes .= 'ii';
                break;
            case '36-50':
                $whereConditions[] = "i.age BETWEEN ? AND ?";
                $params[] = 36;
                $params[] = 50;
                $paramTypes .= 'ii';
                break;
            case '50plus':
                $whereConditions[] = "i.age >= ?";
                $params[] = 50;
                $paramTypes .= 'i';
                break;
        }
    }
    
    $whereClause = !empty($whereConditions) ? 'WHERE ' . implode(' AND ', $whereConditions) : '';
    
    // Get total count
    $countQuery = "SELECT COUNT(*) FROM inmates i $whereClause";
    $countStmt = $conn->prepare($countQuery);
    if (!empty($params)) {
        $countStmt->bind_param($paramTypes, ...$params);
    }
    $countStmt->execute();
    $totalRecords = $countStmt->get_result()->fetch_row()[0];
    $totalPages = ceil($totalRecords / $limit);
    
    // Get inmates data
    $query = "SELECT 
        i.inmate_id,
        i.first_name,
        i.last_name,
        i.middle_name,
        i.suffix,
        i.age,
        i.gender,
        i.status,
        i.date_admitted,
        i.expected_release_date,
        i.crime,
        c.cell_number,
        c.cell_type
        FROM inmates i
        LEFT JOIN cells c ON i.cell_id = c.cell_id
        $whereClause
        ORDER BY i.inmate_id DESC
        LIMIT ? OFFSET ?";
    
    $stmt = $conn->prepare($query);
    $params[] = $limit;
    $params[] = $offset;
    $paramTypes .= 'ii';
    
    if (!empty($params)) {
        $stmt->bind_param($paramTypes, ...$params);
    }
    $stmt->execute();
    $result = $stmt->get_result();
    
    $inmates = [];
    while ($row = $result->fetch_assoc()) {
        $inmates[] = $row;
    }
    
    echo json_encode([
        'success' => true,
        'data' => $inmates,
        'total_pages' => $totalPages,
        'current_page' => $page,
        'total_records' => $totalRecords
    ]);
}

function getInmateFull() {
    global $conn;
    
    $inmateId = (int)($_GET['inmate_id'] ?? 0);
    
    if ($inmateId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid inmate ID']);
        return;
    }
    
    // Get inmate basic info
    $query = "SELECT 
        i.*,
        c.cell_number,
        c.cell_type
        FROM inmates i
        LEFT JOIN cells c ON i.cell_id = c.cell_id
        WHERE i.inmate_id = ?";
    
    $stmt = $conn->prepare($query);
    $stmt->bind_param('i', $inmateId);
    $stmt->execute();
    $inmate = $stmt->get_result()->fetch_assoc();
    
    if (!$inmate) {
        echo json_encode(['success' => false, 'message' => 'Inmate not found']);
        return;
    }
    
    // Get medical info
    $medicalQuery = "SELECT medical_id, inmate_id, medical_condition, medications, allergies, notes, created_at, updated_at FROM inmate_medical WHERE inmate_id = ?";
    $medicalStmt = $conn->prepare($medicalQuery);
    $medicalStmt->bind_param('i', $inmateId);
    $medicalStmt->execute();
    $medical = $medicalStmt->get_result()->fetch_assoc();
    
    // Get education info
    $educationQuery = "SELECT * FROM inmate_education WHERE inmate_id = ?";
    $educationStmt = $conn->prepare($educationQuery);
    $educationStmt->bind_param('i', $inmateId);
    $educationStmt->execute();
    $education = $educationStmt->get_result()->fetch_assoc();
    
    // Get family info
    $familyQuery = "SELECT * FROM inmate_family WHERE inmate_id = ?";
    $familyStmt = $conn->prepare($familyQuery);
    $familyStmt->bind_param('i', $inmateId);
    $familyStmt->execute();
    $family = $familyStmt->get_result()->fetch_assoc();
    
    echo json_encode([
        'success' => true,
        'inmate' => $inmate,
        'medical' => $medical ?: [],
        'education' => $education ?: [],
        'family' => $family ?: []
    ]);
}

function saveInmate() {
    global $conn;
    
    $inmateId = (int)($_POST['inmate_id'] ?? 0);
    $isUpdate = $inmateId > 0;
    
    // Prepare data
    $firstName = $_POST['first_name'] ?? '';
    $lastName = $_POST['last_name'] ?? '';
    $middleName = $_POST['middle_name'] ?? '';
    $suffix = $_POST['suffix'] ?? '';
    $dateOfBirth = $_POST['dob'] ?? '';
    $age = (int)($_POST['age'] ?? 0);
    $gender = $_POST['gender'] ?? '';
    $status = $_POST['status'] ?? 'Active';
    $dateAdmitted = $_POST['admitted'] ?? '';
    $expectedRelease = $_POST['release'] ?? '';
    $cellId = (int)($_POST['cell_number'] ?? 0);
    $crime = $_POST['charge'] ?? '';
    $height = (float)($_POST['height'] ?? 0);
    $weight = (float)($_POST['weight'] ?? 0);
    $eyeColor = $_POST['eye_color'] ?? '';
    $hairColor = $_POST['hair_color'] ?? '';
    $bloodType = $_POST['blood_type'] ?? '';
    
    // Medical data
    $medicalCondition = $_POST['medical_condition'] ?? '';
    $medications = $_POST['medications'] ?? '';
    $allergies = $_POST['allergies'] ?? '';
    $medicalNotes = $_POST['medical_notes'] ?? '';
    
    // Education data
    $educationLevel = $_POST['education_level'] ?? '';
    $schoolName = $_POST['school_name'] ?? '';
    $degree = $_POST['degree'] ?? '';
    $honors = $_POST['honors'] ?? '';
    $startYear = (int)($_POST['start_year'] ?? 0);
    $endYear = (int)($_POST['end_year'] ?? 0);
    $educationNotes = $_POST['education_notes'] ?? '';
    
    // Family data
    $familyName = $_POST['family_name'] ?? '';
    $relation = $_POST['relation'] ?? '';
    $contactInfo = $_POST['contact_info'] ?? '';
    $familyNotes = $_POST['family_notes'] ?? '';
    
    $conn->begin_transaction();
    
    try {
        if ($isUpdate) {
            // Update inmate
            $query = "UPDATE inmates SET 
                first_name = ?, last_name = ?, middle_name = ?, suffix = ?,
                date_of_birth = ?, age = ?, gender = ?, status = ?,
                date_admitted = ?, expected_release_date = ?, cell_id = ?,
                crime = ?, height = ?, weight = ?, eye_color = ?, 
                hair_color = ?, blood_type = ?
                WHERE inmate_id = ?";
            
            $stmt = $conn->prepare($query);
            $stmt->bind_param('sssssisssissssssi', 
                $firstName, $lastName, $middleName, $suffix,
                $dateOfBirth, $age, $gender, $status,
                $dateAdmitted, $expectedRelease, $cellId,
                $crime, $height, $weight, $eyeColor,
                $hairColor, $bloodType, $inmateId
            );
            $stmt->execute();
        } else {
            // Insert new inmate
            $query = "INSERT INTO inmates (
                first_name, last_name, middle_name, suffix,
                date_of_birth, age, gender, status,
                date_admitted, expected_release_date, cell_id,
                crime, height, weight, eye_color, 
                hair_color, blood_type
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
            
            $stmt = $conn->prepare($query);
            $stmt->bind_param('sssssisssissssss', 
                $firstName, $lastName, $middleName, $suffix,
                $dateOfBirth, $age, $gender, $status,
                $dateAdmitted, $expectedRelease, $cellId,
                $crime, $height, $weight, $eyeColor,
                $hairColor, $bloodType
            );
            $stmt->execute();
            $inmateId = $conn->insert_id;
        }
        
        // Handle medical information
        if ($isUpdate) {
            $medicalQuery = "UPDATE inmate_medical SET 
                medical_condition = ?, medications = ?, allergies = ?, notes = ?
                WHERE inmate_id = ?";
            $medicalStmt = $conn->prepare($medicalQuery);
            $medicalStmt->bind_param('ssssi', $medicalCondition, $medications, $allergies, $medicalNotes, $inmateId);
            $medicalStmt->execute();
            
            if ($medicalStmt->affected_rows === 0) {
                // Insert if no existing record
                $medicalInsertQuery = "INSERT INTO inmate_medical (inmate_id, medical_condition, medications, allergies, notes) VALUES (?, ?, ?, ?, ?)";
                $medicalInsertStmt = $conn->prepare($medicalInsertQuery);
                $medicalInsertStmt->bind_param('issss', $inmateId, $medicalCondition, $medications, $allergies, $medicalNotes);
                $medicalInsertStmt->execute();
            }
        } else {
            $medicalQuery = "INSERT INTO inmate_medical (inmate_id, medical_condition, medications, allergies, notes) VALUES (?, ?, ?, ?, ?)";
            $medicalStmt = $conn->prepare($medicalQuery);
            $medicalStmt->bind_param('issss', $inmateId, $medicalCondition, $medications, $allergies, $medicalNotes);
            $medicalStmt->execute();
        }
        
        // Handle education information
        if ($isUpdate) {
            $educationQuery = "UPDATE inmate_education SET 
                level = ?, school_name = ?, degree = ?, honors = ?, 
                start_year = ?, end_year = ?, notes = ?
                WHERE inmate_id = ?";
            $educationStmt = $conn->prepare($educationQuery);
            $educationStmt->bind_param('ssssiisi', $educationLevel, $schoolName, $degree, $honors, $startYear, $endYear, $educationNotes, $inmateId);
            $educationStmt->execute();
            
            if ($educationStmt->affected_rows === 0) {
                $educationInsertQuery = "INSERT INTO inmate_education (inmate_id, level, school_name, degree, honors, start_year, end_year, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
                $educationInsertStmt = $conn->prepare($educationInsertQuery);
                $educationInsertStmt->bind_param('issssiis', $inmateId, $educationLevel, $schoolName, $degree, $honors, $startYear, $endYear, $educationNotes);
                $educationInsertStmt->execute();
            }
        } else {
            $educationQuery = "INSERT INTO inmate_education (inmate_id, level, school_name, degree, honors, start_year, end_year, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
            $educationStmt = $conn->prepare($educationQuery);
            $educationStmt->bind_param('issssiis', $inmateId, $educationLevel, $schoolName, $degree, $honors, $startYear, $endYear, $educationNotes);
            $educationStmt->execute();
        }
        
        // Handle family information
        if ($isUpdate) {
            $familyQuery = "UPDATE inmate_family SET 
                full_name = ?, relation = ?, contact_info = ?, notes = ?
                WHERE inmate_id = ?";
            $familyStmt = $conn->prepare($familyQuery);
            $familyStmt->bind_param('ssssi', $familyName, $relation, $contactInfo, $familyNotes, $inmateId);
            $familyStmt->execute();
            
            if ($familyStmt->affected_rows === 0) {
                $familyInsertQuery = "INSERT INTO inmate_family (inmate_id, full_name, relation, contact_info, notes) VALUES (?, ?, ?, ?, ?)";
                $familyInsertStmt = $conn->prepare($familyInsertQuery);
                $familyInsertStmt->bind_param('issss', $inmateId, $familyName, $relation, $contactInfo, $familyNotes);
                $familyInsertStmt->execute();
            }
        } else {
            $familyQuery = "INSERT INTO inmate_family (inmate_id, full_name, relation, contact_info, notes) VALUES (?, ?, ?, ?, ?)";
            $familyStmt = $conn->prepare($familyQuery);
            $familyStmt->bind_param('issss', $inmateId, $familyName, $relation, $contactInfo, $familyNotes);
            $familyStmt->execute();
        }
        
        // Handle profile picture upload
        if (isset($_FILES['profile_picture']) && $_FILES['profile_picture']['error'] === UPLOAD_ERR_OK) {
            $uploadDir = '../Assets/images/mugshots/';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0777, true);
            }
            
            $fileExtension = pathinfo($_FILES['profile_picture']['name'], PATHINFO_EXTENSION);
            $fileName = 'inmate_' . $inmateId . '_' . time() . '.' . $fileExtension;
            $filePath = $uploadDir . $fileName;
            
            if (move_uploaded_file($_FILES['profile_picture']['tmp_name'], $filePath)) {
                $updatePictureQuery = "UPDATE inmates SET profile_picture_path = ? WHERE inmate_id = ?";
                $pictureStmt = $conn->prepare($updatePictureQuery);
                $relativePath = 'Assets/images/mugshots/' . $fileName;
                $pictureStmt->bind_param('si', $relativePath, $inmateId);
                $pictureStmt->execute();
            }
        }
        
        // Handle clear profile picture
        if (isset($_POST['clear_profile']) && $_POST['clear_profile'] === 'true') {
            $clearPictureQuery = "UPDATE inmates SET profile_picture_path = NULL WHERE inmate_id = ?";
            $clearStmt = $conn->prepare($clearPictureQuery);
            $clearStmt->bind_param('i', $inmateId);
            $clearStmt->execute();
        }
        
        $conn->commit();
        
        $message = $isUpdate ? 'Inmate updated successfully' : 'Inmate added successfully';
        echo json_encode(['success' => true, 'message' => $message, 'inmate_id' => $inmateId]);
        
    } catch (Exception $e) {
        $conn->rollback();
        echo json_encode(['success' => false, 'message' => 'Error saving inmate: ' . $e->getMessage()]);
    }
}

function archiveInmate() {
    global $conn;
    
    $inmateId = (int)($_POST['inmate_id'] ?? 0);
    
    if ($inmateId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid inmate ID']);
        return;
    }
    
    $query = "UPDATE inmates SET status = 'Archived' WHERE inmate_id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param('i', $inmateId);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Inmate archived successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error archiving inmate']);
    }
}

function getAvailableCells() {
    global $conn;
    
    $cellType = $_GET['cell_type'] ?? '';
    $gender = $_GET['gender'] ?? '';
    
    $whereConditions = ["status = 'Available'"];
    $params = [];
    $paramTypes = '';
    
    if (!empty($cellType)) {
        $whereConditions[] = "cell_type = ?";
        $params[] = $cellType;
        $paramTypes .= 's';
    }
    
    if (!empty($gender)) {
        $whereConditions[] = "gender = ?";
        $params[] = $gender;
        $paramTypes .= 's';
    }
    
    $whereClause = 'WHERE ' . implode(' AND ', $whereConditions);
    
    $query = "SELECT cell_id, cell_number, capacity, current_occupancy 
              FROM cells 
              $whereClause 
              ORDER BY cell_number";
    
    $stmt = $conn->prepare($query);
    if (!empty($params)) {
        $stmt->bind_param($paramTypes, ...$params);
    }
    $stmt->execute();
    $result = $stmt->get_result();
    
    $cells = [];
    while ($row = $result->fetch_assoc()) {
        $cells[] = $row;
    }
    
    echo json_encode(['success' => true, 'data' => $cells]);
}
?>
