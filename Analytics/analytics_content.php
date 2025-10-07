<?php
session_start();
if (!isset($_SESSION['username'])) {
    http_response_code(403);
    exit('Forbidden');
}
require_once __DIR__ . '/../includes/db.php';

// Get analytics data
$stats = [];

// Total counts
$result = $conn->query("SELECT COUNT(*) as total FROM inmates WHERE status != 'Archived'");
$stats['total_inmates'] = $result->fetch_assoc()['total'];

$result = $conn->query("SELECT COUNT(*) as total FROM staff WHERE status = 'Active'");
$stats['total_staff'] = $result->fetch_assoc()['total'];

$result = $conn->query("SELECT COUNT(*) as total FROM visitors WHERE DATE(check_in_time) = CURDATE()");
$stats['todays_visitors'] = $result->fetch_assoc()['total'];

$result = $conn->query("SELECT COUNT(*) as total FROM events WHERE event_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)");
$stats['upcoming_events'] = $result->fetch_assoc()['total'];

$result = $conn->query("SELECT COUNT(*) as total FROM cells");
$stats['total_cells'] = $result->fetch_assoc()['total'];

$result = $conn->query("SELECT COUNT(*) as total FROM bookings WHERE DATE(booked_at) = CURDATE()");
$stats['todays_bookings'] = $result->fetch_assoc()['total'];

