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
    case 'staff':
        getStaff();
        break;
    case 'save_staff':
        saveStaff();
        break;
    case 'delete_staff':
        deleteStaff();
        break;
    case 'get_staff':
        getStaff();
        break;
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
        break;
}

function getStaff() {
    global $conn;
    
    $result = $conn->query("SELECT * FROM staff ORDER BY last_name, first_name");
    
    $staff = [];
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $staff[] = $row;
        }
    }
    
    echo json_encode(['success' => true, 'data' => $staff]);
}

function saveStaff() {
    global $conn;
    
    $staffId = (int)($_POST['staff_id'] ?? 0);
    $firstName = $_POST['first_name'] ?? '';
    $lastName = $_POST['last_name'] ?? '';
    $position = $_POST['position'] ?? '';
    $department = $_POST['department'] ?? '';
    $badgeNumber = $_POST['badge_number'] ?? '';
    $email = $_POST['email'] ?? '';
    $phone = $_POST['phone'] ?? '';
    $hireDate = $_POST['hire_date'] ?? '';
    $status = $_POST['status'] ?? 'Active';
    
    try {
        if ($staffId > 0) {
            // Update existing staff
            $query = "UPDATE staff SET 
                first_name = ?, last_name = ?, position = ?, department = ?, 
                badge_number = ?, email = ?, phone = ?, hire_date = ?, status = ?
                WHERE staff_id = ?";
            
            $stmt = $conn->prepare($query);
            $stmt->bind_param('sssssssssi', 
                $firstName, $lastName, $position, $department, 
                $badgeNumber, $email, $phone, $hireDate, $status, $staffId
            );
        } else {
            // Insert new staff
            $query = "INSERT INTO staff (
                first_name, last_name, position, department, 
                badge_number, email, phone, hire_date, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
            
            $stmt = $conn->prepare($query);
            $stmt->bind_param('sssssssss', 
                $firstName, $lastName, $position, $department, 
                $badgeNumber, $email, $phone, $hireDate, $status
            );
        }
        
        if ($stmt->execute()) {
            $message = $staffId > 0 ? 'Staff updated successfully' : 'Staff added successfully';
            echo json_encode(['success' => true, 'message' => $message]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error saving staff: ' . $stmt->error]);
        }
        
        $stmt->close();
        
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
}

function deleteStaff() {
    global $conn;
    
    $staffId = (int)($_POST['staff_id'] ?? 0);
    
    if ($staffId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid staff ID']);
        return;
    }
    
    // Check if staff has associated records
    $checkQuery = "SELECT COUNT(*) as count FROM bookings WHERE arresting_officer_id = ?";
    $checkStmt = $conn->prepare($checkQuery);
    $checkStmt->bind_param('i', $staffId);
    $checkStmt->execute();
    $result = $checkStmt->get_result();
    $count = $result->fetch_assoc()['count'];
    $checkStmt->close();
    
    if ($count > 0) {
        echo json_encode(['success' => false, 'message' => 'Cannot delete staff with associated records']);
        return;
    }
    
    $query = "DELETE FROM staff WHERE staff_id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param('i', $staffId);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Staff deleted successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error deleting staff']);
    }
    
    $stmt->close();
}

function getStaff() {
    global $conn;
    
    $staffId = (int)($_GET['staff_id'] ?? 0);
    
    if ($staffId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid staff ID']);
        return;
    }
    
    $query = "SELECT * FROM staff WHERE staff_id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param('i', $staffId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($row = $result->fetch_assoc()) {
        echo json_encode(['success' => true, 'data' => $row]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Staff not found']);
    }
    
    $stmt->close();
}
?>
