import express from 'express';
import {
  generateReport,
  getDashboardStats
} from '../controllers/reportController.js';
import {
  exportToExcel,
  exportDashboardToExcel
} from '../controllers/exportController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Все маршруты требуют аутентификации
router.use(authenticateToken);

// Генерация отчета
router.post('/', generateReport);

// Статистика для дашборда
router.get('/dashboard', getDashboardStats);

// Экспорт отчета в Excel
router.post('/export/excel', exportToExcel);

// Экспорт дашборда в Excel
router.get('/export/dashboard', exportDashboardToExcel);

export default router;