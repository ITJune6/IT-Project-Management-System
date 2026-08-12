CREATE DATABASE it_project_management;

USE it_project_management;

CREATE TABLE People (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    address TEXT,
    phone VARCHAR(20)
);

CREATE TABLE Project (
    project_id INT AUTO_INCREMENT PRIMARY KEY,
    project_name VARCHAR(100) NOT NULL,
    plan_start_date DATE,
    actual_start_date DATE,
    plan_budget DECIMAL(10,2),
    actual_budget DECIMAL(10,2),
    project_manager_id INT,
    FOREIGN KEY (project_manager_id) REFERENCES People(id)
);

CREATE TABLE Task (
    task_id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    task_name VARCHAR(100) NOT NULL,
    task_plan_start_date DATE,
    task_actual_start_date DATE,
    task_plan_budget DECIMAL(10,2),
    task_actual_budget DECIMAL(10,2),
    FOREIGN KEY (project_id) REFERENCES Project(project_id)
);

CREATE TABLE Resources (
    resource_id INT AUTO_INCREMENT PRIMARY KEY,
    task_id INT NOT NULL,
    resource_title VARCHAR(100) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    FOREIGN KEY (task_id) REFERENCES Task(task_id)
);