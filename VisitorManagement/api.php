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
    case 'visitors':
        getVisitors();
        break;
    case 'save_visitor':
        saveVisitor();
        break;
    case 'delete_visitor':
        deleteVisitor();
        break;
    case 'get_visitor':
        getVisitor();
        break;
    case 'checkin_visitor':
        checkinVisitor();
        break;
    case 'checkout_visitor':
        checkoutVisitor();
        break;
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
        break;
}

function getVisitors() {
    global $conn;
    
    $result = $conn->query("SELECT * FROM visitors ORDER BY created_at DESC");
    
    $visitors = [];
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $visitors[] = $row;
        }
    }
    
    echo json_encode(['success' => true, 'data' => $visitors]);
}

function saveVisitor() {
    global $conn;
    
    $visitorId = (int)($_POST['visitor_id'] ?? 0);
    $firstName = $_POST['first_name'] ?? '';
    $lastName = $_POST['last_name'] ?? '';
    $contactNumber = $_POST['contact_number'] ?? '';
    $company = $_POST['company'] ?? '';
    $purpose = $_POST['purpose'] ?? '';
    $personToVisit = $_POST['person_to_visit'] ?? '';
    $status = $_POST['status'] ?? 'scheduled';
    
    try {
        if ($visitorId > 0) {
            // Update existing visitor
            $query = "UPDATE visitors SET 
                first_name = ?, last_name = ?, contact_number = ?, 
                company = ?, purpose = ?, person_to_visit = ?, status = ?
                WHERE visitor_id = ?";
            
            $stmt = $conn->prepare($query);
            $stmt->bind_param('sssssssi', 
                $firstName, $lastName, $contactNumber, 
                $company, $purpose, $personToVisit, $status, $visitorId
            );
        } else {
            // Insert new visitor
            $query = "INSERT INTO visitors (
                first_name, last_name, contact_number, 
                company, purpose, person_to_visit, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?)";
            
            $stmt = $conn->prepare($query);
            $stmt->bind_param('sssssss', 
                $firstName, $lastName, $contactNumber, 
                $company, $purpose, $personToVisit, $status
            );
        }
        
        if ($stmt->execute()) {
            $message = $visitorId > 0 ? 'Visitor updated successfully' : 'Visitor added successfully';
            echo json_encode(['success' => true, 'message' => $message]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error saving visitor: ' . $stmt->error]);
        }
        
        $stmt->close();
        
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
}

function deleteVisitor() {
    global $conn;
    
    $visitorId = (int)($_POST['visitor_id'] ?? 0);
    
    if ($visitorId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid visitor ID']);
        return;
    }
    
    $query = "DELETE FROM visitors WHERE visitor_id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param('i', $visitorId);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Visitor deleted successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error deleting visitor']);
    }
    
    $stmt->close();
}

function getVisitor() {
    global $conn;
    
    $visitorId = (int)($_GET['visitor_id'] ?? 0);
    
    if ($visitorId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid visitor ID']);
        return;
    }
    
    $query = "SELECT * FROM visitors WHERE visitor_id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param('i', $visitorId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($row = $result->fetch_assoc()) {
        echo json_encode(['success' => true, 'data' => $row]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Visitor not found']);
    }
    
    $stmt->close();
}

function checkinVisitor() {
    global $conn;
    
    $visitorId = (int)($_POST['visitor_id'] ?? 0);
    
    if ($visitorId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid visitor ID']);
        return;
    }
    
    // Get next queue number
    $queueQuery = "SELECT COALESCE(MAX(queue_number), 0) + 1 as next_queue FROM visitors WHERE DATE(check_in_time) = CURDATE()";
    $queueResult = $conn->query($queueQuery);
    $nextQueue = $queueResult->fetch_assoc()['next_queue'];
    
    $query = "UPDATE visitors SET 
        status = 'inside', 
        check_in_time = NOW(), 
        queue_number = ?
        WHERE visitor_id = ?";
    
    $stmt = $conn->prepare($query);
    $stmt->bind_param('ii', $nextQueue, $visitorId);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Visitor checked in successfully', 'queue_number' => $nextQueue]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error checking in visitor']);
    }
    
    $stmt->close();
}

function checkoutVisitor() {
    global $conn;
    
    $visitorId = (int)($_POST['visitor_id'] ?? 0);
    
    if ($visitorId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid visitor ID']);
        return;
    }
    
    $query = "UPDATE visitors SET 
        status = 'out', 
        check_out_time = NOW()
        WHERE visitor_id = ?";
    
    $stmt = $conn->prepare($query);
    $stmt->bind_param('i', $visitorId);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Visitor checked out successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error checking out visitor']);
    }
    
    $stmt->close();
}
?>


