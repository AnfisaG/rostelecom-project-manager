# Ростелеком - Приложение для управления проектами

## Описание
Веб-приложение для управления проектами коммерческого подразделения с аналитическим модулем.

## Функционал
Дашборд с аналитикой
Управление проектами
Конструктор отчетов
Ролевая модель (Администратор, Аналитик, Пользователь)

## Установка и запуск

1. Установите зависимости:
```bash
npm install
2. В pgAdmin4 создать базу данных rostelecom_projects
Проверить DB_HOST=localhost, DB_PORT=5432, DB_NAME=rostelecom_projects, DB_USER=postgres, DB_PASSWORD=1111
Подключить файл c:\...\rostelecom-project-manager\backend\migrations\001_init_tables.sql
3. Установить библиотеку exceljs
npm install exceljs
4. Открыть бекенд файл
Win+R cmd C:\...\rostelecom-project-manager\backend
npm run dev
5. Открыть фрондент файл
Win+R cmd C:\...\rostelecom-project-manager\frontend
npm run dev