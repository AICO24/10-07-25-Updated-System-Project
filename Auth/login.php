<?php
session_start();
require_once __DIR__ . '/../Includes/db.php';

$errorMessage = "";
$successMessage = "";

// These help toggle forms and prefill after signup
$prefilledUsername = isset($_GET['username']) ? htmlspecialchars($_GET['username']) : '';
$showSignUp = isset($_GET['show_signup']) ? true : false;

// Handle LOGIN form
if ($_SERVER["REQUEST_METHOD"] == "POST" && isset($_POST['login'])) {
    $username = trim($_POST['username']);
    $password = trim($_POST['password']);
    $selectedRole = trim($_POST['role']);

    if ($username && $password && $selectedRole) {
        $stmt = $conn->prepare("SELECT password, role, fullname FROM users WHERE username = ?");
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $stmt->bind_result($hashedPassword, $userRole, $fullname);
        
        if ($stmt->fetch()) {
            // Verify password first
            if (password_verify($password, $hashedPassword)) {
                // Check if selected role matches user's actual role
                if ($selectedRole === $userRole) {
                    $_SESSION['username'] = $username;
                    $_SESSION['role'] = $userRole;
                    $_SESSION['fullname'] = $fullname;
                    
                    // Redirect based on role
                    switch ($userRole) {
                        case 'admin':
                        case 'officer':
                            header("Location: ../Dashboard/dashboard.php");
                            exit();
                        case 'staff':
                            header("Location: ../Dashboard/dashboard.php");
                            exit();
                        case 'user':
                            header("Location: ../Auth/user_home.php");
                            exit();
                        default:
                            $errorMessage = "Invalid user role.";
                    }
                } else {
                    $errorMessage = "Role mismatch. Please select the correct role for your account.";
                }
            } else {
                $errorMessage = "Invalid username or password.";
            }
        } else {
            $errorMessage = "Invalid username or password.";
        }
        $stmt->close();
    } else {
        $errorMessage = "Please fill in all fields including role selection.";
    }
}

