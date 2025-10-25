import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import { COST_ITEMS, REVENUE_STATUSES, COST_STATUSES } from '../utils/constants.js';

const Finance = sequelize.define('Finance', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  project_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'projects',
      key: 'id'
    }
  },
  period: {
    type: DataTypes.STRING(7), // Формат: YYYY-MM
    allowNull: false,
    validate: {
      is: /^\d{4}-\d{2}$/
    }
  },
  revenue: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  costs: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  cost_item: {
    type: DataTypes.STRING
  },
  revenue_status: {
    type: DataTypes.ENUM(REVENUE_STATUSES)
  },
  cost_status: {
    type: DataTypes.ENUM(COST_STATUSES)
  }
}, {
  tableName: 'finances',
  timestamps: true,
  underscored: true
});

export default Finance;