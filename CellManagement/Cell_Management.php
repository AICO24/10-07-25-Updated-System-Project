<?php
session_start();
if (!isset($_SESSION['username'])) {
    http_response_code(403);
    exit('Forbidden');
}
require_once __DIR__ . '/../Includes/db.php';

// Get cells data
$cells = [];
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
if ($result) {
    while ($row = $result->fetch_assoc()) {
        $cells[] = $row;
    }
}
?>

<link rel="stylesheet" href="../Assets/css/Cell_Management.css">

<div class="container">
    <div class="title">
        <h1><i class="fa-solid fa-building"></i> Cell Management</h1>
        <button id="add-cell-btn" class="btn-primary">
            <i class="fa-solid fa-plus"></i> Add Cell
        </button>
    </div>
    
    <div class="table-container">
        <div class="table-header">
            <input type="text" id="search-input" placeholder="Search cells...">
            <div class="filter-buttons">
                <select id="cell-type-filter">
                    <option value="">All Types</option>
                    <option value="Normal">Normal</option>
                    <option value="Temporary">Temporary</option>
                    <option value="Special">Special</option>
                </select>
                <select id="status-filter">
                    <option value="">All Status</option>
                    <option value="Available">Available</option>
                    <option value="Full">Full</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Out of Service">Out of Service</option>
                </select>
            </div>
        </div>

        <div class="table-content">
            <table>
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Cell Number</th>
                        <th>Type</th>
                        <th>Capacity</th>
                        <th>Occupancy</th>
                        <th>Gender</th>
                        <th>Status</th>
                        <th>Condition</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="cellsTableBody">
                    <?php foreach ($cells as $index => $cell): ?>
                    <tr>
                        <td><?php echo $index + 1; ?></td>
                        <td><?php echo htmlspecialchars($cell['cell_number']); ?></td>
                        <td><?php echo htmlspecialchars($cell['cell_type']); ?></td>
                        <td><?php echo $cell['capacity']; ?></td>
                        <td>
                            <span class="occupancy <?php echo $cell['actual_occupancy'] >= $cell['capacity'] ? 'full' : 'available'; ?>">
                                <?php echo $cell['actual_occupancy']; ?>/<?php echo $cell['capacity']; ?>
                            </span>
                        </td>
                        <td><?php echo htmlspecialchars($cell['gender']); ?></td>
                        <td><span class="status <?php echo strtolower(str_replace(' ', '-', $cell['status'])); ?>"><?php echo $cell['status']; ?></span></td>
                        <td><?php echo htmlspecialchars($cell['cell_condition']); ?></td>
                        <td>
                            <button class="view-cell-btn" data-id="<?php echo $cell['cell_id']; ?>">View</button>
                            <button class="edit-cell-btn" data-id="<?php echo $cell['cell_id']; ?>">Edit</button>
                            <button class="assign-inmate-btn" data-id="<?php echo $cell['cell_id']; ?>">Assign</button>
                        </td>
                    </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    </div>
</div>

<!-- Cell Modal -->
<div id="cell-modal" class="modal">
    <div class="modal-content">
        <span class="close-btn">&times;</span>
        <h2 id="modal-title">Add New Cell</h2>
        <form id="cell-form">
            <input type="hidden" id="cell-id">
            
            <label for="cell-number">Cell Number:</label>
            <input type="text" id="cell-number" required>
            
            <label for="cell-type">Cell Type:</label>
            <select id="cell-type" required>
                <option value="">Select Type...</option>
                <option value="Normal">Normal</option>
                <option value="Temporary">Temporary</option>
                <option value="Special">Special</option>
            </select>
            
            <label for="capacity">Capacity:</label>
            <input type="number" id="capacity" min="1" max="20" required>
            
            <label for="gender">Gender:</label>
            <select id="gender" required>
                <option value="">Select Gender...</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Mixed">Mixed</option>
            </select>
            
            <label for="status">Status:</label>
            <select id="status" required>
                <option value="Available">Available</option>
                <option value="Full">Full</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Out of Service">Out of Service</option>
            </select>
            
            <label for="cell-condition">Condition:</label>
            <select id="cell-condition" required>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
                <option value="Poor">Poor</option>
                <option value="Under Repair">Under Repair</option>
            </select>
            
            <button type="submit" id="save-cell-btn">Save Cell</button>
        </form>
    </div>
</div>

<script src="../Assets/js/CellManagement.js"></script>