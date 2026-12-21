<?php
require_once __DIR__ . '/config/auth.php';
require_once __DIR__ . '/config/database.php';

if (isset($_SESSION['user']['role'])) {
    redirect_for_role((string) $_SESSION['user']['role']);
}

$errors = [];
$fullName = '';
$email = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $fullNameInput = $_POST['full_name'] ?? '';
    $emailInput = $_POST['email'] ?? '';
    $passwordInput = $_POST['password'] ?? '';
    $confirmationInput = $_POST['password_confirmation'] ?? '';
    $fullName = is_string($fullNameInput) ? trim($fullNameInput) : '';
    $email = is_string($emailInput) ? strtolower(trim($emailInput)) : '';
    $password = is_string($passwordInput) ? $passwordInput : '';
    $passwordConfirmation = is_string($confirmationInput) ? $confirmationInput : '';
    $token = $_POST['csrf_token'] ?? null;

    if (!valid_csrf_token($token)) {
        $errors[] = 'Your session expired. Please refresh the page and try again.';
    }
    $nameLength = preg_match_all('/./us', $fullName);
    if ($fullName === '' || $nameLength === false || $nameLength > 120) {
        $errors[] = 'Enter your name (up to 120 characters).';
    }
    if (filter_var($email, FILTER_VALIDATE_EMAIL) === false || strlen($email) > 254) {
        $errors[] = 'Enter a valid email address.';
    }
    $passwordLength = preg_match_all('/./us', $password);
    if ($passwordLength === false || $passwordLength < 8) {
        $errors[] = 'Use a password with at least 8 characters.';
    }
    if ($password !== $passwordConfirmation) {
        $errors[] = 'The passwords do not match.';
    }

    if ($errors === []) {
        $connection = get_database_connection();
        $statement = $connection->prepare(
            'INSERT INTO users (full_name, email, password_hash, user_role, status)
             VALUES (:full_name, :email, :password_hash, :role, :status)'
        );

        try {
            $statement->execute([
                'full_name' => $fullName,
                'email' => $email,
                'password_hash' => password_hash($password, PASSWORD_DEFAULT),
                'role' => 'patient',
                'status' => 'active',
            ]);
            header('Location: ' . app_url('login.php?registered=1'));
            exit;
        } catch (PDOException $exception) {
            if ($exception->getCode() !== '23000') {
                throw $exception;
            }
            $errors[] = 'An account with that email already exists.';
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Create account | Find Your Slots</title>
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
            <p class="eyebrow">Patient registration</p>
            <h1>Create your account</h1>
            <p class="auth-intro">Register as a patient to manage your hospital appointments.</p>

            <?php if ($errors !== []): ?>
                <div class="form-message form-error" role="alert">
                    <ul>
                        <?php foreach ($errors as $error): ?>
                            <li><?php echo escape_html($error); ?></li>
                        <?php endforeach; ?>
                    </ul>
                </div>
            <?php endif; ?>

            <form method="post" action="register.php">
                <input type="hidden" name="csrf_token" value="<?php echo escape_html(csrf_token()); ?>">
                <label class="form-label" for="full_name">Full name</label>
                <input class="form-input" id="full_name" name="full_name" type="text" autocomplete="name" maxlength="120" required value="<?php echo escape_html($fullName); ?>">

                <label class="form-label" for="email">Email address</label>
                <input class="form-input" id="email" name="email" type="email" autocomplete="email" maxlength="254" required value="<?php echo escape_html($email); ?>">

                <label class="form-label" for="password">Password</label>
                <input class="form-input" id="password" name="password" type="password" autocomplete="new-password" minlength="8" required>

                <label class="form-label" for="password_confirmation">Confirm password</label>
                <input class="form-input" id="password_confirmation" name="password_confirmation" type="password" autocomplete="new-password" minlength="8" required>

                <button class="button auth-submit" type="submit">Create patient account</button>
            </form>

            <p class="auth-switch">Already registered? <a href="login.php">Log in</a></p>
            <p class="auth-note">Doctor accounts are provided and activated by the hospital administrator.</p>
        </section>
    </main>
</body>
</html>
