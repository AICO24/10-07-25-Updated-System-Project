<?php
session_start();
require_once __DIR__ . '/../Includes/db.php';

$errorMessage = "";
$successMessage = "";

// Handle SIGNUP form
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $fullname = trim($_POST['fullname'] ?? '');
    $username = trim($_POST['username'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $password = trim($_POST['password'] ?? '');
    $password2 = trim($_POST['password2'] ?? '');

    if ($password !== $password2) {
        $errorMessage = "Passwords do not match.";
    } else {
        // Check duplicate username or email
        $dup = $conn->prepare("SELECT 1 FROM users WHERE username = ? OR email = ? LIMIT 1");
        $dup->bind_param("ss", $username, $email);
        $dup->execute();
        $dup->store_result();

        if ($dup->num_rows > 0) {
            $errorMessage = "Username or Email already exists.";
        } else {
            $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
            $sql = "INSERT INTO users (fullname, username, email, password, role) VALUES (?, ?, ?, ?, 'user')";
            $stmt = $conn->prepare($sql);
            $stmt->bind_param("ssss", $fullname, $username, $email, $hashedPassword);

            if ($stmt->execute()) {
                $successMessage = "Account created successfully! You can now login.";
                // Redirect to login with success message
                header("Location: admin_login.php?success=1");
                exit();
            } else {
                $errorMessage = "Error creating account: " . $stmt->error;
            }
            $stmt->close();
        }
        $dup->close();
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Sign Up | Jail Management System</title>
    <link rel="stylesheet" href="../Assets/css/style.css">
    <link rel="stylesheet" href="https://fonts.googleapis.com"/>
    <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap" rel="stylesheet"/>
    <link href="https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"/>
    <style>
        .error {
            color: #ff4d4d;
            background: #ffe6e6;
            padding: 8px;
            border-radius: 10px;
            font-size: 14px;
            margin-top: 10px;
            margin-bottom: 10px;
            text-align: center;
        }
        .success {
            color: #2e7d32;
            background: #e8f5e8;
            padding: 8px;
            border-radius: 10px;
            font-size: 14px;
            margin-top: 10px;
            margin-bottom: 10px;
            text-align: center;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="form-container active">
            <h2>Create Account</h2>
            <p class="welcome-text">Sign up for visitor access</p>

            <form action="signup.php" method="POST" autocomplete="off">
                <label>Full Name</label>
                <div class="input-box">
                    <i class='bx bx-user'></i>
                    <input type="text" name="fullname" placeholder="Enter Fullname" required>
                </div>

                <label>Username</label>
                <div class="input-box">
                    <i class='bx bx-user'></i>
                    <input type="text" name="username" placeholder="Enter Username" required>
                </div>

                <label>Email</label>
                <div class="input-box">
                    <i class='bx bx-envelope'></i>
                    <input type="email" name="email" placeholder="Enter Email" required>
                </div>

                <label>Password</label>
                <div class="input-box">
                    <i class='bx bx-lock-alt'></i>
                    <input type="password" name="password" id="signupPassword1" placeholder="Enter Password" required>
                    <i class="fa-regular fa-eye toggle-password" onclick="togglePassword('signupPassword1', this)"></i>
                </div>

                <label>Re-enter Password</label>
                <div class="input-box">
                    <i class='bx bx-lock-alt'></i>
                    <input type="password" name="password2" id="signupPassword2" placeholder="Re-enter Password" required>
                    <i class="fa-regular fa-eye toggle-password" onclick="togglePassword('signupPassword2', this)"></i>
                </div>

                <?php if (!empty($errorMessage)): ?>
                <div class="error"><?php echo $errorMessage; ?></div>
                <?php endif; ?>

                <?php if (!empty($successMessage)): ?>
                <div class="success"><?php echo $successMessage; ?></div>
                <?php endif; ?>

                <button type="submit" class="login-btn">Sign Up</button>
            </form>

            <div class="signup">
                Already have an account? <a href="admin_login.php">Sign In</a>
            </div>

            <div class="home">
                <a href="../Homepage/index.php" class="home-link"><i class="fa-solid fa-house"></i></a>
            </div>
        </div>
    </div>

    <script>
        function togglePassword(inputId, icon) {
            const input = document.getElementById(inputId);
            if (input.type === "password") {
                input.type = "text";
                icon.classList.remove("fa-eye");
                icon.classList.add("fa-eye-slash");
            } else {
                input.type = "password";
                icon.classList.remove("fa-eye-slash");
                icon.classList.add("fa-eye");
            }
        }
    </script>
</body>
</html>