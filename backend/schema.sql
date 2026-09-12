CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_name VARCHAR(150) NOT NULL,
    description TEXT,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (created_by)
        REFERENCES users(id)
);


CREATE TABLE sheets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    sheet_name VARCHAR(150) NOT NULL,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (project_id, sheet_name),

    FOREIGN KEY (project_id)
        REFERENCES projects(id),

    FOREIGN KEY (created_by)
        REFERENCES users(id)
);


CREATE TABLE upload_links (
    id INT AUTO_INCREMENT PRIMARY KEY,

    project_id INT NOT NULL,
    sheet_id INT NOT NULL,

    token VARCHAR(255) NOT NULL UNIQUE,

    created_by INT NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    expires_at TIMESTAMP NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (project_id)
        REFERENCES projects(id),

    FOREIGN KEY (sheet_id)
        REFERENCES sheets(id),

    FOREIGN KEY (created_by)
        REFERENCES users(id)
);


CREATE TABLE certificates (
    id INT AUTO_INCREMENT PRIMARY KEY,

    project_id INT NOT NULL,
    sheet_id INT NOT NULL,
    upload_link_id INT NULL,

    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,

    certificate_type VARCHAR(100),

    uploaded_by INT NOT NULL,

    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    student_name VARCHAR(255),
    course_name VARCHAR(255),
    score VARCHAR(50),
    certificate_date VARCHAR(100),
    roll_number VARCHAR(100),

    processing_status VARCHAR(20) NOT NULL DEFAULT 'processed',
    processing_error TEXT,

    FOREIGN KEY (project_id)
        REFERENCES projects(id),

    FOREIGN KEY (sheet_id)
        REFERENCES sheets(id),

    FOREIGN KEY (upload_link_id)
        REFERENCES upload_links(id)
        ON DELETE SET NULL,

    FOREIGN KEY (uploaded_by)
        REFERENCES users(id)
);