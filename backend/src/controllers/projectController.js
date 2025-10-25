import { Project, Finance } from '../models/index.js';
import { STAGES, MANAGERS } from '../utils/constants.js';

// Получить все проекты
export const getProjects = async (req, res) => {
  try {
    const { stage, manager, service, page = 1, limit = 10 } = req.query;
    
    const where = {};
    if (stage) where.stage_id = parseInt(stage);
    if (manager) where.manager = manager;
    if (service) where.service = service;

    const offset = (page - 1) * limit;

    const projects = await Project.findAndCountAll({
      where,
      include: [{
        model: Finance,
        as: 'finances'
      }],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      data: projects.rows,
      total: projects.count,
      page: parseInt(page),
      totalPages: Math.ceil(projects.count / limit)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при получении проектов',
      message: error.message
    });
  }
};

// Получить проект по ID
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [{
        model: Finance,
        as: 'finances'
      }]
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Проект не найден'
      });
    }

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при получении проекта',
      message: error.message
    });
  }
};

// Создать новый проект
export const createProject = async (req, res) => {
  try {
    const {
      name, inn, service, service_type, payment_type, segment,
      assessment_type, indicator, stage_id, manager, description, finances = []
    } = req.body;

    const project = await Project.create({
      name,
      inn,
      service,
      service_type,
      payment_type,
      segment,
      assessment_type,
      indicator,
      stage_id,
      manager,
      description,
      created_by: req.user?.id || 'system'
    });

    // Создаем финансовые записи если они есть
    if (finances.length > 0) {
      const financeRecords = finances.map(finance => ({
        ...finance,
        project_id: project.id
      }));
      await Finance.bulkCreate(financeRecords);
    }

    // Получаем проект с финансами
    const createdProject = await Project.findByPk(project.id, {
      include: [{
        model: Finance,
        as: 'finances'
      }]
    });

    res.status(201).json({
      success: true,
      data: createdProject,
      message: 'Проект успешно создан'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: 'Ошибка при создании проекта',
      message: error.message
    });
  }
};

// Обновить проект
export const updateProject = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Проект не найден'
      });
    }

    await project.update(req.body);

    const updatedProject = await Project.findByPk(project.id, {
      include: [{
        model: Finance,
        as: 'finances'
      }]
    });

    res.json({
      success: true,
      data: updatedProject,
      message: 'Проект успешно обновлен'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: 'Ошибка при обновлении проекта',
      message: error.message
    });
  }
};

// Удалить проект
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Проект не найден'
      });
    }

    await project.destroy();

    res.json({
      success: true,
      message: 'Проект успешно удален'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при удалении проекта',
      message: error.message
    });
  }
};

// Получить справочные данные
export const getReferenceData = async (req, res) => {
  try {
    const referenceData = {
      services: ['Интернет', 'Телефония', 'Инфобез', 'Цифровые сервисы', 'Облачные сервисы', 'Отраслевые решения'],
      service_types: ['Традиционный бизнес', 'Кибербез', 'Новый телеком', 'Проектная деятельность'],
      payment_types: ['Инсталляции', 'Сервисная', 'Оборудование', 'Разовые', 'Интеграционные проекты'],
      segments: ['Крупный сегмент', 'Госсектор', 'Средний сегмент', 'Малые предприятия'],
      assessment_types: ['ОЦЕНКА', 'ПКМ', 'ОТТОК', 'Delete', 'ДАШ_ПКМ'],
      indicators: ['Снят', 'Новый', 'Перенос', 'Увеличен', 'Снижен', 'Принят в оценку', 'Исключен из оценки', 'Реализован'],
      stages: [
        { id: 1, name: '1. Лид', probability: 10 },
        { id: 2, name: '2. Проработка лида', probability: 10 },
        { id: 3, name: '3. КП', probability: 30 },
        { id: 4, name: '4. Пилот', probability: 40 },
        { id: 5, name: '5. Выделение финансирования', probability: 40 },
        { id: 6, name: '6. Закупка/торги', probability: 50 },
        { id: 7, name: '7. Заключение Д Д', probability: 70 },
        { id: 8, name: '8. Заключение РД', probability: 80 },
        { id: 9, name: '9. Реализация', probability: 90 },
        { id: 10, name: '10. Успех', probability: 100 }
      ],
      cost_items: [
        { name: 'Продажа товаров', type: 'Прямые' },
        { name: 'Прочие прямые', type: 'Прямые' },
        { name: 'Субподряд', type: 'Коммерческие' },
        { name: 'Аренда каналов', type: 'Прямые' },
        { name: 'ГПХ', type: 'Коммерческие' },
        { name: 'СВ по ГПХ', type: 'Коммерческие' },
        { name: 'ПиПТ', type: 'Прямые' },
        { name: 'Контент', type: 'Прямые' },
        { name: 'Доставка счетов', type: 'Прямые' },
        { name: 'Реклама', type: 'Коммерческие' },
        { name: 'Комиссионные', type: 'Коммерческие' },
        { name: 'РУО', type: 'Прямые' },
        { name: 'РСД', type: 'РСД' },
        { name: 'Штрафы', type: 'Штрафы' }
      ],
      revenue_statuses: ['начислена', 'прогнозное начисление', 'начисление планируется'],
      cost_statuses: ['начислены', 'создан резерв', 'отражение планируется'],
      managers: ['Иванов Иван', 'Петрова Светлана', 'Сидоров Алексей', 'Козлова Мария', 'Смирнов Дмитрий']
    };

    res.json({
      success: true,
      data: referenceData
    });
  } catch (error) {
    console.error('Ошибка при получении справочных данных:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка при получении справочных данных',
      message: error.message
    });
  }
};