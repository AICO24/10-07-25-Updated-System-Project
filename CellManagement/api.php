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
    case 'cells':
        getCells();
        break;
    case 'save_cell':
        saveCell();
        break;
    case 'delete_cell':
        deleteCell();
        break;
    case 'get_cell':
        getCell();
        break;
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
        break;
}

function getCells() {
    global $conn;
    
    $result = $conn->query("SELECT 
        c.cell_id,
        c.cell_number,
        c.cell_type,
        c.capacity,
        c.current_occupancy,
        c.gender,
        c.status,
        c.cell_condition,
        COUNT(i.inmate_id) as actual_occupancy
        FROM cells c
        LEFT JOIN inmates i ON c.cell_id = i.cell_id AND i.status = 'Active'
        GROUP BY c.cell_id
        ORDER BY c.cell_number");
    
    $cells = [];
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $cells[] = $row;
        }
    }
    
    echo json_encode(['success' => true, 'data' => $cells]);
}

function saveCell() {
    global $conn;
    
    $cellId = (int)($_POST['cell_id'] ?? 0);
    $cellNumber = $_POST['cell_number'] ?? '';
    $cellType = $_POST['cell_type'] ?? '';
    $capacity = (int)($_POST['capacity'] ?? 0);
    $gender = $_POST['gender'] ?? '';
    $status = $_POST['status'] ?? 'Available';
    $cellCondition = $_POST['cell_condition'] ?? 'Good';
    
    try {
        if ($cellId > 0) {
            // Update existing cell
            $query = "UPDATE cells SET 
                cell_number = ?, cell_type = ?, capacity = ?, 
                gender = ?, status = ?, cell_condition = ?
                WHERE cell_id = ?";
            
            $stmt = $conn->prepare($query);
            $stmt->bind_param('ssisssi', 
                $cellNumber, $cellType, $capacity, 
                $gender, $status, $cellCondition, $cellId
            );
        } else {
            // Insert new cell
            $query = "INSERT INTO cells (
                cell_number, cell_type, capacity, 
                gender, status, cell_condition
            ) VALUES (?, ?, ?, ?, ?, ?)";
            
            $stmt = $conn->prepare($query);
            $stmt->bind_param('ssisss', 
                $cellNumber, $cellType, $capacity, 
                $gender, $status, $cellCondition
            );
        }
        
        if ($stmt->execute()) {
            $message = $cellId > 0 ? 'Cell updated successfully' : 'Cell added successfully';
            echo json_encode(['success' => true, 'message' => $message]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error saving cell: ' . $stmt->error]);
        }
        
        $stmt->close();
        
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
}

function deleteCell() {
    global $conn;
    
    $cellId = (int)($_POST['cell_id'] ?? 0);
    
    if ($cellId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid cell ID']);
        return;
    }
    
    // Check if cell has inmates
    $checkQuery = "SELECT COUNT(*) as count FROM inmates WHERE cell_id = ? AND status = 'Active'";
    $checkStmt = $conn->prepare($checkQuery);
    $checkStmt->bind_param('i', $cellId);
    $checkStmt->execute();
    $result = $checkStmt->get_result();
    $count = $result->fetch_assoc()['count'];
    $checkStmt->close();
    
    if ($count > 0) {
        echo json_encode(['success' => false, 'message' => 'Cannot delete cell with active inmates']);
        return;
    }
    
    $query = "DELETE FROM cells WHERE cell_id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param('i', $cellId);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Cell deleted successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error deleting cell']);
    }
    
    $stmt->close();
}

function getCell() {
    global $conn;
    
    $cellId = (int)($_GET['cell_id'] ?? 0);
    
    if ($cellId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid cell ID']);
        return;
    }
    
    $query = "SELECT * FROM cells WHERE cell_id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param('i', $cellId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($row = $result->fetch_assoc()) {
        echo json_encode(['success' => true, 'data' => $row]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Cell not found']);
    }
    
    $stmt->close();
}
?>


