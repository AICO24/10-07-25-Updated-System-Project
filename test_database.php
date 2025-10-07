<?php
// Test database connection and tables
require_once 'Includes/db.php';

echo "<h2>Database Connection Test</h2>";

// Test connection
if ($conn->connect_error) {
    echo "<p style='color: red;'>❌ Database connection failed: " . $conn->connect_error . "</p>";
} else {
    echo "<p style='color: green;'>✅ Database connection successful!</p>";
}

// Test tables
$tables = ['users', 'staff', 'cells', 'inmates', 'inmate_medical', 'inmate_education', 'inmate_family', 'bookings', 'booking_files', 'sentences', 'visitors', 'events', 'facilities'];

echo "<h3>Table Status:</h3>";
foreach ($tables as $table) {
    $result = $conn->query("SHOW TABLES LIKE '$table'");
    if ($result && $result->num_rows > 0) {
        $count_result = $conn->query("SELECT COUNT(*) as count FROM $table");
        $count = $count_result->fetch_assoc()['count'];
        echo "<p style='color: green;'>✅ Table '$table' exists ($count records)</p>";
    } else {
        echo "<p style='color: red;'>❌ Table '$table' missing</p>";
    }
}

// Test sample data
echo "<h3>Sample Data:</h3>";
$result = $conn->query("SELECT inmate_id, first_name, last_name, age, gender FROM inmates LIMIT 3");
if ($result && $result->num_rows > 0) {
    echo "<table border='1' style='border-collapse: collapse;'>";
    echo "<tr><th>ID</th><th>Name</th><th>Age</th><th>Gender</th></tr>";
    while ($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>" . $row['inmate_id'] . "</td>";
        echo "<td>" . $row['first_name'] . " " . $row['last_name'] . "</td>";
        echo "<td>" . $row['age'] . "</td>";
        echo "<td>" . $row['gender'] . "</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<p style='color: red;'>❌ No sample data found</p>";
}

$conn->close();
?>








