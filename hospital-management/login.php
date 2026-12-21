<?php
require_once __DIR__ . '/config/auth.php';
require_once __DIR__ . '/config/database.php';

if (isset($_SESSION['user']['role'])) {
    redirect_for_role((string) $_SESSION['user']['role']);
}

$error = '';
$email = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $emailInput = $_POST['email'] ?? '';
    $passwordInput = $_POST['password'] ?? '';
    $email = is_string($emailInput) ? strtolower(trim($emailInput)) : '';
    $password = is_string($passwordInput) ? $passwordInput : '';
    $token = $_POST['csrf_token'] ?? null;

    if (!valid_csrf_token($token)) {
        $error = 'Your session expired. Please refresh the page and try again.';
    } elseif (filter_var($email, FILTER_VALIDATE_EMAIL) === false || $password === '') {
        $error = 'Email or password is incorrect.';
    } else {
        $connection = get_database_connection();
        $statement = $connection->prepare(
            'SELECT id, full_name, password_hash, user_role, status FROM users WHERE email = :email LIMIT 1'
        );
        $statement->execute(['email' => $email]);
        $user = $statement->fetch();

        if (
            $user === false
            || !password_verify($password, $user['password_hash'])
            || $user['status'] !== 'active'
        ) {
            $error = 'Email or password is incorrect, or the account is not active.';
        } else {
            session_regenerate_id(true);
            $_SESSION['user'] = [
                'id' => (int) $user['id'],
                'name' => $user['full_name'],
                'role' => $user['user_role'],
            ];
            unset($_SESSION['csrf_token']);
            redirect_for_role($user['user_role']);
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Log in | Find Your Slots</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body class="auth-page">
    <header class="site-header">
        <div class="container nav-wrap">
            <a class="brand" href="index.php">
                <span class="brand-mark" aria-hidden="true">
                    <svg viewBox="0 0 32 32"><path d="M13 5h6v8h8v6h-8v8h-6v-8H5v-6h8V5Z"/></svg>
                </span>
                <span>Find Your Slots</span>
            </a>
            <a class="text-link" href="index.php">Back to home</a>
        </div>
    </header>

    <main class="auth-main">
        <section class="auth-card">
            <p class="eyebrow">Welcome back</p>
            <h1>Log in to your account</h1>
            <p class="auth-intro">Patients, doctors, and administrators use their registered email and password.</p>

            <?php if (isset($_GET['registered'])): ?>
                <p class="form-message form-success" role="status">Your patient account is ready. Log in to continue.</p>
            <?php endif; ?>

            <?php if ($error !== ''): ?>
                <p class="form-message form-error" role="alert"><?php echo escape_html($error); ?></p>
            <?php endif; ?>

            <form method="post" action="login.php">
                <input type="hidden" name="csrf_token" value="<?php echo escape_html(csrf_token()); ?>">
                <label class="form-label" for="email">Email address</label>
                <input class="form-input" id="email" name="email" type="email" autocomplete="username" required value="<?php echo escape_html($email); ?>">

                <label class="form-label" for="password">Password</label>
                <input class="form-input" id="password" name="password" type="password" autocomplete="current-password" required>

                <button class="button auth-submit" type="submit">Log in</button>
            </form>

            <p class="auth-switch">New to Find Your Slots? <a href="register.php">Create a patient account</a></p>
        </section>
    </main>
</body>
</html>
