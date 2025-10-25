import ExcelJS from 'exceljs';
import { Project, Finance } from '../models/index.js';

// Экспорт отчетов в Excel
export const exportToExcel = async (req, res) => {
  try {
    const { reportType, period, service, manager, stage } = req.body;
    
    // Получаем данные для экспорта
    const where = {};
    if (service) where.service = service;
    if (manager) where.manager = manager;
    if (stage) where.stage_id = parseInt(stage);

    const projects = await Project.findAll({
      where,
      include: [{
        model: Finance,
        as: 'finances'
      }],
      order: [['created_at', 'DESC']]
    });

    // Создаем Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Отчет по проектам');

    // Заголовки столбцов
    worksheet.columns = [
      { header: 'Название проекта', key: 'name', width: 30 },
      { header: 'ИНН', key: 'inn', width: 15 },
      { header: 'Услуга', key: 'service', width: 20 },
      { header: 'Менеджер', key: 'manager', width: 20 },
      { header: 'Стадия', key: 'stage', width: 25 },
      { header: 'Вероятность (%)', key: 'probability', width: 15 },
      { header: 'Выручка (руб)', key: 'revenue', width: 15 },
      { header: 'Затраты (руб)', key: 'costs', width: 15 },
      { header: 'Прибыль (руб)', key: 'profit', width: 15 },
      { header: 'Дата создания', key: 'created_at', width: 15 }
    ];

    // Стиль для заголовков
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '1e5ba6' }
    };

    // Добавляем данные
    projects.forEach(project => {
      const totalRevenue = project.finances.reduce((sum, finance) => sum + parseFloat(finance.revenue), 0);
      const totalCosts = project.finances.reduce((sum, finance) => sum + parseFloat(finance.costs), 0);
      const totalProfit = totalRevenue - totalCosts;

      worksheet.addRow({
        name: project.name,
        inn: project.inn,
        service: project.service,
        manager: project.manager,
        stage: project.stage_name,
        probability: project.probability,
        revenue: totalRevenue,
        costs: totalCosts,
        profit: totalProfit,
        created_at: new Date(project.created_at).toLocaleDateString('ru-RU')
      });
    });

    // Добавляем итоги
    const totalRevenue = projects.reduce((sum, project) => {
      return sum + project.finances.reduce((projectSum, finance) => projectSum + parseFloat(finance.revenue), 0);
    }, 0);

    const totalCosts = projects.reduce((sum, project) => {
      return sum + project.finances.reduce((projectSum, finance) => projectSum + parseFloat(finance.costs), 0);
    }, 0);

    const totalProfit = totalRevenue - totalCosts;

    worksheet.addRow({});
    worksheet.addRow({
      name: 'ИТОГО:',
      revenue: totalRevenue,
      costs: totalCosts,
      profit: totalProfit
    });

    // Стиль для итоговой строки
    const lastRow = worksheet.lastRow;
    lastRow.font = { bold: true };
    lastRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'F0F0F0' }
    };

    // Устанавливаем заголовки для скачивания
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=report-${new Date().toISOString().split('T')[0]}.xlsx`);

    // Отправляем файл
    await workbook.xlsx.write(res);
    res.end();

  } catch (error) {
    console.error('Ошибка при экспорте в Excel:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка при экспорте в Excel',
      message: error.message
    });
  }
};

// Экспорт дашборда в Excel
export const exportDashboardToExcel = async (req, res) => {
  try {
    const workbook = new ExcelJS.Workbook();
    
    // Лист с проектами
    const projectsSheet = workbook.addWorksheet('Проекты');
    
    // Получаем все проекты
    const projects = await Project.findAll({
      include: [{
        model: Finance,
        as: 'finances'
      }],
      order: [['created_at', 'DESC']]
    });

    // Заголовки для проектов
    projectsSheet.columns = [
      { header: 'ID', key: 'id', width: 10 },
      { header: 'Название', key: 'name', width: 30 },
      { header: 'ИНН', key: 'inn', width: 15 },
      { header: 'Услуга', key: 'service', width: 20 },
      { header: 'Менеджер', key: 'manager', width: 20 },
      { header: 'Стадия', key: 'stage_name', width: 25 },
      { header: 'Вероятность', key: 'probability', width: 15 },
      { header: 'Выручка', key: 'revenue', width: 15 },
      { header: 'Затраты', key: 'costs', width: 15 },
      { header: 'Прибыль', key: 'profit', width: 15 }
    ];

    // Данные проектов
    projects.forEach(project => {
      const revenue = project.finances.reduce((sum, f) => sum + parseFloat(f.revenue), 0);
      const costs = project.finances.reduce((sum, f) => sum + parseFloat(f.costs), 0);
      const profit = revenue - costs;

      projectsSheet.addRow({
        id: project.id.substring(0, 8),
        name: project.name,
        inn: project.inn,
        service: project.service,
        manager: project.manager,
        stage_name: project.stage_name,
        probability: project.probability,
        revenue: revenue,
        costs: costs,
        profit: profit
      });
    });

    // Лист со статистикой
    const statsSheet = workbook.addWorksheet('Статистика');
    
    // Статистика по услугам
    const serviceStats = await Project.findAll({
      attributes: [
        'service',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
        [Sequelize.fn('SUM', Sequelize.literal('COALESCE((SELECT SUM(revenue) FROM finances WHERE finances.project_id = projects.id), 0)')), 'revenue']
      ],
      group: ['service']
    });

    statsSheet.columns = [
      { header: 'Услуга', key: 'service', width: 25 },
      { header: 'Количество проектов', key: 'count', width: 20 },
      { header: 'Общая выручка', key: 'revenue', width: 20 }
    ];

    serviceStats.forEach(stat => {
      statsSheet.addRow({
        service: stat.service,
        count: stat.get('count'),
        revenue: parseFloat(stat.get('revenue') || 0)
      });
    });

    // Устанавливаем заголовки
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=dashboard-${new Date().toISOString().split('T')[0]}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();

  } catch (error) {
    console.error('Ошибка при экспорте дашборда:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка при экспорте дашборда',
      message: error.message
    });
  }
};