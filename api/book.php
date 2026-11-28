<?php
// api/book.php - Saves confirmed ticket reservations into MySQL

session_start();
header("Content-Type: application/json; charset=UTF-8");
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Method not allowed."]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$userId        = isset($_SESSION["user_id"]) ? (int) $_SESSION["user_id"] : (int) ($data["userId"] ?? 0);
$visitDate     = trim($data["visitDate"] ?? "");
$visitorType   = trim($data["visitorType"] ?? "");
$totalVisitors = (int) ($data["totalVisitors"] ?? 0);
$grandTotal    = (float) ($data["grandTotal"] ?? 0);

if ($userId <= 0) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Please log in before confirming a reservation."]);
    exit;
}

if ($visitDate === "" || !in_array($visitorType, ["mykad", "international"], true) || $totalVisitors < 1 || $grandTotal < 0) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid booking details submitted."]);
    exit;
}

try {
    $userStmt = $pdo->prepare("SELECT id, full_name FROM users WHERE id = ?");
    $userStmt->execute([$userId]);
    $user = $userStmt->fetch();

    if (!$user) {
        http_response_code(401);
        echo json_encode(["success" => false, "message" => "User account not found. Please log in again."]);
        exit;
    }

    do {
        $refNumber = "PWM-" . random_int(100000, 999999);
        $refCheck = $pdo->prepare("SELECT id FROM bookings WHERE ref_number = ?");
        $refCheck->execute([$refNumber]);
    } while ($refCheck->fetch());

    $insertStmt = $pdo->prepare(
        "INSERT INTO bookings (ref_number, user_id, visit_date, visitor_type, total_visitors, grand_total)
         VALUES (?, ?, ?, ?, ?, ?)"
    );
    $insertStmt->execute([
        $refNumber,
        $userId,
        $visitDate,
        $visitorType,
        $totalVisitors,
        number_format($grandTotal, 2, ".", "")
    ]);

    echo json_encode([
        "success" => true,
        "refNumber" => $refNumber,
        "fullName" => $user["full_name"]
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Failed to save booking: " . $e->getMessage()
    ]);
}