// Occupancy rate
$result = $conn->query("SELECT 
    (SELECT SUM(current_occupancy) FROM cells) as occupied,
    (SELECT SUM(capacity) FROM cells) as total_capacity");
$occupancy = $result->fetch_assoc();
$stats['occupancy_rate'] = $occupancy['total_capacity'] > 0 ? 
    round(($occupancy['occupied'] / $occupancy['total_capacity']) * 100, 1) : 0;

// Average stay
$result = $conn->query("SELECT AVG(DATEDIFF(CURDATE(), date_admitted)) as avg_stay FROM inmates WHERE status = 'Active'");
$stats['average_stay'] = round($result->fetch_assoc()['avg_stay'] ?? 0);

// Crime distribution
$crimeData = [];
$result = $conn->query("SELECT crime, COUNT(*) as count FROM inmates WHERE status != 'Archived' GROUP BY crime ORDER BY count DESC");
while ($row = $result->fetch_assoc()) {
    $crimeData[] = $row;
}

// Gender distribution
$genderData = [];
$result = $conn->query("SELECT gender, COUNT(*) as count FROM inmates WHERE status != 'Archived' GROUP BY gender");
while ($row = $result->fetch_assoc()) {
    $genderData[] = $row;
}

// Age groups
$ageGroups = ['<20' => 0, '20-29' => 0, '30-39' => 0, '40-49' => 0, '50+' => 0];
$result = $conn->query("SELECT age FROM inmates WHERE status != 'Archived' AND age IS NOT NULL");
while ($row = $result->fetch_assoc()) {
    $age = (int)$row['age'];
    if ($age < 20) $ageGroups['<20']++;
    elseif ($age < 30) $ageGroups['20-29']++;
    elseif ($age < 40) $ageGroups['30-39']++;
    elseif ($age < 50) $ageGroups['40-49']++;
    else $ageGroups['50+']++;
}

// Monthly trends (last 6 months)
$monthlyTrends = [];
for ($i = 5; $i >= 0; $i--) {
    $month = date('Y-m', strtotime("-$i months"));
    $result = $conn->query("SELECT COUNT(*) as count FROM inmates WHERE DATE_FORMAT(date_admitted, '%Y-%m') = '$month'");
    $monthlyTrends[] = [
        'month' => date('M Y', strtotime("-$i months")),
        'count' => $result->fetch_assoc()['count']
    ];
}

// Recent activities
$recentActivities = [];
$result = $conn->query("
    (SELECT 'booking' as type, CONCAT('New booking: ', i.first_name, ' ', i.last_name) as description, b.booked_at as timestamp
     FROM bookings b JOIN inmates i ON b.inmate_id = i.inmate_id 
     ORDER BY b.booked_at DESC LIMIT 5)
    UNION ALL
    (SELECT 'release' as type, CONCAT('Inmate released: ', first_name, ' ', last_name) as description, updated_at as timestamp
     FROM inmates WHERE status = 'Released' 
     ORDER BY updated_at DESC LIMIT 5)
    UNION ALL
    (SELECT 'visitor' as type, CONCAT('Visitor check-in: ', first_name, ' ', last_name) as description, check_in_time as timestamp
     FROM visitors WHERE check_in_time IS NOT NULL 
     ORDER BY check_in_time DESC LIMIT 5)
    ORDER BY timestamp DESC LIMIT 10
");
while ($row = $result->fetch_assoc()) {
    $recentActivities[] = $row;
}
?>

<link rel="stylesheet" href="../Assets/css/Analytics.css">

<div class="container">
    <div class="title"><h1>ANALYTICS DASHBOARD</h1></div>
    
    <!-- Statistics Cards -->
    <div class="stats-grid">
        <div class="stat-card">
            <div class="stat-icon">👥</div>
            <div class="stat-content">
                <h3 id="stat-total-inmates"><?php echo $stats['total_inmates']; ?></h3>
                <p>Total Inmates</p>
            </div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">👮</div>
            <div class="stat-content">
                <h3 id="stat-total-staff"><?php echo $stats['total_staff']; ?></h3>
                <p>Active Staff</p>
            </div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">🏠</div>
            <div class="stat-content">
                <h3 id="stat-total-cells"><?php echo $stats['total_cells']; ?></h3>
                <p>Total Cells</p>
            </div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">📅</div>
            <div class="stat-content">
                <h3 id="stat-upcoming-events"><?php echo $stats['upcoming_events']; ?></h3>
                <p>Upcoming Events</p>
            </div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">📊</div>
            <div class="stat-content">
                <h3 id="stat-occupancy-rate"><?php echo $stats['occupancy_rate']; ?>%</h3>
                <p>Occupancy Rate</p>
            </div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">⏱️</div>
            <div class="stat-content">
                <h3 id="stat-average-stay"><?php echo $stats['average_stay']; ?></h3>
                <p>Avg Stay (Days)</p>
            </div>
        </div>
    </div>

    <!-- Charts Section -->
    <div class="charts-section">
        <div class="chart-container">
            <h3>Monthly Inmate Admissions</h3>
            <canvas id="monthly-trends-chart"></canvas>
        </div>
        <div class="chart-container">
            <h3>Crime Distribution</h3>
            <canvas id="crime-distribution-chart"></canvas>
        </div>
        <div class="chart-container">
            <h3>Gender Distribution</h3>
            <canvas id="gender-distribution-chart"></canvas>
        </div>
        <div class="chart-container">
            <h3>Age Groups</h3>
            <canvas id="age-groups-chart"></canvas>
        </div>
        <div class="chart-container">
            <h3>Medical Data</h3>
            <canvas id="medical-data-chart"></canvas>
        </div>
    </div>

    <!-- Recent Activities -->
    <div class="recent-activities">
        <h3>Recent Activities</h3>
        <div id="recent-activities-list">
            <?php foreach ($recentActivities as $activity): ?>
            <div class="activity-item">
                <div class="activity-icon">
                    <?php 
                    switch($activity['type']) {
                        case 'booking': echo '📝'; break;
                        case 'release': echo '🚪'; break;
                        case 'visitor': echo '👤'; break;
                        default: echo '📋';
                    }
                    ?>
                </div>
                <div class="activity-content">
                    <p class="activity-description"><?php echo htmlspecialchars($activity['description']); ?></p>
                    <span class="activity-timestamp"><?php echo date('M d, Y H:i', strtotime($activity['timestamp'])); ?></span>
                </div>
            </div>
            <?php endforeach; ?>
        </div>
    </div>

    <!-- Export Options -->
    <div class="export-section">
        <h3>Export Reports</h3>
        <div class="export-buttons">
            <button id="export-pdf" class="export-btn">📄 Export PDF</button>
            <button id="export-excel" class="export-btn">📊 Export Excel</button>
            <button id="refresh-analytics" class="export-btn">🔄 Refresh Data</button>
        </div>
    </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script>
// Chart data from PHP
const monthlyTrendsData = <?php echo json_encode($monthlyTrends); ?>;
const crimeData = <?php echo json_encode($crimeData); ?>;
const genderData = <?php echo json_encode($genderData); ?>;
const ageGroupsData = <?php echo json_encode($ageGroups); ?>;
// Sample medical data (replace with PHP data if available)
const medicalData = {
    labels: ['Diabetes', 'Hypertension', 'Asthma', 'HIV', 'Tuberculosis', 'Other'],
    datasets: [{
        label: 'Cases',
        data: [12, 25, 8, 3, 5, 7],
        backgroundColor: [
            '#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c'
        ]
    }]
};

document.addEventListener('DOMContentLoaded', function() {
    initializeCharts();
});

function initializeCharts() {
    // Monthly Trends Chart
    const monthlyCtx = document.getElementById('monthly-trends-chart').getContext('2d');
    new Chart(monthlyCtx, {
        type: 'line',
        data: {
            labels: monthlyTrendsData.map(item => item.month),
            datasets: [{
                label: 'New Admissions',
                data: monthlyTrendsData.map(item => item.count),
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' },
                tooltip: { enabled: true }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });

    // Crime Distribution Chart
    const crimeCtx = document.getElementById('crime-distribution-chart').getContext('2d');
    new Chart(crimeCtx, {
        type: 'doughnut',
        data: {
            labels: crimeData.map(item => item.crime),
            datasets: [{
                data: crimeData.map(item => item.count),
                backgroundColor: [
                    '#e74c3c', '#3498db', '#2ecc71', '#f39c12', 
                    '#9b59b6', '#1abc9c', '#34495e', '#e67e22'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' },
                tooltip: { enabled: true }
            }
        }
    });

    // Gender Distribution Chart
    const genderCtx = document.getElementById('gender-distribution-chart').getContext('2d');
    new Chart(genderCtx, {
        type: 'pie',
        data: {
            labels: genderData.map(item => item.gender),
            datasets: [{
                data: genderData.map(item => item.count),
                backgroundColor: ['#3498db', '#e74c3c', '#2ecc71']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' },
                tooltip: { enabled: true }
            }
        }
    });

    // Age Groups Chart
    const ageCtx = document.getElementById('age-groups-chart').getContext('2d');
    new Chart(ageCtx, {
        type: 'bar',
        data: {
            labels: Object.keys(ageGroupsData),
            datasets: [{
                label: 'Number of Inmates',
                data: Object.values(ageGroupsData),
                backgroundColor: '#2ecc71'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: { enabled: true }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });

    // Medical Data Chart
    const medicalCtx = document.getElementById('medical-data-chart').getContext('2d');
    new Chart(medicalCtx, {
        type: 'doughnut',
        data: medicalData,
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' },
                tooltip: { enabled: true }
            }
        }
    });
}
</script>

<script src="../Assets/js/Analytics.js"></script>








