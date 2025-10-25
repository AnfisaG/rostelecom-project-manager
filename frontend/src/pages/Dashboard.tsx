import React, { useState, useEffect } from 'react';
import {
  Row,
  Col,
  Card,
  Statistic,
  Table,
  Tag,
  Progress,
  Typography,
  message,
} from 'antd';
import {
  ProjectOutlined,
  DollarOutlined,
  TeamOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { reportAPI } from '../services/api';

const { Title: AntTitle } = Typography;

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface DashboardStats {
  summary: {
    totalProjects: number;
    totalRevenue: number;
    totalCosts: number;
    totalProfit: number;
  };
  projectsByStage: Array<{
    stage: string;
    count: number;
    revenue: number;
  }>;
  managerStats: Array<{
    manager: string;
    projects: number;
    revenue: number;
  }>;
  recentProjects: Array<{
    id: string;
    name: string;
    manager: string;
    stage: string;
    revenue: number;
    progress: number;
  }>;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const response = await reportAPI.getDashboard();
      setStats(response.data.data);
    } catch (error) {
      console.error('Ошибка загрузки дашборда:', error);
      message.error('Ошибка загрузки данных дашборда');
    } finally {
      setLoading(false);
    }
  };

  // Подготовка данных для графиков
  const chartDataByStage = {
    labels: stats?.projectsByStage?.map(item => item.stage) || [],
    datasets: [
      {
        data: stats?.projectsByStage?.map(item => item.count) || [],
        backgroundColor: [
          '#1890ff', '#52c41a', '#faad14', '#722ed1', '#eb2f96', '#f5222d'
        ],
      },
    ],
  };

  const chartDataByManager = {
    labels: stats?.managerStats?.map(item => item.manager) || [],
    datasets: [
      {
        label: 'Выручка (млн руб)',
        data: stats?.managerStats?.map(item => (item.revenue / 1000000)) || [],
        backgroundColor: '#1e5ba6',
      },
    ],
  };

  const columns = [
    {
      title: 'Название проекта',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Менеджер',
      dataIndex: 'manager',
      key: 'manager',
    },
    {
      title: 'Стадия',
      dataIndex: 'stage',
      key: 'stage',
      render: (stage: string) => {
        const color = stage.includes('Лид') ? 'green' : 
                     stage.includes('работ') ? 'blue' : 
                     stage.includes('Заверш') ? 'purple' : 'orange';
        return <Tag color={color}>{stage}</Tag>;
      },
    },
    {
      title: 'Выручка',
      dataIndex: 'revenue',
      key: 'revenue',
      render: (value: number) => 
        `${(value / 1000000).toFixed(1)} млн руб`,
    },
    {
      title: 'Прогресс',
      dataIndex: 'progress',
      key: 'progress',
      render: (value: number) => (
        <Progress percent={value} size="small" />
      ),
    },
  ];

  if (loading) {
    return (
      <div>
        <AntTitle level={2}>Дашборд проектов</AntTitle>
        <div style={{ textAlign: 'center', padding: '50px' }}>
          Загрузка данных дашборда...
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div>
        <AntTitle level={2}>Дашборд проектов</AntTitle>
        <div style={{ textAlign: 'center', padding: '50px' }}>
          Нет данных для отображения
        </div>
      </div>
    );
  }

  const { summary, recentProjects } = stats;

  return (
    <div>
      <AntTitle level={2}>Дашборд проектов</AntTitle>
      
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Всего проектов"
              value={summary.totalProjects}
              prefix={<ProjectOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Общая выручка"
              value={summary.totalRevenue}
              prefix={<DollarOutlined />}
              formatter={value => `${(Number(value) / 1000000).toFixed(1)} млн`}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Общая прибыль"
              value={summary.totalProfit}
              prefix={<DollarOutlined />}
              formatter={value => `${(Number(value) / 1000000).toFixed(1)} млн`}
              valueStyle={{ color: summary.totalProfit >= 0 ? '#52c41a' : '#f5222d' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Активные проекты"
              value={summary.totalProjects - (stats.projectsByStage.find(s => s.stage.includes('Заверш'))?.count || 0)}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Распределение проектов по стадиям">
            <Doughnut 
              data={chartDataByStage}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: 'bottom' as const,
                  },
                },
              }}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Выручка по менеджерам (млн руб)">
            <Bar 
              data={chartDataByManager}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: 'top' as const,
                  },
                },
              }}
            />
          </Card>
        </Col>
      </Row>

      <Card title="Последние проекты">
        <Table 
          dataSource={recentProjects} 
          columns={columns} 
          pagination={false}
          size="middle"
          loading={loading}
        />
      </Card>
    </div>
  );
};

export default Dashboard;