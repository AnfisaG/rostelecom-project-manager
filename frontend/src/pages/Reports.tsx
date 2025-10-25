import React, { useState } from 'react';
import {
  Card,
  Row,
  Col,
  Form,
  Select,
  DatePicker,
  Button,
  Table,
  Space,
  Typography,
  Divider,
} from 'antd';
import {
  SearchOutlined,
  DownloadOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { exportAPI } from '../services/api';
import { message } from 'antd';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Title: AntTitle } = Typography;

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

interface ReportData {
  key: string;
  projectName: string;
  manager: string;
  service: string;
  stage: string;
  revenue: number;
  costs: number;
  profit: number;
  startDate: string;
  endDate: string;
}

const Reports: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const reportColumns: ColumnsType<ReportData> = [
    {
      title: 'Название проекта',
      dataIndex: 'projectName',
      key: 'projectName',
    },
    {
      title: 'Менеджер',
      dataIndex: 'manager',
      key: 'manager',
    },
    {
      title: 'Услуга',
      dataIndex: 'service',
      key: 'service',
    },
    {
      title: 'Стадия',
      dataIndex: 'stage',
      key: 'stage',
    },
    {
      title: 'Выручка (руб)',
      dataIndex: 'revenue',
      key: 'revenue',
      render: (value: number) => value.toLocaleString('ru-RU'),
    },
    {
      title: 'Затраты (руб)',
      dataIndex: 'costs',
      key: 'costs',
      render: (value: number) => value.toLocaleString('ru-RU'),
    },
    {
      title: 'Прибыль (руб)',
      dataIndex: 'profit',
      key: 'profit',
      render: (value: number) => (
        <span style={{ color: value >= 0 ? '#52c41a' : '#cf1322' }}>
          {value.toLocaleString('ru-RU')}
        </span>
      ),
    },
  ];

  const mockReportData: ReportData[] = [
    {
      key: '1',
      projectName: 'Разработка CRM системы',
      manager: 'Иванов Иван',
      service: 'Разработка ПО',
      stage: 'В работе',
      revenue: 3300000,
      costs: 1500000,
      profit: 1800000,
      startDate: '2024-01-15',
      endDate: '2024-04-30',
    },
    {
      key: '2',
      projectName: 'Внедрение BI платформы',
      manager: 'Петрова Светлана',
      service: 'Аналитика',
      stage: 'Новый',
      revenue: 1800000,
      costs: 700000,
      profit: 1100000,
      startDate: '2024-02-01',
      endDate: '2024-05-31',
    },
    {
      key: '3',
      projectName: 'Миграция в облако',
      manager: 'Сидоров Алексей',
      service: 'Консалтинг',
      stage: 'Завершен',
      revenue: 3200000,
      costs: 1200000,
      profit: 2000000,
      startDate: '2023-11-01',
      endDate: '2024-02-28',
    },
  ];

  const revenueByMonth = {
    labels: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн'],
    datasets: [
      {
        label: 'Выручка (тыс. руб)',
        data: [1200, 1900, 1500, 2100, 1800, 2200],
        backgroundColor: '#1e5ba6',
        borderColor: '#1e5ba6',
        borderWidth: 2,
      },
    ],
  };

  const projectsByService = {
    labels: ['Разработка ПО', 'Аналитика', 'Консалтинг', 'Техподдержка'],
    datasets: [
      {
        label: 'Количество проектов',
        data: [15, 8, 12, 10],
        backgroundColor: [
          '#1890ff',
          '#52c41a',
          '#faad14',
          '#722ed1',
        ],
      },
    ],
  };

  const handleGenerateReport = async (values: any) => {
    setLoading(true);
    // Имитация генерации отчета
    setTimeout(() => {
      setLoading(false);
    }, 1500);
  };

const handleExportExcel = async () => {
  try {
    setLoading(true);
    
    // Получаем значения фильтров из формы
    const formValues = form.getFieldsValue();
    
    const response = await exportAPI.exportReport({
      reportType: formValues.reportType || 'financial',
      period: formValues.period,
      service: formValues.service,
      manager: formValues.manager,
      stage: formValues.stage
    });
    
    // Создаем blob и скачиваем файл
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `report-${new Date().toISOString().split('T')[0]}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
    message.success('Отчет экспортирован в Excel');
  } catch (error) {
    console.error('Ошибка экспорта:', error);
    message.error('Ошибка при экспорте отчета');
  } finally {
    setLoading(false);
  }
};

  const handleExport = (format: string) => {
    message.success(`Отчет экспортирован в формате ${format}`);
  };

  return (
    <div>
      <AntTitle level={2}>Конструктор отчетов</AntTitle>

      <Card style={{ marginBottom: 24 }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleGenerateReport}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item name="reportType" label="Тип отчета">
                <Select placeholder="Выберите тип отчета">
                  <Option value="financial">Финансовый отчет</Option>
                  <Option value="projects">Отчет по проектам</Option>
                  <Option value="managers">Отчет по менеджерам</Option>
                  <Option value="services">Отчет по услугам</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item name="period" label="Период">
                <RangePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item name="service" label="Услуга">
                <Select placeholder="Все услуги" allowClear>
                  <Option value="development">Разработка ПО</Option>
                  <Option value="analytics">Аналитика</Option>
                  <Option value="consulting">Консалтинг</Option>
                  <Option value="support">Техподдержка</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item name="manager" label="Менеджер">
                <Select placeholder="Все менеджеры" allowClear>
                  <Option value="ivanov">Иванов И.</Option>
                  <Option value="petrova">Петрова С.</Option>
                  <Option value="sidorov">Сидоров А.</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item name="stage" label="Стадия проекта">
                <Select placeholder="Все стадии" allowClear>
                  <Option value="new">Новый</Option>
                  <Option value="in_progress">В работе</Option>
                  <Option value="on_hold">На паузе</Option>
                  <Option value="completed">Завершен</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item name="sortBy" label="Сортировка">
                <Select placeholder="По выручке">
                  <Option value="revenue">По выручке</Option>
                  <Option value="profit">По прибыли</Option>
                  <Option value="name">По названию</Option>
                  <Option value="date">По дате</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12}>
              <Form.Item label=" " style={{ marginTop: 29 }}>
                <Space>
                  <Button 
                    type="primary" 
                    icon={<SearchOutlined />} 
                    htmlType="submit"
                    loading={loading}
                  >
                    Сформировать отчет
                  </Button>
                  <Button 
  icon={<DownloadOutlined />}
  onClick={handleExportExcel}
  loading={loading}
>
  Excel

                  </Button>
                  <Button 
                    icon={<DownloadOutlined />}
                    onClick={() => handleExport('PDF')}
                  >
                    PDF
                  </Button>
                </Space>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Card>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Динамика выручки по месяцам">
            <Bar 
              data={revenueByMonth}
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
        <Col xs={24} lg={12}>
          <Card title="Распределение проектов по услугам">
            <Line 
              data={projectsByService}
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

      <Card 
        title="Детальный отчет по проектам"
        extra={
          <Space>
            <span>Всего проектов: {mockReportData.length}</span>
            <span>Общая выручка: {mockReportData.reduce((sum, item) => sum + item.revenue, 0).toLocaleString('ru-RU')} руб</span>
          </Space>
        }
      >
        <Table
          columns={reportColumns}
          dataSource={mockReportData}
          loading={loading}
          scroll={{ x: 800 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total, range) => 
              `Показано ${range[0]}-${range[1]} из ${total} записей`,
          }}
        />
      </Card>
    </div>
  );
};

export default Reports;