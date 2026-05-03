<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);
header('Content-Type: application/json');

require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

/* ===========================
   ROUTING
=========================== */
switch ($action) {

    case 'get_products':
        getProducts($pdo);
        break;

    case 'get_stats':
        getStats($pdo);
        break;

    case 'add_product':
        if ($method === 'POST') addProduct($pdo);
        break;

    case 'update_product':
        if ($method === 'POST') updateProduct($pdo);
        break;

    case 'delete_product':
        if ($method === 'POST') deleteProduct($pdo);
        break;

    default:
        echo json_encode(['error' => 'Invalid action']);
        break;
}

/* ===========================
   FUNCTIONS
=========================== */

function getProducts($pdo) {
    $search = $_GET['search'] ?? '';

    $query = "SELECT * FROM products 
              WHERE name LIKE :s1 
              OR sku LIKE :s2 
              OR category LIKE :s3 
              ORDER BY created_at DESC";

    $stmt = $pdo->prepare($query);

    $searchTerm = "%$search%";

    $stmt->bindValue(':s1', $searchTerm, PDO::PARAM_STR);
    $stmt->bindValue(':s2', $searchTerm, PDO::PARAM_STR);
    $stmt->bindValue(':s3', $searchTerm, PDO::PARAM_STR);

    $stmt->execute();

    echo json_encode($stmt->fetchAll());
}


function getStats($pdo) {
    $total_products = $pdo->query("SELECT COUNT(*) FROM products")->fetchColumn();
    $low_stock = $pdo->query("SELECT COUNT(*) FROM products WHERE stock_quantity < 5")->fetchColumn();
    $total_value = $pdo->query("SELECT SUM(price * stock_quantity) FROM products")->fetchColumn();

    echo json_encode([
        'total_products' => $total_products,
        'low_stock' => $low_stock,
        'total_value' => round($total_value ?? 0, 2)
    ]);
}


function addProduct($pdo) {
    $data = json_decode(file_get_contents('php://input'), true);

    if (empty($data['name']) || empty($data['sku']) || !isset($data['price']) || !isset($data['stock_quantity'])) {
        echo json_encode(['error' => 'Missing required fields']);
        return;
    }

    try {
        $stmt = $pdo->prepare("
            INSERT INTO products (name, sku, category, price, stock_quantity, description) 
            VALUES (?, ?, ?, ?, ?, ?)
        ");

        $stmt->execute([
            $data['name'],
            $data['sku'],
            $data['category'] ?? '',
            $data['price'],
            $data['stock_quantity'],
            $data['description'] ?? ''
        ]);

        echo json_encode(['success' => 'Product added successfully']);

    } catch (PDOException $e) {
        if ($e->getCode() == 23000) {
            echo json_encode(['error' => 'SKU already exists']);
        } else {
            echo json_encode(['error' => $e->getMessage()]);
        }
    }
}


function updateProduct($pdo) {
    $data = json_decode(file_get_contents('php://input'), true);

    if (empty($data['id']) || empty($data['name']) || empty($data['sku'])) {
        echo json_encode(['error' => 'Missing required fields']);
        return;
    }

    try {
        $stmt = $pdo->prepare("
            UPDATE products 
            SET name = ?, sku = ?, category = ?, price = ?, stock_quantity = ?, description = ? 
            WHERE id = ?
        ");

        $stmt->execute([
            $data['name'],
            $data['sku'],
            $data['category'] ?? '',
            $data['price'],
            $data['stock_quantity'],
            $data['description'] ?? '',
            $data['id']
        ]);

        echo json_encode(['success' => 'Product updated successfully']);

    } catch (PDOException $e) {
        echo json_encode(['error' => $e->getMessage()]);
    }
}


function deleteProduct($pdo) {
    $data = json_decode(file_get_contents('php://input'), true);

    if (empty($data['id'])) {
        echo json_encode(['error' => 'Missing product ID']);
        return;
    }

    try {
        $stmt = $pdo->prepare("DELETE FROM products WHERE id = ?");
        $stmt->execute([$data['id']]);

        echo json_encode(['success' => 'Product deleted successfully']);

    } catch (PDOException $e) {
        echo json_encode(['error' => $e->getMessage()]);
    }
}
?>
