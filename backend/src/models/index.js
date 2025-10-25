import Project from './Project.js';
import Finance from './Finance.js';
import User from './User.js';

// Связи между моделями
Project.hasMany(Finance, { 
  foreignKey: 'project_id', 
  as: 'finances',
  onDelete: 'CASCADE'
});

Finance.belongsTo(Project, { 
  foreignKey: 'project_id' 
});

export { Project, Finance, User };