-- SkillSphere Complete PostgreSQL Schema (Steps 1–4)
CREATE TABLE IF NOT EXISTS students (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    college VARCHAR(160) NOT NULL,
    branch VARCHAR(120) NOT NULL,
    academic_year VARCHAR(40),
    bio TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS student_skills (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    skill_name VARCHAR(80) NOT NULL,
    proficiency VARCHAR(20) NOT NULL CHECK (
        proficiency IN ('Exploring', 'Beginner', 'Intermediate', 'Advanced', 'Expert')
    ),
    UNIQUE(student_id, skill_name)
);

CREATE TABLE IF NOT EXISTS student_languages (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    language_name VARCHAR(60) NOT NULL,
    proficiency VARCHAR(30) NOT NULL,
    UNIQUE(student_id, language_name)
);

CREATE TABLE IF NOT EXISTS student_interests (
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    interest VARCHAR(80) NOT NULL,
    UNIQUE(student_id, interest)
);

CREATE TABLE IF NOT EXISTS student_projects (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    title VARCHAR(140) NOT NULL,
    tech_stack VARCHAR(200),
    description TEXT
);

CREATE TABLE IF NOT EXISTS connections (
    id BIGSERIAL PRIMARY KEY,
    requester_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    recipient_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL CHECK (status IN ('PENDING', 'ACCEPTED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(requester_id, recipient_id)
);

CREATE TABLE IF NOT EXISTS events (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(180) NOT NULL,
    category VARCHAR(40) NOT NULL,
    organizer_id BIGINT REFERENCES students(id) ON DELETE SET NULL,
    organizer_name VARCHAR(160) NOT NULL,
    event_date VARCHAR(80) NOT NULL,
    mode VARCHAR(60) DEFAULT 'Online',
    prize VARCHAR(120),
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS event_tags (
    event_id BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    tag VARCHAR(60) NOT NULL,
    UNIQUE(event_id, tag)
);

CREATE TABLE IF NOT EXISTS event_registrations (
    id BIGSERIAL PRIMARY KEY,
    event_id BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    registered_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(event_id, student_id)
);

CREATE TABLE IF NOT EXISTS teams (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    event_name VARCHAR(180),
    lead_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    max_members INT NOT NULL DEFAULT 4,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS team_roles (
    team_id BIGINT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    role_name VARCHAR(80) NOT NULL,
    UNIQUE(team_id, role_name)
);

CREATE TABLE IF NOT EXISTS team_skills (
    team_id BIGINT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    skill_name VARCHAR(80) NOT NULL,
    UNIQUE(team_id, skill_name)
);

CREATE TABLE IF NOT EXISTS team_applications (
    id BIGSERIAL PRIMARY KEY,
    team_id BIGINT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(team_id, student_id)
);

CREATE TABLE IF NOT EXISTS projects (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(160) NOT NULL,
    author_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    stage VARCHAR(40) NOT NULL DEFAULT 'Idea / Recruiting',
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS project_stack (
    project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    tech VARCHAR(60) NOT NULL,
    UNIQUE(project_id, tech)
);

CREATE TABLE IF NOT EXISTS project_stars (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    UNIQUE(project_id, student_id)
);

CREATE TABLE IF NOT EXISTS project_collaborators (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    UNIQUE(project_id, student_id)
);

CREATE TABLE IF NOT EXISTS communities (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) UNIQUE NOT NULL,
    category VARCHAR(60) NOT NULL,
    description TEXT,
    created_by BIGINT REFERENCES students(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS community_members (
    id BIGSERIAL PRIMARY KEY,
    community_id BIGINT NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    UNIQUE(community_id, student_id)
);

CREATE TABLE IF NOT EXISTS community_posts (
    id BIGSERIAL PRIMARY KEY,
    community_id BIGINT NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
    author_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS messages (
    id BIGSERIAL PRIMARY KEY,
    sender_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    recipient_id BIGINT REFERENCES students(id) ON DELETE CASCADE,
    team_id BIGINT REFERENCES teams(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    sent_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_connections_pair ON connections (LEAST(requester_id, recipient_id), GREATEST(requester_id, recipient_id));

CREATE TABLE IF NOT EXISTS project_tasks (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR(160) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'TODO' CHECK (status IN ('TODO', 'IN_PROGRESS', 'DONE')),
    assignee_name VARCHAR(120),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
