<?php
header("Content-Type: application/json");
require_once 'db.php';

$action = $_GET['action'] ?? '';

try {
    switch ($action) {
        case 'getDashboardStats':
            getDashboardStats();
            break;
        case 'getProjects':
            getProjects();
            break;
        case 'addProject':
            addProject();
            break;
        case 'updateProject':
            updateProject();
            break;
        case 'deleteProject':
            deleteProject();
            break;
        case 'getTasks':
            getTasks();
            break;
        case 'addTask':
            addTask();
            break;
        case 'updateTask':
            updateTask();
            break;
        case 'deleteTask':
            deleteTask();
            break;
        case 'getResources':
            getResources();
            break;
        case 'addResource':
            addResource();
            break;
        case 'updateResource':
            updateResource();
            break;
        case 'deleteResource':
            deleteResource();
            break;
        case 'getPeople':
            getPeople();
            break;
        case 'addPerson':
            addPerson();
            break;
        case 'updatePerson':
            updatePerson();
            break;
        case 'deletePerson':
            deletePerson();
            break;
        default:
            echo json_encode(['success' => false, 'message' => 'Invalid action']);
    }
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}

function getDashboardStats() {
    global $pdo;
    
    // Get active projects count
    $stmt = $pdo->query("SELECT COUNT(*) FROM Project");
    $activeProjects = $stmt->fetchColumn();
    
    // Get total budget
    $stmt = $pdo->query("SELECT SUM(COALESCE(actual_budget, plan_budget, 0)) FROM Project");
    $totalBudget = $stmt->fetchColumn() ?? 0;
    
    // Get tasks count
    $stmt = $pdo->query("SELECT COUNT(*) FROM Task");
    $totalTasks = $stmt->fetchColumn();
    
    // Get completed tasks (simplified - assuming tasks with actual start date are completed)
    $stmt = $pdo->query("SELECT COUNT(*) FROM Task WHERE task_actual_start_date IS NOT NULL");
    $tasksCompleted = $stmt->fetchColumn();
    
    // Get project data for chart
    $stmt = $pdo->query("SELECT project_name, plan_budget, actual_budget FROM Project");
    $projects = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $projectNames = array_column($projects, 'project_name');
    $planBudgets = array_column($projects, 'plan_budget');
    $actualBudgets = array_column($projects, 'actual_budget');
    
    echo json_encode([
        'success' => true,
        'activeProjects' => $activeProjects,
        'totalBudget' => $totalBudget,
        'totalTasks' => $totalTasks,
        'tasksCompleted' => $tasksCompleted,
        'projectNames' => $projectNames,
        'planBudgets' => $planBudgets,
        'actualBudgets' => $actualBudgets
    ]);
}

function getProjects() {
    global $pdo;
    $stmt = $pdo->query("SELECT * FROM Project");
    $projects = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($projects);
}

