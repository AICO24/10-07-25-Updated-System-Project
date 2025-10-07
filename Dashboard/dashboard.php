<?php
session_start();
if (!isset($_SESSION["username"])) {
    header("Location: ../Auth/login.php");
    exit();
}

require_once __DIR__ . '/../Includes/db.php';

$username = $_SESSION["username"];
$userRole = $_SESSION["role"] ?? 'user';

// Check if user has access to dashboard (admin, officer, staff only)
if (!in_array($userRole, ['admin', 'officer', 'staff'])) {
    header("Location: ../Auth/user_home.php");
    exit();
}

$query = $conn->prepare("SELECT fullname FROM users WHERE username = ?");
$query->bind_param("s", $username);
$query->execute();
$query->bind_result($fullname);
$query->fetch();
$query->close();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Dashboard | Jail Management System</title>
    <link rel="stylesheet" href="../Assets/css/dashboard.css" />
    <link rel="stylesheet" href="../Assets/css/Booking.css">
    <link rel="stylesheet" href="../Assets/css/inmatemanagement.css">
    <link rel="stylesheet" href="../Assets/css/SentenceTracking.css">
    <link rel="stylesheet" href="../Assets/css/Cell_Management.css">
    <link rel="stylesheet" href="../Assets/css/VisitorManagement.css">
    <script src="https://kit.fontawesome.com/aa6d55bc68.js" crossorigin="anonymous"></script>
    <script type="text/javascript" src="https://www.gstatic.com/charts/loader.js"></script>
    <script src="../Assets/js/Settings.js"></script>
</head>
<body>
    <?php include __DIR__ . '/../Includes/sidebar.php'; ?>

    <header class="header-container">
        <div class="sidebar-toggle-btn" id="sidebarToggle">
            <img src="../Assets/images/hamburger.png" height="20" width="20" alt="Toggle Sidebar">
        </div>
        <div class="head-logo">
            <img src="../Assets/images/pnp-main-logo.png" alt="logo" />
            <span class="logo-text">Caloocan Police Jail Management System</span>
        </div>

        <div class="user-avatar-dropdown">
            <div class="button-dropdown" id="openBtn">
                <img src="../Assets/images/admin-colored.png" height="40" width="40" alt="User Avatar" />
                <img src="../Assets/images/drop-down-arrow.png" height="15" width="15" alt="Dropdown Arrow" />
            </div>
            <div class="dropdown-content" id="modalBox">
                <div class="user-info">
                    <img src="../Assets/images/admin-colored.png" height="40" width="40" alt="User Avatar" />
                    <div class="user-info-name">
                        <h4><?php echo htmlspecialchars($fullname ?: $username); ?></h4>
                        <p>Administrator</p>
                    </div>
                </div>
                <div class="user-links">
                    <a href="edit-profile.php" class="nav-link">
                        <img src="../Assets/images/edit.png" height="25" width="25" alt="Edit Profile" />
                        <p>Edit Profile</p>
                    </a>
                    <a href="../Settings/settings.php" class="nav-link">
                        <img src="../Assets/images/settings.png" height="25" width="25" alt="Settings" />
                        <p>Settings</p>
                    </a>
                    <a href="#" class="nav-link">
                        <img src="../Assets/images/save-instagram.png" height="25" width="25" alt="Saves" />
                        <p>Saves</p>
                    </a>
                </div>
                <div class="logout">
                    <a href="../Auth/logout.php" class="nav-link">
                        <img src="../Assets/images/logout.png" height="25" width="25" alt="Log Out" />
                        <p>Log Out</p>
                    </a>
                </div>
            </div>
        </div>
    </header>

        <section id="main-content" class="main-content-container">
            <!-- By default, load dashboard -->
            <?php include __DIR__ . '/dashboard_content.php'; ?>
        </section>

    <script src="../Assets/js/Dashboard.js"></script>
</body>
</html>
