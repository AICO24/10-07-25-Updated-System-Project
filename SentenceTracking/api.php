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
    case 'sentences':
        getSentences();
        break;
    case 'save_sentence':
        saveSentence();
        break;
    case 'delete_sentence':
        deleteSentence();
        break;
    case 'get_sentence':
        getSentence();
        break;
    case 'available_inmates':
        getAvailableInmates();
        break;
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
        break;
}

function getSentences() {
    global $conn;
    
    $result = $conn->query("SELECT 
        s.sentence_id,
        s.inmate_id,
        i.first_name,
        i.last_name,
        s.date_arrested,
        s.date_convicted,
        s.sentence_length_years,
        s.credits_months,
        s.expected_release_date,
        s.status
        FROM sentences s
        JOIN inmates i ON s.inmate_id = i.inmate_id
        ORDER BY s.sentence_id DESC");
    
    $sentences = [];
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $sentences[] = $row;
        }
    }
    
    echo json_encode(['success' => true, 'data' => $sentences]);
}

function saveSentence() {
    global $conn;
    
    $sentenceId = (int)($_POST['sentence_id'] ?? 0);
    $inmateId = (int)($_POST['inmate_id'] ?? 0);
    $inmateName = $_POST['inmate_name'] ?? '';
    $dateArrested = $_POST['date_arrested'] ?? '';
    $dateConvicted = $_POST['date_convicted'] ?? '';
    $sentenceLength = (float)($_POST['sentence_length'] ?? 0);
    $credits = (int)($_POST['credits'] ?? 0);
    $status = $_POST['status'] ?? 'Active';
    
    // Validate inmate_id exists
    if ($inmateId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Please select a valid inmate']);
        return;
    }
    
    // Check if inmate exists
    $checkInmate = $conn->prepare("SELECT inmate_id, first_name, last_name FROM inmates WHERE inmate_id = ?");
    $checkInmate->bind_param('i', $inmateId);
    $checkInmate->execute();
    $inmateResult = $checkInmate->get_result();
    
    if ($inmateResult->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Selected inmate does not exist. Please select a valid inmate from the list.']);
        return;
    }
    
    $inmateData = $inmateResult->fetch_assoc();
    $checkInmate->close();
    
    // Calculate expected release date
    $expectedRelease = '';
    if ($dateConvicted && $sentenceLength > 0) {
        $convictedDate = new DateTime($dateConvicted);
        $convictedDate->add(new DateInterval('P' . ($sentenceLength * 12 - $credits) . 'M'));
        $expectedRelease = $convictedDate->format('Y-m-d');
    }
    
    try {
        if ($sentenceId > 0) {
            // Update existing sentence
            $query = "UPDATE sentences SET 
                inmate_id = ?, date_arrested = ?, date_convicted = ?, 
                sentence_length_years = ?, credits_months = ?, 
                expected_release_date = ?, status = ?
                WHERE sentence_id = ?";
            
            $stmt = $conn->prepare($query);
            $stmt->bind_param('issdidsi', 
                $inmateId, $dateArrested, $dateConvicted, 
                $sentenceLength, $credits, $expectedRelease, $status, $sentenceId
            );
        } else {
            // Insert new sentence
            $query = "INSERT INTO sentences (
                inmate_id, date_arrested, date_convicted, 
                sentence_length_years, credits_months, 
                expected_release_date, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?)";
            
            $stmt = $conn->prepare($query);
            $stmt->bind_param('issdids', 
                $inmateId, $dateArrested, $dateConvicted, 
                $sentenceLength, $credits, $expectedRelease, $status
            );
        }
        
        if ($stmt->execute()) {
            $message = $sentenceId > 0 ? 'Sentence updated successfully' : 'Sentence added successfully';
            echo json_encode(['success' => true, 'message' => $message]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error saving sentence: ' . $stmt->error]);
        }
        
        $stmt->close();
        
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
}

function deleteSentence() {
    global $conn;
    
    $sentenceId = (int)($_POST['sentence_id'] ?? 0);
    
    if ($sentenceId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid sentence ID']);
        return;
    }
    
    $query = "DELETE FROM sentences WHERE sentence_id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param('i', $sentenceId);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Sentence deleted successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error deleting sentence']);
    }
    
    $stmt->close();
}

function getSentence() {
    global $conn;
    
    $sentenceId = (int)($_GET['sentence_id'] ?? 0);
    
    if ($sentenceId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid sentence ID']);
        return;
    }
    
    $query = "SELECT 
        s.sentence_id,
        s.inmate_id,
        i.first_name,
        i.last_name,
        s.date_arrested,
        s.date_convicted,
        s.sentence_length_years,
        s.credits_months,
        s.expected_release_date,
        s.status
        FROM sentences s
        JOIN inmates i ON s.inmate_id = i.inmate_id
        WHERE s.sentence_id = ?";
    
    $stmt = $conn->prepare($query);
    $stmt->bind_param('i', $sentenceId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($row = $result->fetch_assoc()) {
        echo json_encode(['success' => true, 'data' => $row]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Sentence not found']);
    }
    
    $stmt->close();
}

function getAvailableInmates() {
    global $conn;
    
    $result = $conn->query("SELECT 
        inmate_id, 
        first_name, 
        last_name, 
        middle_name,
        CONCAT(last_name, ', ', first_name, IF(middle_name IS NOT NULL, CONCAT(' ', middle_name), '')) as full_name,
        status
        FROM inmates 
        WHERE status IN ('Active', 'Awaiting Trial', 'Sentenced')
        ORDER BY last_name, first_name");
    
    $inmates = [];
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $inmates[] = $row;
        }
    }
    
    echo json_encode(['success' => true, 'data' => $inmates]);
}
?>


