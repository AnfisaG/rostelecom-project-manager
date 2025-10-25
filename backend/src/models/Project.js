import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import { 
  SERVICES, SERVICE_TYPES, PAYMENT_TYPES, SEGMENTS, 
  ASSESSMENT_TYPES, INDICATORS, STAGES 
} from '../utils/constants.js';

const Project = sequelize.define('Project', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Название проекта обязательно' }
    }
  },
  inn: {
    type: DataTypes.STRING(12),
    allowNull: false,
    validate: {
      is: /^\d{10,12}$/,
      notEmpty: { msg: 'ИНН обязателен' }
    }
  },
  service: {
    type: DataTypes.ENUM(SERVICES),
    allowNull: false
  },
  service_type: {
    type: DataTypes.ENUM(SERVICE_TYPES)
  },
  payment_type: {
    type: DataTypes.ENUM(PAYMENT_TYPES)
  },
  segment: {
    type: DataTypes.ENUM(SEGMENTS)
  },
  assessment_type: {
    type: DataTypes.ENUM(ASSESSMENT_TYPES)
  },
  indicator: {
    type: DataTypes.ENUM(INDICATORS)
  },
  stage_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  stage_name: {
    type: DataTypes.STRING
  },
  probability: {
    type: DataTypes.INTEGER,
    validate: {
      min: 0,
      max: 100
    }
  },
  manager: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  total_revenue: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0
  },
  total_costs: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0
  },
  created_by: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'system'
  }
}, {
  tableName: 'projects',
  timestamps: true,
  underscored: true,
  hooks: {
    beforeSave: (project) => {
      // Автоматически устанавливаем stage_name и probability
      const stage = STAGES.find(s => s.id === project.stage_id);
      if (stage) {
        project.stage_name = stage.name;
        project.probability = stage.probability;
      }
    }
  }
});

export default Project;