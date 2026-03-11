<?php
declare(strict_types=1);

/*
 * Database configuration for Clinic Monitoring System.
 * Update credentials if your MySQL setup differs.
 */
const DB_HOST = '127.0.0.1';
const DB_PORT = 3306;
const DB_NAME = 'clinic_monitoring_db';
const DB_USER = 'root';
const DB_PASS = '';

/*
 * Password verification code email settings.
 * All password-change codes are delivered to this address.
 */
const PASSWORD_CODE_EMAIL_TO = 'tolithssambal01@gmail.com';
const PASSWORD_CODE_EMAIL_FROM = 'sambaltoliths62@gmail.com';
const PASSWORD_CODE_EMAIL_FROM_NAME = 'CDM Clinic System';
/*
 * SMTP settings for Gmail code delivery.
 * IMPORTANT: Set PASSWORD_CODE_SMTP_APP_PASSWORD to your Gmail App Password.
 * Optional: You may leave this empty and set environment variable CDM_GMAIL_APP_PASSWORD.
 */
const PASSWORD_CODE_SMTP_ENABLED = true;
const PASSWORD_CODE_SMTP_HOST = 'smtp.gmail.com';
const PASSWORD_CODE_SMTP_PORT = 587;
const PASSWORD_CODE_SMTP_ENCRYPTION = 'tls';
const PASSWORD_CODE_SMTP_USERNAME = 'sambaltoliths62@gmail.com';
const PASSWORD_CODE_SMTP_APP_PASSWORD = 'fril rdwt lwor okcq';
const PASSWORD_CODE_SMTP_TIMEOUT = 20;

/*
 * Default admin login authentication code.
 * Admin can change this code from Settings after login.
 */
const DEFAULT_ADMIN_LOGIN_AUTH_CODE = '097578';

/**
 * Create and return a PDO connection.
 */
function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', DB_HOST, DB_PORT, DB_NAME);
    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);

    return $pdo;
}
