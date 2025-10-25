import express from 'express';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getReferenceData
} from '../controllers/projectController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Все маршруты требуют аутентификации
router.use(authenticateToken);

// Получить все проекты
router.get('/', getProjects);

// Получить проект по ID
router.get('/:id', getProjectById);

// Создать проект (требуются права пользователя)
router.post('/', requireRole(['admin', 'user']), createProject);

// Обновить проект
router.put('/:id', updateProject);

// Удалить проект (только админ)
router.delete('/:id', requireRole(['admin']), deleteProject);

// Справочные данные
router.get('/ref/data', getReferenceData);

export default router;