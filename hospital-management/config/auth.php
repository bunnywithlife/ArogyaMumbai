<?php

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_set_cookie_params([
        'httponly' => true,
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'samesite' => 'Lax',
    ]);
    session_start();
}

if (!defined('APP_BASE_PATH')) {
    $scriptDirectory = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/'));
    $basePath = preg_replace('~/(patient|doctor|admin)$~', '', $scriptDirectory);
    define('APP_BASE_PATH', rtrim($basePath ?? '', '/'));
}

function app_url(string $path): string
{
    return APP_BASE_PATH . '/' . ltrim($path, '/');
}

function redirect_for_role(string $role): void
{
    $destinations = [
        'patient' => 'patient/dashboard.php',
        'doctor' => 'doctor/dashboard.php',
        'admin' => 'admin/dashboard.php',
    ];

    if (!isset($destinations[$role])) {
        unset($_SESSION['user']);
        header('Location: ' . app_url('login.php'));
        exit;
    }

    header('Location: ' . app_url($destinations[$role]));
    exit;
}

function require_role(string $requiredRole): void
{
    $user = $_SESSION['user'] ?? null;

    if (!is_array($user) || !isset($user['role'])) {
        header('Location: ' . app_url('login.php'));
        exit;
    }

    if ($user['role'] !== $requiredRole) {
        redirect_for_role((string) $user['role']);
    }
}

function csrf_token(): string
{
    if (!isset($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }

    return $_SESSION['csrf_token'];
}

function valid_csrf_token($token): bool
{
    return isset($_SESSION['csrf_token'])
        && is_string($token)
        && is_string($_SESSION['csrf_token'])
        && hash_equals($_SESSION['csrf_token'], $token);
}

function escape_html(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
