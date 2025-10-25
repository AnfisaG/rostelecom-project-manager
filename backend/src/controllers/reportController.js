import { Project, Finance } from '../models/index.js';
import { Sequelize } from 'sequelize';

// Генерация отчета
export const generateReport = async (req, res) => {
  try {
    const { 
      reportType = 'financial', 
      period, 
      service, 
      manager, 
      stage,
      startDate,
      endDate
    } = req.body;

    // Базовые условия фильтрации
    const where = {};
    const financeWhere = {};

    if (service) where.service = service;
    if (manager) where.manager = manager;
    if (stage) where.stage_id = parseInt(stage);

    // Фильтрация по периоду
    if (period) {
      financeWhere.period = period;
    }

    if (startDate && endDate) {
      financeWhere.period = {
        [Sequelize.Op.between]: [startDate, endDate]
      };
    }

    // Получаем проекты с финансами
    const projects = await Project.findAll({
      where,
      include: [{
        model: Finance,
        as: 'finances',
        where: financeWhere,
        required: false
      }],
      order: [['created_at', 'DESC']]
    });

    // Расчет статистики
    const summary = {
      totalProjects: projects.length,
      totalRevenue: 0,
      totalCosts: 0,
      totalProfit: 0
    };

    const byService = {};
    const byManager = {};
    const byStage = {};

    projects.forEach(project => {
      const projectRevenue = project.finances.reduce((sum, finance) => sum + parseFloat(finance.revenue), 0);
      const projectCosts = project.finances.reduce((sum, finance) => sum + parseFloat(finance.costs), 0);
      const projectProfit = projectRevenue - projectCosts;

      summary.totalRevenue += projectRevenue;
      summary.totalCosts += projectCosts;
      summary.totalProfit += projectProfit;

      // Статистика по услугам
      if (!byService[project.service]) {
        byService[project.service] = { count: 0, revenue: 0, costs: 0, profit: 0 };
      }
      byService[project.service].count++;
      byService[project.service].revenue += projectRevenue;
      byService[project.service].costs += projectCosts;
      byService[project.service].profit += projectProfit;

      // Статистика по менеджерам
      if (!byManager[project.manager]) {
        byManager[project.manager] = { count: 0, revenue: 0, costs: 0, profit: 0 };
      }
      byManager[project.manager].count++;
      byManager[project.manager].revenue += projectRevenue;
      byManager[project.manager].costs += projectCosts;
      byManager[project.manager].profit += projectProfit;

      // Статистика по стадиям
      const stageKey = `${project.stage_id}. ${project.stage_name}`;
      if (!byStage[stageKey]) {
        byStage[stageKey] = { count: 0, revenue: 0, costs: 0, profit: 0 };
      }
      byStage[stageKey].count++;
      byStage[stageKey].revenue += projectRevenue;
      byStage[stageKey].costs += projectCosts;
      byStage[stageKey].profit += projectProfit;
    });

    // Форматируем данные для отчета
    const reportData = projects.map(project => ({
      id: project.id,
      name: project.name,
      manager: project.manager,
      service: project.service,
      stage: project.stage_name,
      revenue: project.finances.reduce((sum, finance) => sum + parseFloat(finance.revenue), 0),
      costs: project.finances.reduce((sum, finance) => sum + parseFloat(finance.costs), 0),
      profit: project.finances.reduce((sum, finance) => sum + parseFloat(finance.revenue - finance.costs), 0),
      probability: project.probability,
      created_at: project.created_at
    }));

    res.json({
      success: true,
      data: {
        summary,
        byService,
        byManager,
        byStage,
        projects: reportData,
        generated_at: new Date().toISOString(),
        filters: {
          reportType,
          period,
          service,
          manager,
          stage
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при генерации отчета',
      message: error.message
    });
  }
};

// Дашборд статистики
export const getDashboardStats = async (req, res) => {
  try {
    console.log('📊 Запрос дашборда получен');
    
    // ПРОСТЫЕ ДАННЫЕ без запросов к базе
    const mockData = {
      summary: {
        totalProjects: 3,
        totalRevenue: 7500000,
        totalCosts: 3000000,
        totalProfit: 4500000
      },
      projectsByStage: [
        { stage: '1. Лид', count: 1, revenue: 1800000 },
        { stage: '2. Проработка лида', count: 1, revenue: 1800000 },
        { stage: '3. КП', count: 1, revenue: 2500000 }
      ],
      managerStats: [
        { manager: 'Иванов Иван', projects: 1, revenue: 2500000 },
        { manager: 'Петрова Светлана', projects: 1, revenue: 1800000 },
        { manager: 'Сидоров Алексей', projects: 1, revenue: 3200000 }
      ],
      recentProjects: [
        { id: '1', name: 'Разработка CRM системы', manager: 'Иванов Иван', stage: '3. КП', revenue: 2500000, progress: 30 },
        { id: '2', name: 'Внедрение BI платформы', manager: 'Петрова Светлана', stage: '2. Проработка лида', revenue: 1800000, progress: 10 },
        { id: '3', name: 'Миграция в облако', manager: 'Сидоров Алексей', stage: '9. Реализация', revenue: 3200000, progress: 90 }
      ]
    };

    res.json({
      success: true,
      data: mockData
    });
  } catch (error) {
    console.error('❌ Ошибка дашборда:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка при получении статистики дашборда',
      message: error.message
    });
  }
};