function addProject() {
    global $pdo;
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $pdo->prepare("INSERT INTO Project (project_name, plan_start_date, actual_start_date, plan_budget, actual_budget, project_manager_id) 
                          VALUES (?, ?, ?, ?, ?, ?)");
    $success = $stmt->execute([
        $data['project_name'],
        $data['plan_start_date'] ?: null,
        $data['actual_start_date'] ?: null,
        $data['plan_budget'] ?: null,
        $data['actual_budget'] ?: null,
        $data['project_manager_id'] ?: null
    ]);
    
    echo json_encode(['success' => $success, 'id' => $pdo->lastInsertId()]);
}

function updateProject() {
    global $pdo;
    $projectId = $_GET['project_id'];
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $pdo->prepare("UPDATE Project SET 
                          project_name = ?,
                          plan_start_date = ?,
                          actual_start_date = ?,
                          plan_budget = ?,
                          actual_budget = ?,
                          project_manager_id = ?
                          WHERE project_id = ?");
    $success = $stmt->execute([
        $data['project_name'],
        $data['plan_start_date'] ?: null,
        $data['actual_start_date'] ?: null,
        $data['plan_budget'] ?: null,
        $data['actual_budget'] ?: null,
        $data['project_manager_id'] ?: null,
        $projectId
    ]);
    
    echo json_encode(['success' => $success]);
}

function deleteProject() {
    global $pdo;
    $projectId = $_GET['project_id'];
    
    // First delete all resources associated with project's tasks
    $stmt = $pdo->prepare("DELETE r FROM Resources r 
                          JOIN Task t ON r.task_id = t.task_id 
                          WHERE t.project_id = ?");
    $stmt->execute([$projectId]);
    
    // Then delete all tasks
    $stmt = $pdo->prepare("DELETE FROM Task WHERE project_id = ?");
    $stmt->execute([$projectId]);
    
    // Finally delete the project
    $stmt = $pdo->prepare("DELETE FROM Project WHERE project_id = ?");
    $success = $stmt->execute([$projectId]);
    
    echo json_encode(['success' => $success]);
}

function getTasks() {
    global $pdo;
    $projectId = $_GET['project_id'] ?? null;
    
    if ($projectId) {
        $stmt = $pdo->prepare("SELECT * FROM Task WHERE project_id = ?");
        $stmt->execute([$projectId]);
    } else {
        $stmt = $pdo->query("SELECT * FROM Task");
    }
    
    $tasks = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($tasks);
}

function addTask() {
    global $pdo;
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $pdo->prepare("INSERT INTO Task (project_id, task_name, task_plan_start_date, task_actual_start_date, task_plan_budget, task_actual_budget) 
                          VALUES (?, ?, ?, ?, ?, ?)");
    $success = $stmt->execute([
        $data['project_id'],
        $data['task_name'],
        $data['task_plan_start_date'] ?: null,
        $data['task_actual_start_date'] ?: null,
        $data['task_plan_budget'] ?: null,
        $data['task_actual_budget'] ?: null
    ]);
    
    echo json_encode(['success' => $success, 'id' => $pdo->lastInsertId()]);
}

function updateTask() {
    global $pdo;
    $taskId = $_GET['task_id'];
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $pdo->prepare("UPDATE Task SET 
                          project_id = ?,
                          task_name = ?,
                          task_plan_start_date = ?,
                          task_actual_start_date = ?,
                          task_plan_budget = ?,
                          task_actual_budget = ?
                          WHERE task_id = ?");
    $success = $stmt->execute([
        $data['project_id'],
        $data['task_name'],
        $data['task_plan_start_date'] ?: null,
        $data['task_actual_start_date'] ?: null,
        $data['task_plan_budget'] ?: null,
        $data['task_actual_budget'] ?: null,
        $taskId
    ]);
    
    echo json_encode(['success' => $success]);
}

function deleteTask() {
    global $pdo;
    $taskId = $_GET['task_id'];
    
    // First delete all resources associated with the task
    $stmt = $pdo->prepare("DELETE FROM Resources WHERE task_id = ?");
    $stmt->execute([$taskId]);
    
    // Then delete the task
    $stmt = $pdo->prepare("DELETE FROM Task WHERE task_id = ?");
    $success = $stmt->execute([$taskId]);
    
    echo json_encode(['success' => $success]);
}

function getResources() {
    global $pdo;
    $taskId = $_GET['task_id'] ?? null;
    
    if ($taskId) {
        $stmt = $pdo->prepare("SELECT * FROM Resources WHERE task_id = ?");
        $stmt->execute([$taskId]);
    } else {
        $stmt = $pdo->query("SELECT * FROM Resources");
    }
    
    $resources = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($resources);
}

function addResource() {
    global $pdo;
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $pdo->prepare("INSERT INTO Resources (task_id, resource_title, quantity) 
                          VALUES (?, ?, ?)");
    $success = $stmt->execute([
        $data['task_id'],
        $data['resource_title'],
        $data['quantity']
    ]);
    
    echo json_encode(['success' => $success, 'id' => $pdo->lastInsertId()]);
}

function updateResource() {
    global $pdo;
    $resourceId = $_GET['resource_id'];
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $pdo->prepare("UPDATE Resources SET 
                          task_id = ?,
                          resource_title = ?,
                          quantity = ?
                          WHERE resource_id = ?");
    $success = $stmt->execute([
        $data['task_id'],
        $data['resource_title'],
        $data['quantity'],
        $resourceId
    ]);
    
    echo json_encode(['success' => $success]);
}

function deleteResource() {
    global $pdo;
    $resourceId = $_GET['resource_id'];
    
    $stmt = $pdo->prepare("DELETE FROM Resources WHERE resource_id = ?");
    $success = $stmt->execute([$resourceId]);
    
    echo json_encode(['success' => $success]);
}

function getPeople() {
    global $pdo;
    $stmt = $pdo->query("SELECT * FROM People");
    $people = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($people);
}

function addPerson() {
    global $pdo;
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $pdo->prepare("INSERT INTO People (name, email, address, phone) 
                          VALUES (?, ?, ?, ?)");
    $success = $stmt->execute([
        $data['name'],
        $data['email'],
        $data['address'] ?: null,
        $data['phone'] ?: null
    ]);
    
    echo json_encode(['success' => $success, 'id' => $pdo->lastInsertId()]);
}

function updatePerson() {
    global $pdo;
    $personId = $_GET['person_id'];
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $pdo->prepare("UPDATE People SET 
                          name = ?,
                          email = ?,
                          address = ?,
                          phone = ?
                          WHERE id = ?");
    $success = $stmt->execute([
        $data['name'],
        $data['email'],
        $data['address'] ?: null,
        $data['phone'] ?: null,
        $personId
    ]);
    
    echo json_encode(['success' => $success]);
}

function deletePerson() {
    global $pdo;
    $personId = $_GET['person_id'];
    
    // First check if this person is assigned as a project manager
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM Project WHERE project_manager_id = ?");
    $stmt->execute([$personId]);
    $isManager = $stmt->fetchColumn() > 0;
    
    if ($isManager) {
        echo json_encode(['success' => false, 'message' => 'Cannot delete person assigned as project manager']);
        return;
    }
    
    $stmt = $pdo->prepare("DELETE FROM People WHERE id = ?");
    $success = $stmt->execute([$personId]);
    
    echo json_encode(['success' => $success]);
}
?>