<?php
require_once __DIR__ . '/../config/auth.php';
require_role('admin');
$user = $_SESSION['user'];
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin dashboard | Find Your Slots</title>
    <link rel="stylesheet" href="../assets/css/style.css">
</head>
<body class="dashboard-page">
    <header class="site-header">
        <div class="container nav-wrap">
            <a class="brand" href="../index.php">
                <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M13 5h6v8h8v6h-8v8h-6v-8H5v-6h8V5Z"/></svg></span>
                <span>Find Your Slots</span>
            </a>
            <div class="nav-actions">
                <span class="account-name"><?php echo escape_html($user['name']); ?></span>
                <form method="post" action="../logout.php">
                    <input type="hidden" name="csrf_token" value="<?php echo escape_html(csrf_token()); ?>">
                    <button class="text-button" type="submit">Log out</button>
                </form>
            </div>
        </div>
    </header>
    <main class="container dashboard-main">
        <p class="eyebrow">Administrator account</p>
        <h1>Hospital overview</h1>
        <p class="dashboard-intro">Manage the hospital's appointments and doctor accounts from here.</p>
        <div class="dashboard-grid">
            <section class="dashboard-card">
                <h2>Appointments</h2>
                <p>Review and manage patient appointment requests.</p>
                <a class="dashboard-link" href="appointments.php">Manage appointments →</a>
            </section>
            <section class="dashboard-card">
                <h2>Doctors</h2>
                <p>Manage doctor accounts and their hospital profiles.</p>
                <a class="dashboard-link" href="doctors.php">Manage doctors →</a>
            </section>
        </div>
    </main>
</body>
</html>