// Handle SIGNUP form
if ($_SERVER["REQUEST_METHOD"] == "POST" && isset($_POST['signup'])) {
    $fullname = trim($_POST['fullname'] ?? '');
    $username = trim($_POST['username'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $password = trim($_POST['password'] ?? '');
    $password2 = trim($_POST['password2'] ?? '');
    $selectedRole = trim($_POST['signup_role'] ?? '');

    if ($password !== $password2) {
        $errorMessage = "Passwords do not match.";
    } elseif (empty($selectedRole)) {
        $errorMessage = "Please select a role.";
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
            $sql = "INSERT INTO users (fullname, username, email, password, role) VALUES (?, ?, ?, ?, ?)";
            $stmt = $conn->prepare($sql);
            $stmt->bind_param("sssss", $fullname, $username, $email, $hashedPassword, $selectedRole);

            if ($stmt->execute()) {
                $successMessage = "Account created successfully! You can now login.";
                $prefilledUsername = $username;
                $showSignUp = false; // Switch to login form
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
    <title>Login | Jail Management System</title>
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
        .role-selector {
            margin-bottom: 15px;
        }
        .role-selector label {
            display: block;
            margin-bottom: 8px;
            font-weight: 500;
            color: #495057;
        }
        .role-selector select {
            width: 100%;
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 5px;
            font-size: 14px;
            background: white;
        }
        .role-info {
            background: #f8f9fa;
            padding: 10px;
            border-radius: 5px;
            margin-top: 5px;
            font-size: 12px;
            color: #6c757d;
        }
    </style>
</head>
<body>
    <div class="container">

        <!-- LOGIN FORM -->
        <div class="form-container <?php echo $showSignUp ? '' : 'active'; ?>" id="loginForm">
            <h1>Login</h1>
            <p class="welcome-text">Welcome to Jail Management System</p>

            <form action="login.php" method="POST" autocomplete="off">
                <input type="hidden" name="login" value="1">

                <label>USERNAME</label>
                <div class="input-box">
                    <i class='bx bx-user'></i>
                    <input type="text" name="username" id="loginUsername" 
                           placeholder="Enter Username" value="<?php echo $prefilledUsername; ?>" required>
                </div>

                <label>PASSWORD</label>
                <div class="input-box">
                    <i class='bx bx-lock-alt'></i>
                    <input type="password" name="password" id="loginPassword" placeholder="Enter Password" required>
                    <i class="fa-regular fa-eye toggle-password" onclick="togglePassword('loginPassword', this)"></i>
                </div>

                <div class="role-selector">
                    <label>SELECT ROLE</label>
                    <select name="role" required>
                        <option value="">Choose your role...</option>
                        <option value="admin">Administrator</option>
                        <option value="officer">Officer</option>
                        <option value="staff">Staff</option>
                        <option value="user">Visitor/User</option>
                    </select>
                    <div class="role-info">
                        <strong>Role Descriptions:</strong><br>
                        • <strong>Administrator:</strong> Full system access<br>
                        • <strong>Officer:</strong> Jail operations access<br>
                        • <strong>Staff:</strong> Limited system access<br>
                        • <strong>Visitor/User:</strong> Public access
                    </div>
                </div>

                <?php if (!empty($errorMessage)): ?>
                <div class="error"><?php echo $errorMessage; ?></div>
                <?php endif; ?>

                <?php if (!empty($successMessage)): ?>
                <div class="success"><?php echo $successMessage; ?></div>
                <?php endif; ?>

                <div class="terms-container">
                    <label>
                        <input type="checkbox" required>
                        By logging in, you accept our <a href="terms.php">Terms & Conditions</a>
                    </label>
                </div>

                <button type="submit" class="login-btn">Login</button>
            </form>

            <div class="forgot-password">
                <a href="forgot_password.php">Forgot Password?</a>
            </div>

            <div class="signup">
                Don't have an account? <a href="#" id="showSignup">Sign Up</a>
            </div>

            <div class="home">
                <a href="../homepage/index.php" class="home-link"><i class="fa-solid fa-house"></i></a>
            </div>
        </div>

        <!-- SIGNUP FORM -->
        <div class="form-container <?php echo $showSignUp ? 'active' : ''; ?>" id="signupForm">
            <h2>Create Account</h2>
            <form action="login.php" method="POST" autocomplete="off">
                <input type="hidden" name="signup" value="1">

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

                <div class="role-selector">
                    <label>SELECT ROLE</label>
                    <select name="signup_role" required>
                        <option value="">Choose your role...</option>
                        <option value="user">Visitor/User</option>
                        <option value="staff">Staff</option>
                        <option value="officer">Officer</option>
                        <option value="admin">Administrator</option>
                    </select>
                    <div class="role-info">
                        <strong>Note:</strong> Admin and Officer roles require approval from system administrator.
                    </div>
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

                <?php if (!empty($errorMessage) && isset($_POST['signup'])): ?>
                <div class="error"><?php echo $errorMessage; ?></div>
                <?php endif; ?>

                <button type="submit" class="login-btn">Sign Up</button>
            </form>

            <div class="signup">
                Already have an account? <a href="#" id="showLogin">Sign In</a>
            </div>
        </div>

    </div>

    <script>
        const loginForm = document.getElementById("loginForm");
        const signupForm = document.getElementById("signupForm");
        const showSignupLink = document.getElementById("showSignup");
        const showLoginLink = document.getElementById("showLogin");

        if (showSignupLink) {
            showSignupLink.addEventListener("click", function(e) {
                e.preventDefault();
                loginForm.classList.remove("active");
                signupForm.classList.add("active");
            });
        }

        if (showLoginLink) {
            showLoginLink.addEventListener("click", function(e) {
                e.preventDefault();
                signupForm.classList.remove("active");
                loginForm.classList.add("active");
            });
        }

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

        // Auto-focus on role selection if there's an error
        document.addEventListener('DOMContentLoaded', function() {
            const roleSelect = document.querySelector('select[name="role"]');
            if (roleSelect && document.querySelector('.error')) {
                roleSelect.focus();
            }
        });
    </script>
</body>
</html>


