// Global variables
let projects = [];
let tasks = [];
let resources = [];
let people = [];
let budgetChart = null;

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    loadDashboard();
    loadProjects();
    loadPeople();
    
    // Initialize chart
    const ctx = document.getElementById('budgetChart').getContext('2d');
    budgetChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: [],
            datasets: [{
                label: 'Plan Budget',
                data: [],
                backgroundColor: 'rgba(54, 162, 235, 0.5)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1
            }, {
                label: 'Actual Budget',
                data: [],
                backgroundColor: 'rgba(75, 192, 192, 0.5)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
});

// Navigation
function showSection(sectionId) {
    document.querySelectorAll('.content-section').forEach(section => {
        section.style.display = 'none';
    });
    document.getElementById(sectionId).style.display = 'block';
    
    // Update active nav link
    document.querySelectorAll('nav a').forEach(link => {
        link.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Load appropriate data
    if (sectionId === 'dashboard') {
        loadDashboard();
    } else if (sectionId === 'projects') {
        loadProjects();
    } else if (sectionId === 'tasks') {
        loadTasks();
    } else if (sectionId === 'resources') {
        loadResources();
    } else if (sectionId === 'people') {
        loadPeople();
    }
}

// Dashboard functions
function loadDashboard() {
    fetch('api.php?action=getDashboardStats')
        .then(response => response.json())
        .then(data => {
            document.getElementById('active-projects-count').textContent = data.activeProjects;
            document.getElementById('total-budget').textContent = '$' + data.totalBudget.toLocaleString();
            document.getElementById('tasks-completed').textContent = data.tasksCompleted + ' of ' + data.totalTasks;
            
            // Update chart
            budgetChart.data.labels = data.projectNames;
            budgetChart.data.datasets[0].data = data.planBudgets;
            budgetChart.data.datasets[1].data = data.actualBudgets;
            budgetChart.update();
        })
        .catch(error => console.error('Error loading dashboard:', error));
}

// Project functions
function loadProjects() {
    fetch('api.php?action=getProjects')
        .then(response => response.json())
        .then(data => {
            projects = data;
            const projectsList = document.getElementById('projects-list');
            projectsList.innerHTML = '';
            
            data.forEach(project => {
                const manager = people.find(p => p.id == project.project_manager_id) || {name: 'N/A'};
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${project.project_id}</td>
                    <td>${project.project_name}</td>
                    <td>${project.actual_start_date || project.plan_start_date || 'N/A'}</td>
                    <td>$${project.actual_budget || project.plan_budget || '0'}</td>
                    <td>${manager.name}</td>
                    <td class="actions">
                        <button class="edit-btn" onclick="editProject(${project.project_id})">Edit</button>
                        <button class="delete-btn" onclick="deleteProject(${project.project_id})">Delete</button>
                        <button class="view-btn" onclick="viewProjectTasks(${project.project_id})">Tasks</button>
                    </td>
                `;
                projectsList.appendChild(row);
            });
            
            // Also update project filter in tasks section
            updateProjectFilters();
        })
        .catch(error => console.error('Error loading projects:', error));
}

function showProjectForm() {
    document.getElementById('project-form').style.display = 'block';
    document.getElementById('projectForm').reset();
    document.getElementById('project_id').value = '';
    
    // Load people dropdown for project managers
    const managerSelect = document.getElementById('project_manager_id');
    managerSelect.innerHTML = '<option value="">Select Project Manager</option>';
    people.forEach(person => {
        const option = document.createElement('option');
        option.value = person.id;
        option.textContent = person.name;
        managerSelect.appendChild(option);
    });
}

function cancelProjectForm() {
    document.getElementById('project-form').style.display = 'none';
}

function saveProject() {
    const projectId = document.getElementById('project_id').value;
    const projectData = {
        project_name: document.getElementById('project_name').value,
        plan_start_date: document.getElementById('plan_start_date').value,
        actual_start_date: document.getElementById('actual_start_date').value,
        plan_budget: document.getElementById('plan_budget').value,
        actual_budget: document.getElementById('actual_budget').value,
        project_manager_id: document.getElementById('project_manager_id').value
    };
    
    const action = projectId ? 'updateProject' : 'addProject';
    const url = `api.php?action=${action}${projectId ? '&project_id=' + projectId : ''}`;
    
    fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(projectData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            loadProjects();
            cancelProjectForm();
            loadDashboard(); // Refresh dashboard stats
        } else {
            alert('Error saving project: ' + (data.message || 'Unknown error'));
        }
    })
    .catch(error => console.error('Error saving project:', error));
}

function editProject(projectId) {
    const project = projects.find(p => p.project_id == projectId);
    if (!project) return;
    
    document.getElementById('project_id').value = project.project_id;
    document.getElementById('project_name').value = project.project_name;
    document.getElementById('plan_start_date').value = project.plan_start_date || '';
    document.getElementById('actual_start_date').value = project.actual_start_date || '';
    document.getElementById('plan_budget').value = project.plan_budget || '';
    document.getElementById('actual_budget').value = project.actual_budget || '';
    document.getElementById('project_manager_id').value = project.project_manager_id || '';
    
    showProjectForm();
}

function deleteProject(projectId) {
    if (!confirm('Are you sure you want to delete this project and all its associated tasks and resources?')) return;
    
    fetch(`api.php?action=deleteProject&project_id=${projectId}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                loadProjects();
                loadDashboard(); // Refresh dashboard stats
            } else {
                alert('Error deleting project: ' + (data.message || 'Unknown error'));
            }
        })
        .catch(error => console.error('Error deleting project:', error));
}

function viewProjectTasks(projectId) {
    showSection('tasks');
    document.getElementById('project-filter').value = projectId;
    loadTasks();
}

// Task functions
function loadTasks() {
    const projectId = document.getElementById('project-filter').value;
    const url = projectId ? `api.php?action=getTasks&project_id=${projectId}` : 'api.php?action=getTasks';
    
    fetch(url)
        .then(response => response.json())
        .then(data => {
            tasks = data;
            const tasksList = document.getElementById('tasks-list');
            tasksList.innerHTML = '';
            
            data.forEach(task => {
                const project = projects.find(p => p.project_id == task.project_id) || {project_name: 'N/A'};
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${task.task_id}</td>
                    <td>${task.task_name}</td>
                    <td>${project.project_name}</td>
                    <td>${task.task_actual_start_date || task.task_plan_start_date || 'N/A'}</td>
                    <td>$${task.task_actual_budget || task.task_plan_budget || '0'}</td>
                    <td class="actions">
                        <button class="edit-btn" onclick="editTask(${task.task_id})">Edit</button>
                        <button class="delete-btn" onclick="deleteTask(${task.task_id})">Delete</button>
                        <button class="view-btn" onclick="viewTaskResources(${task.task_id})">Resources</button>
                    </td>
                `;
                tasksList.appendChild(row);
            });
            
            // Also update task filter in resources section
            updateTaskFilters();
        })
        .catch(error => console.error('Error loading tasks:', error));
}

function showTaskForm() {
    document.getElementById('task-form').style.display = 'block';
    document.getElementById('taskForm').reset();
    document.getElementById('task_id').value = '';
    
    // Load projects dropdown
    const projectSelect = document.getElementById('task_project_id');
    projectSelect.innerHTML = '<option value="">Select Project</option>';
    projects.forEach(project => {
        const option = document.createElement('option');
        option.value = project.project_id;
        option.textContent = project.project_name;
        projectSelect.appendChild(option);
    });
}

function cancelTaskForm() {
    document.getElementById('task-form').style.display = 'none';
}

function saveTask() {
    const taskId = document.getElementById('task_id').value;
    const taskData = {
        project_id: document.getElementById('task_project_id').value,
        task_name: document.getElementById('task_name').value,
        task_plan_start_date: document.getElementById('task_plan_start_date').value,
        task_actual_start_date: document.getElementById('task_actual_start_date').value,
        task_plan_budget: document.getElementById('task_plan_budget').value,
        task_actual_budget: document.getElementById('task_actual_budget').value
    };
    
    const action = taskId ? 'updateTask' : 'addTask';
    const url = `api.php?action=${action}${taskId ? '&task_id=' + taskId : ''}`;
    
    fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            loadTasks();
            cancelTaskForm();
            loadDashboard(); // Refresh dashboard stats
        } else {
            alert('Error saving task: ' + (data.message || 'Unknown error'));
        }
    })
    .catch(error => console.error('Error saving task:', error));
}

function editTask(taskId) {
    const task = tasks.find(t => t.task_id == taskId);
    if (!task) return;
    
    document.getElementById('task_id').value = task.task_id;
    document.getElementById('task_project_id').value = task.project_id;
    document.getElementById('task_name').value = task.task_name;
    document.getElementById('task_plan_start_date').value = task.task_plan_start_date || '';
    document.getElementById('task_actual_start_date').value = task.task_actual_start_date || '';
    document.getElementById('task_plan_budget').value = task.task_plan_budget || '';
    document.getElementById('task_actual_budget').value = task.task_actual_budget || '';
    
    showTaskForm();
}

function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task and all its associated resources?')) return;
    
    fetch(`api.php?action=deleteTask&task_id=${taskId}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                loadTasks();
                loadDashboard(); // Refresh dashboard stats
            } else {
                alert('Error deleting task: ' + (data.message || 'Unknown error'));
            }
        })
        .catch(error => console.error('Error deleting task:', error));
}

function viewTaskResources(taskId) {
    showSection('resources');
    document.getElementById('task-filter').value = taskId;
    loadResources();
}

// Resource functions
function loadResources() {
    const taskId = document.getElementById('task-filter').value;
    const url = taskId ? `api.php?action=getResources&task_id=${taskId}` : 'api.php?action=getResources';
    
    fetch(url)
        .then(response => response.json())
        .then(data => {
            resources = data;
            const resourcesList = document.getElementById('resources-list');
            resourcesList.innerHTML = '';
            
            data.forEach(resource => {
                const task = tasks.find(t => t.task_id == resource.task_id) || {task_name: 'N/A'};
                const project = projects.find(p => p.project_id == (task.project_id || 0)) || {project_name: 'N/A'};
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${resource.resource_id}</td>
                    <td>${resource.resource_title}</td>
                    <td>${task.task_name}</td>
                    <td>${project.project_name}</td>
                    <td>${resource.quantity}</td>
                    <td class="actions">
                        <button class="edit-btn" onclick="editResource(${resource.resource_id})">Edit</button>
                        <button class="delete-btn" onclick="deleteResource(${resource.resource_id})">Delete</button>
                    </td>
                `;
                resourcesList.appendChild(row);
            });
        })
        .catch(error => console.error('Error loading resources:', error));
}

function showResourceForm() {
    document.getElementById('resource-form').style.display = 'block';
    document.getElementById('resourceForm').reset();
    document.getElementById('resource_id').value = '';
    
    // Load tasks dropdown
    const taskSelect = document.getElementById('resource_task_id');
    taskSelect.innerHTML = '<option value="">Select Task</option>';
    tasks.forEach(task => {
        const project = projects.find(p => p.project_id == task.project_id) || {project_name: 'N/A'};
        const option = document.createElement('option');
        option.value = task.task_id;
        option.textContent = `${task.task_name} (${project.project_name})`;
        taskSelect.appendChild(option);
    });
}

function cancelResourceForm() {
    document.getElementById('resource-form').style.display = 'none';
}

function saveResource() {
    const resourceId = document.getElementById('resource_id').value;
    const resourceData = {
        task_id: document.getElementById('resource_task_id').value,
        resource_title: document.getElementById('resource_title').value,
        quantity: document.getElementById('quantity').value
    };
    
    const action = resourceId ? 'updateResource' : 'addResource';
    const url = `api.php?action=${action}${resourceId ? '&resource_id=' + resourceId : ''}`;
    
    fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(resourceData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            loadResources();
            cancelResourceForm();
        } else {
            alert('Error saving resource: ' + (data.message || 'Unknown error'));
        }
    })
    .catch(error => console.error('Error saving resource:', error));
}

function editResource(resourceId) {
    const resource = resources.find(r => r.resource_id == resourceId);
    if (!resource) return;
    
    document.getElementById('resource_id').value = resource.resource_id;
    document.getElementById('resource_task_id').value = resource.task_id;
    document.getElementById('resource_title').value = resource.resource_title;
    document.getElementById('quantity').value = resource.quantity;
    
    showResourceForm();
}

function deleteResource(resourceId) {
    if (!confirm('Are you sure you want to delete this resource?')) return;
    
    fetch(`api.php?action=deleteResource&resource_id=${resourceId}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                loadResources();
            } else {
                alert('Error deleting resource: ' + (data.message || 'Unknown error'));
            }
        })
        .catch(error => console.error('Error deleting resource:', error));
}

// People functions
function loadPeople() {
    fetch('api.php?action=getPeople')
        .then(response => response.json())
        .then(data => {
            people = data;
            const peopleList = document.getElementById('people-list');
            peopleList.innerHTML = '';
            
            data.forEach(person => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${person.id}</td>
                    <td>${person.name}</td>
                    <td>${person.email}</td>
                    <td>${person.phone || 'N/A'}</td>
                    <td class="actions">
                        <button class="edit-btn" onclick="editPerson(${person.id})">Edit</button>
                        <button class="delete-btn" onclick="deletePerson(${person.id})">Delete</button>
                    </td>
                `;
                peopleList.appendChild(row);
            });
            
            // Also update project manager dropdown in project form
            updateProjectManagerDropdown();
        })
        .catch(error => console.error('Error loading people:', error));
}

function showPersonForm() {
    document.getElementById('person-form').style.display = 'block';
    document.getElementById('personForm').reset();
    document.getElementById('person_id').value = '';
}

function cancelPersonForm() {
    document.getElementById('person-form').style.display = 'none';
}

function savePerson() {
    const personId = document.getElementById('person_id').value;
    const personData = {
        name: document.getElementById('person_name').value,
        email: document.getElementById('email').value,
        address: document.getElementById('address').value,
        phone: document.getElementById('phone').value
    };
    
    const action = personId ? 'updatePerson' : 'addPerson';
    const url = `api.php?action=${action}${personId ? '&person_id=' + personId : ''}`;
    
    fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(personData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            loadPeople();
            cancelPersonForm();
        } else {
            alert('Error saving person: ' + (data.message || 'Unknown error'));
        }
    })
    .catch(error => console.error('Error saving person:', error));
}

function editPerson(personId) {
    const person = people.find(p => p.id == personId);
    if (!person) return;
    
    document.getElementById('person_id').value = person.id;
    document.getElementById('person_name').value = person.name;
    document.getElementById('email').value = person.email;
    document.getElementById('address').value = person.address || '';
    document.getElementById('phone').value = person.phone || '';
    
    showPersonForm();
}

function deletePerson(personId) {
    if (!confirm('Are you sure you want to delete this person?')) return;
    
    fetch(`api.php?action=deletePerson&person_id=${personId}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                loadPeople();
            } else {
                alert('Error deleting person: ' + (data.message || 'Unknown error'));
            }
        })
        .catch(error => console.error('Error deleting person:', error));
}

// Helper functions
function updateProjectFilters() {
    const projectFilter = document.getElementById('project-filter');
    const taskProjectSelect = document.getElementById('task_project_id');
    
    // Clear existing options
    projectFilter.innerHTML = '<option value="">All Projects</option>';
    if (taskProjectSelect) {
        taskProjectSelect.innerHTML = '<option value="">Select Project</option>';
    }
    
    // Add projects to both dropdowns
    projects.forEach(project => {
        const option1 = document.createElement('option');
        option1.value = project.project_id;
        option1.textContent = project.project_name;
        projectFilter.appendChild(option1);
        
        if (taskProjectSelect) {
            const option2 = document.createElement('option');
            option2.value = project.project_id;
            option2.textContent = project.project_name;
            taskProjectSelect.appendChild(option2);
        }
    });
}

function updateTaskFilters() {
    const taskFilter = document.getElementById('task-filter');
    const resourceTaskSelect = document.getElementById('resource_task_id');
    
    // Clear existing options
    taskFilter.innerHTML = '<option value="">All Tasks</option>';
    if (resourceTaskSelect) {
        resourceTaskSelect.innerHTML = '<option value="">Select Task</option>';
    }
    
    // Add tasks to both dropdowns
    tasks.forEach(task => {
        const project = projects.find(p => p.project_id == task.project_id) || {project_name: 'N/A'};
        
        const option1 = document.createElement('option');
        option1.value = task.task_id;
        option1.textContent = `${task.task_name} (${project.project_name})`;
        taskFilter.appendChild(option1);
        
        if (resourceTaskSelect) {
            const option2 = document.createElement('option');
            option2.value = task.task_id;
            option2.textContent = `${task.task_name} (${project.project_name})`;
            resourceTaskSelect.appendChild(option2);
        }
    });
}

function updateProjectManagerDropdown() {
    const managerSelect = document.getElementById('project_manager_id');
    if (!managerSelect) return;
    
    managerSelect.innerHTML = '<option value="">Select Project Manager</option>';
    people.forEach(person => {
        const option = document.createElement('option');
        option.value = person.id;
        option.textContent = person.name;
        managerSelect.appendChild(option);
    });
}