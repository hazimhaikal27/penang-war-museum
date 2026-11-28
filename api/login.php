<?php
// api/login.php - Authenticates visitor credentials against MySQL

session_start();
header("Content-Type: application/json; charset=UTF-8");
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Method not allowed."]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$email    = strtolower(trim($data["email"] ?? ""));
$password = $data["password"] ?? "";

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === "") {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Please enter both email and password."]);
    exit;
}

try {
    $stmt = $pdo->prepare(
        "SELECT id, full_name, email, nationality, password_hash
         FROM users
         WHERE email = ?"
    );
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user["password_hash"])) {
        http_response_code(401);
        echo json_encode([
            "success" => false,
            "message" => "Invalid email or password. Please verify your credentials or register."
        ]);
        exit;
    }

    $_SESSION["user_id"] = (int) $user["id"];

    echo json_encode([
        "success" => true,
        "message" => "Welcome back, " . $user["full_name"] . "! Redirecting to ticket booking...",
        "user" => [
            "id" => (int) $user["id"],
            "fullName" => $user["full_name"],
            "email" => $user["email"],
            "nationality" => $user["nationality"]
        ]
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Login error: " . $e->getMessage()
    ]);
}