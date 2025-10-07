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
    case 'events':
        getEvents();
        break;
    case 'save_event':
        saveEvent();
        break;
    case 'delete_event':
        deleteEvent();
        break;
    case 'get_event':
        getEvent();
        break;
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
        break;
}

function getEvents() {
    global $conn;
    
    $result = $conn->query("SELECT * FROM events ORDER BY event_date DESC, event_time DESC");
    
    $events = [];
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $events[] = $row;
        }
    }
    
    echo json_encode(['success' => true, 'data' => $events]);
}

function saveEvent() {
    global $conn;
    
    $eventId = (int)($_POST['event_id'] ?? 0);
    $title = $_POST['title'] ?? '';
    $description = $_POST['description'] ?? '';
    $eventDate = $_POST['event_date'] ?? '';
    $eventTime = $_POST['event_time'] ?? '';
    $location = $_POST['location'] ?? '';
    $eventType = $_POST['event_type'] ?? '';
    $status = $_POST['status'] ?? 'Scheduled';
    $participantsCount = (int)($_POST['participants_count'] ?? 0);
    $resourcesRequired = $_POST['resources_required'] ?? '';
    $securityNotes = $_POST['security_notes'] ?? '';
    // Fix: Get staff_id for created_by
    $createdBy = $_POST['created_by'] ?? null;
    if (!$createdBy) {
        // Try to get staff_id from session username
        $username = $_SESSION['username'] ?? null;
        if ($username) {
            $staffRes = $conn->query("SELECT staff_id FROM staff WHERE email = '" . $conn->real_escape_string($username) . "' OR badge_number = '" . $conn->real_escape_string($username) . "' LIMIT 1");
            if ($staffRes && $staffRes->num_rows > 0) {
                $staffRow = $staffRes->fetch_assoc();
                $createdBy = $staffRow['staff_id'];
            } else {
                $createdBy = null;
            }
        }
    }
    
    try {
        if ($eventId > 0) {
            // Update existing event
            $query = "UPDATE events SET 
                title = ?, description = ?, event_date = ?, event_time = ?, 
                location = ?, event_type = ?, status = ?, participants_count = ?, 
                resources_required = ?, security_notes = ?, created_by = ?
                WHERE event_id = ?";
            $stmt = $conn->prepare($query);
            $stmt->bind_param('sssssssissii', 
                $title, $description, $eventDate, $eventTime, 
                $location, $eventType, $status, $participantsCount, 
                $resourcesRequired, $securityNotes, $createdBy, $eventId
            );
        } else {
            // Insert new event
            $query = "INSERT INTO events (
                title, description, event_date, event_time, 
                location, event_type, status, participants_count, 
                resources_required, security_notes, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
            $stmt = $conn->prepare($query);
            $stmt->bind_param('sssssssissi', 
                $title, $description, $eventDate, $eventTime, 
                $location, $eventType, $status, $participantsCount, 
                $resourcesRequired, $securityNotes, $createdBy
            );
        }
        
        if ($stmt->execute()) {
            $message = $eventId > 0 ? 'Event updated successfully' : 'Event added successfully';
            echo json_encode(['success' => true, 'message' => $message]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error saving event: ' . $stmt->error]);
        }
        
        $stmt->close();
        
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
}

function deleteEvent() {
    global $conn;
    
    $eventId = (int)($_POST['event_id'] ?? 0);
    
    if ($eventId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid event ID']);
        return;
    }
    
    $query = "DELETE FROM events WHERE event_id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param('i', $eventId);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Event deleted successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error deleting event']);
    }
    
    $stmt->close();
}

function getEvent() {
    global $conn;
    
    $eventId = (int)($_GET['event_id'] ?? 0);
    
    if ($eventId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid event ID']);
        return;
    }
    
    $query = "SELECT * FROM events WHERE event_id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param('i', $eventId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($row = $result->fetch_assoc()) {
        echo json_encode(['success' => true, 'data' => $row]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Event not found']);
    }
    
    $stmt->close();
}
?>


