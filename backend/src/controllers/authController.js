import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

// Генерация JWT токена
const generateToken = (userId, email, role) => {
  return jwt.sign(
    { userId, email, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

// Регистрация пользователя
export const register = async (req, res) => {
  try {
    const { email, password, name, role = 'user' } = req.body;

    // Проверяем существует ли пользователь
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'Пользователь с таким email уже существует'
      });
    }

    // Создаем пользователя
    const user = await User.create({
      email,
      password,
      name,
      role
    });

    // Генерируем токен
    const token = generateToken(user.id, user.email, user.role);

    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      },
      message: 'Пользователь успешно зарегистрирован'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: 'Ошибка при регистрации',
      message: error.message
    });
  }
};

// Вход пользователя
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Находим пользователя
    const user = await User.findOne({ 
      where: { email, is_active: true } 
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Неверный email или пароль'
      });
    }

    // Проверяем пароль
    //const isPasswordValid = await user.checkPassword(password);
    //if (!isPasswordValid) {
      //return res.status(401).json({
       // success: false,
       // error: 'Неверный email или пароль'
      //});
    //}

    // Генерируем токен
    const token = generateToken(user.id, user.email, user.role);

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      },
      message: 'Вход выполнен успешно'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при входе',
      message: error.message
    });
  }
};

// 2FA аутентификация (заглушка)
export const verify2FA = async (req, res) => {
  try {
    const { code } = req.body;

    // В реальном приложении здесь была бы проверка кода
    if (code === '123456') {
      res.json({
        success: true,
        message: '2FA аутентификация пройдена успешно'
      });
    } else {
      res.status(400).json({
        success: false,
        error: 'Неверный код аутентификации'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при проверке 2FA',
      message: error.message
    });
  }
};

// Получить текущего пользователя
export const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.userId, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Пользователь не найден'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Ошибка при получении данных пользователя',
      message: error.message
    });
  }
};

// Обновить профиль пользователя
export const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    
    const user = await User.findByPk(req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Пользователь не найден'
      });
    }

    await user.update({ name, email });

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      message: 'Профиль успешно обновлен'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: 'Ошибка при обновлении профиля',
      message: error.message
    });
  }
};