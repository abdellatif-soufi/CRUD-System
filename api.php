<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once 'db.php';

$conn   = getConnection();
$method = $_SERVER['REQUEST_METHOD'];


function respond($code, $data)
{
    http_response_code($code);
    echo json_encode($data);
    exit;
}

function getBody()
{
    $body = json_decode(file_get_contents('php://input'), true) ?? [];

    $price    = (float)($body['price']    ?? 0);
    $taxes    = (float)($body['taxes']    ?? 0);
    $ads      = (float)($body['ads']      ?? 0);
    $discount = (float)($body['discount'] ?? 0);

    return [
        'title'    => strtolower(trim($body['title']    ?? '')),
        'price'    => $price,
        'taxes'    => $taxes,
        'ads'      => $ads,
        'discount' => $discount,
        'total'    => ($price + $taxes + $ads) - $discount,
        'count'    => max(1, (int)($body['count'] ?? 1)),
        'category' => strtolower(trim($body['category'] ?? '')),
    ];
}


// GET - fetch all or search
if ($method === 'GET') {
    $search = trim($_GET['search'] ?? '');
    $type   = in_array($_GET['type'] ?? '', ['title', 'category']) ? $_GET['type'] : 'title';

    if ($search !== '') {
        $like = "%$search%";
        $stmt = $conn->prepare("SELECT * FROM products WHERE $type LIKE ? ORDER BY id DESC");
        $stmt->bind_param('s', $like);
    } else {
        $stmt = $conn->prepare('SELECT * FROM products ORDER BY id DESC');
    }

    $stmt->execute();
    respond(200, $stmt->get_result()->fetch_all(MYSQLI_ASSOC));
}


// POST - create product
if ($method === 'POST') {
    $p = getBody();

    if (!$p['title'] || !$p['price'] || !$p['category']) {
        respond(400, ['error' => 'Title, price and category are required.']);
    }

    $stmt = $conn->prepare('INSERT INTO products (title, price, taxes, ads, discount, total, count, category) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    $stmt->bind_param('sddddids', $p['title'], $p['price'], $p['taxes'], $p['ads'], $p['discount'], $p['total'], $p['count'], $p['category']);
    $stmt->execute();

    respond(201, ['message' => 'Product created.', 'id' => $conn->insert_id]);
}


// PUT - update product
if ($method === 'PUT') {
    $id = (int)($_GET['id'] ?? 0);
    if (!$id) respond(400, ['error' => 'Product ID is required.']);

    $p = getBody();

    if (!$p['title'] || !$p['price'] || !$p['category']) {
        respond(400, ['error' => 'Title, price and category are required.']);
    }

    $stmt = $conn->prepare('UPDATE products SET title=?, price=?, taxes=?, ads=?, discount=?, total=?, count=?, category=? WHERE id=?');
    $stmt->bind_param('sdddddisi', $p['title'], $p['price'], $p['taxes'], $p['ads'], $p['discount'], $p['total'], $p['count'], $p['category'], $id);
    $stmt->execute();

    respond(200, ['message' => 'Product updated.']);
}


// DELETE - remove one or all
if ($method === 'DELETE') {
    if (isset($_GET['all'])) {
        $conn->query('DELETE FROM products');
        $conn->query('ALTER TABLE products AUTO_INCREMENT = 1');
        respond(200, ['message' => 'All products deleted.']);
    }

    $id = (int)($_GET['id'] ?? 0);
    if (!$id) respond(400, ['error' => 'Product ID is required.']);

    $stmt = $conn->prepare('DELETE FROM products WHERE id = ?');
    $stmt->bind_param('i', $id);
    $stmt->execute();

    respond(200, ['message' => 'Product deleted.']);
}


respond(405, ['error' => 'Method not allowed.']);
