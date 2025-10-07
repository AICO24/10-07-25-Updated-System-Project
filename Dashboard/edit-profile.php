<?php
session_start();
require_once __DIR__ . '/../includes/db.php';

// Check if user is logged in
if (!isset($_SESSION['username'])) {
    header("Location: ../auth/admin_login.php");
    exit();
}

$username = $_SESSION['username'];

// ✅ Get user details from DB
$stmt = $conn->prepare("SELECT * FROM users WHERE username = ?");
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();

// ✅ Handle form submission
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $fullname = $_POST['fullname'];
    $email = $_POST['email'];
    $newPassword = $_POST['new-password'];

    if (!empty($newPassword)) {
        $hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);
        $update = $conn->prepare("UPDATE users SET fullname=?, email=?, password=? WHERE username=?");
        $update->bind_param("ssss", $fullname, $email, $hashedPassword, $username);
    } else {
        $update = $conn->prepare("UPDATE users SET fullname=?, email=? WHERE username=?");
        $update->bind_param("sss", $fullname, $email, $username);
    }

    if ($update->execute()) {
        $successMsg = "✅ Profile updated successfully!";
        // Refresh user data after update
        $stmt->execute();
        $user = $stmt->get_result()->fetch_assoc();
    } else {
        $errorMsg = "❌ Error updating profile.";
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Edit Profile</title>
    <link rel="stylesheet" href="../assets/css/edit-profile.css"> <!-- Your global CSS -->
</head>
<body>
    <div class="profile-page">
        <div class="prof-title"><h1>Edit Profile</h1></div>
        <div class="prof-bg-img">
            <img src="../assets/images/admin-colored.png" width="60px" height="60px">
        </div>

        <?php if (isset($successMsg)) echo "<p class='message success'>$successMsg</p>"; ?>
        <?php if (isset($errorMsg)) echo "<p class='message error'>$errorMsg</p>"; ?>

        <form id="edit-profile-form" class="form-container" method="POST">
            <div class="form-group">
                <label for="fullname">Full Name:</label>
                <input type="text" id="fullname" name="fullname" 
                       value="<?php echo htmlspecialchars($user['fullname']); ?>">
            </div>

            <div class="form-group">
                <label for="email">Email:</label>
                <input type="email" id="email" name="email" 
                       value="<?php echo htmlspecialchars($user['email']); ?>">
            </div>

            <div class="form-group">
                <label for="role">Role:</label>
                <input type="text" id="role" name="role" 
                       value="<?php echo htmlspecialchars($user['role']); ?>" disabled>
            </div>

            <div class="form-group">
                <label for="new-password">New Password:</label>
                <input type="password" id="new-password" name="new-password">
            </div>

            <div class="form-group">
                <button type="submit">💾 Save Changes</button>
            </div>
        </form>

        <div class="back-btn">
            <a href="../dashboard/dashboard.php">← Back to Dashboard</a>
        </div>
    </div>
</body>
</html>
