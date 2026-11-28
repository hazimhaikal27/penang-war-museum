<?php
// api/register.php - Handles new visitor registration into MySQL

header("Content-Type: application/json; charset=UTF-8");
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Method not allowed."]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$fullName    = trim($data["fullName"] ?? "");
$email       = strtolower(trim($data["email"] ?? ""));
$phone       = trim($data["phone"] ?? "");
$nationality = trim($data["nationality"] ?? "");
$password    = $data["password"] ?? "";

if ($fullName === "" || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Please provide a valid name and email address."]);
    exit;
}

if (!preg_match("/^01[0-9]{8,9}$/", $phone)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid Malaysian phone number format."]);
    exit;
}

if (!in_array($nationality, ["mykad", "international"], true)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid visitor category."]);
    exit;
}

if (strlen($password) < 8) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Password must be at least 8 characters."]);
    exit;
}

try {
    $checkStmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $checkStmt->execute([$email]);

    if ($checkStmt->fetch()) {
        http_response_code(409);
        echo json_encode([
            "success" => false,
            "message" => "This email is already registered. Please log in instead."
        ]);
        exit;
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    $insertStmt = $pdo->prepare(
        "INSERT INTO users (full_name, email, phone, nationality, password_hash)
         VALUES (?, ?, ?, ?, ?)"
    );
    $insertStmt->execute([$fullName, $email, $phone, $nationality, $passwordHash]);

    echo json_encode([
        "success" => true,
        "message" => "Registration successful! Redirecting to login page..."
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Failed to register account: " . $e->getMessage()
    ]);
}