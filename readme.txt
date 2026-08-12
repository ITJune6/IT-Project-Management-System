IT Project Management System

A web-based IT Project Management System designed to support project planning, task management, resource management, people management, and project performance monitoring.

The system provides a centralized interface for managing project information, tracking planned and actual budgets, organizing tasks and resources, and viewing project statistics through a dashboard.

Features

Dashboard

* View the number of active projects.
* View the total project budget.
* Track completed tasks compared with total tasks.
* Compare planned and actual project budgets using a bar chart.

Project Management

* Create new projects.
* Edit existing projects.
* Delete projects.
* Assign a project manager.
* Record planned and actual start dates.
* Record planned and actual budgets.
* View tasks associated with a project.

Task Management

* Create and edit project tasks.
* Assign tasks to projects.
* Record planned and actual start dates.
* Record planned and actual budgets.
* Filter tasks by project.
* View resources associated with a task.

Resource Management

* Add and edit resources.
* Associate resources with tasks.
* Record resource quantities.
* Filter resources by task.
* Delete resources.

People Management

* Add and edit people.
* Store names, email addresses, addresses, and phone numbers.
* Assign people as project managers.
* Prevent deletion of a person who is currently assigned as a project manager.

Technologies

* HTML5 — Page structure
* CSS3 — Styling and layout
* JavaScript — Dynamic interaction and API communication
* PHP — Backend and API
* MySQL — Database
* Chart.js — Dashboard budget visualization

System Structure

IT-Project-Management-System/
│
├── index.html
├── styles.css
├── script.js
├── api.php
├── db.php
├── db.sql
├── report.pdf
└── README.md

Database

The application uses a MySQL database named:

it_project_management

The backend connects to the database through db.php using PDO.

The system manages the following main entities:

* Project
* Task
* Resources
* People

The API provides CRUD operations for these entities, including creating, retrieving, updating, and deleting records.

API

The backend is implemented in api.php and exposes actions for:

Dashboard
├── getDashboardStats

Projects
├── getProjects
├── addProject
├── updateProject
└── deleteProject

Tasks
├── getTasks
├── addTask
├── updateTask
└── deleteTask

Resources
├── getResources
├── addResource
├── updateResource
└── deleteResource

People
├── getPeople
├── addPerson
├── updatePerson
└── deletePerson

The frontend communicates with these PHP endpoints using JavaScript fetch() requests.

How to Run

Requirements

* PHP
* MySQL
* A local web server such as XAMPP
* A modern web browser

Setup

1. Clone or download the repository.

2. Place the project folder inside your local web server directory, for example:

xampp/htdocs/

3. Create a MySQL database named:

it_project_management

4. Import db.sql into the database.

5. Check the database configuration in:

db.php

The default configuration expects a local MySQL server with:

Host: localhost
Database: it_project_management
Username: root
Password: empty

6. Start Apache and MySQL from XAMPP.

7. Open the project in your browser:

http://localhost/IT-Project-Management-System/

Interface

The system contains the following main interfaces:

* Dashboard
* Projects
* Tasks
* Resources
* People

These interfaces are also documented in the accompanying project report.

Project Objective

The project aims to provide an integrated system for:

* Project planning and execution
* Cost and schedule tracking
* Human and material resource management
* Project performance monitoring and reporting

Academic Project

This project was developed as an academic project.

Project Documentation

The repository includes report.pdf, which contains the project introduction, technologies, system functions, ERD, and interface documentation.

Project: IT Project Management System
Type: Academic Project
Backend: PHP
Database: MySQL
Frontend: HTML, CSS, JavaScript
