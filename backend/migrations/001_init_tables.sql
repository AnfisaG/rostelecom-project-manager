-- Таблица пользователей
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'analyst', 'user')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица проектов
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    inn VARCHAR(12) NOT NULL,
    service VARCHAR(50) NOT NULL CHECK (service IN (
        'Интернет', 'Телефония', 'Инфобез', 
        'Цифровые сервисы', 'Облачные сервисы', 'Отраслевые решения'
    )),
    service_type VARCHAR(50) CHECK (service_type IN (
        'Традиционный бизнес', 'Кибербез', 'Новый телеком', 'Проектная деятельность'
    )),
    payment_type VARCHAR(50) CHECK (payment_type IN (
        'Инсталляции', 'Сервисная', 'Оборудование', 'Разовые', 'Интеграционные проекты'
    )),
    segment VARCHAR(50) CHECK (segment IN (
        'Крупный сегмент', 'Госсектор', 'Средний сегмент', 'Малые предприятия'
    )),
    assessment_type VARCHAR(20) CHECK (assessment_type IN (
        'ОЦЕНКА', 'ПКМ', 'ОТТОК', 'Delete', 'ДАШ_ПКМ'
    )),
    indicator VARCHAR(30) CHECK (indicator IN (
        'Снят', 'Новый', 'Перенос', 'Увеличен', 'Снижен', 
        'Принят в оценку', 'Исключен из оценки', 'Реализован'
    )),
    stage_id INTEGER NOT NULL DEFAULT 1,
    stage_name VARCHAR(100),
    probability INTEGER CHECK (probability >= 0 AND probability <= 100),
    manager VARCHAR(255) NOT NULL,
    description TEXT,
    total_revenue DECIMAL(15,2) DEFAULT 0,
    total_costs DECIMAL(15,2) DEFAULT 0,
    created_by VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица финансов
CREATE TABLE IF NOT EXISTS finances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    period VARCHAR(7) NOT NULL CHECK (period ~ '^\d{4}-\d{2}$'),
    revenue DECIMAL(15,2) DEFAULT 0 CHECK (revenue >= 0),
    costs DECIMAL(15,2) DEFAULT 0 CHECK (costs >= 0),
    cost_item VARCHAR(255),
    revenue_status VARCHAR(30) CHECK (revenue_status IN (
        'начислена', 'прогнозное начисление', 'начисление планируется'
    )),
    cost_status VARCHAR(30) CHECK (cost_status IN (
        'начислены', 'создан резерв', 'отражение планируется'
    )),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Индексы для ускорения поиска
CREATE INDEX IF NOT EXISTS idx_projects_service ON projects(service);
CREATE INDEX IF NOT EXISTS idx_projects_manager ON projects(manager);
CREATE INDEX IF NOT EXISTS idx_projects_stage ON projects(stage_id);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at);
CREATE INDEX IF NOT EXISTS idx_finances_project ON finances(project_id);
CREATE INDEX IF NOT EXISTS idx_finances_period ON finances(period);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Триггер для обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_finances_updated_at BEFORE UPDATE ON finances FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Создание тестовых данных
INSERT INTO users (email, password, name, role) VALUES 
('admin@rostelecom.ru', '$2a$12$LQv3c1yqBWVHxkd0L6kZrOa7TfH7A61qjJYfJ7uL8b5W8tL6t5W6K', 'Иван Петров', 'admin'),
('analyst@rostelecom.ru', '$2a$12$LQv3c1yqBWVHxkd0L6kZrOa7TfH7A61qjJYfJ7uL8b5W8tL6t5W6K', 'Светлана Петрова', 'analyst'),
('user@rostelecom.ru', '$2a$12$LQv3c1yqBWVHxkd0L6kZrOa7TfH7A61qjJYfJ7uL8b5W8tL6t5W6K', 'Алексей Сидоров', 'user')
ON CONFLICT (email) DO NOTHING;