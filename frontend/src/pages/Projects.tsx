import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table,
  Card,
  Button,
  Space,
  Tag,
  Input,
  Select,
  Modal,
  Form,
  message,
  Typography,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  EyeOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { Project, ProjectStage } from '../types';
import { projectAPI } from '../services/api';

const { Search } = Input;
const { Option } = Select;
const { Title } = Typography;

const Projects: React.FC = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [referenceData, setReferenceData] = useState<any>(null);
  const [filters, setFilters] = useState({
    search: '',
    stage: '',
    manager: '',
    service: '',
  });
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setCurrentUser(JSON.parse(userData));
    }
    loadProjects();
    loadReferenceData();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filters.stage) params.stage = filters.stage;
      if (filters.manager) params.manager = filters.manager;
      if (filters.service) params.service = filters.service;

      const response = await projectAPI.getAll(params);
      setProjects(response.data.data);
    } catch (error) {
      console.error('Ошибка загрузки проектов:', error);
      message.error('Ошибка загрузки проектов');
    } finally {
      setLoading(false);
    }
  };

  const loadReferenceData = async () => {
    try {
      const response = await projectAPI.getReferenceData();
      setReferenceData(response.data.data);
    } catch (error) {
      console.error('Ошибка загрузки справочных данных:', error);
    }
  };

  const handleCreateProject = async (values: any) => {
    setLoading(true);
    try {
      await projectAPI.create(values);
      message.success('Проект успешно создан');
      setIsModalVisible(false);
      form.resetFields();
      loadProjects();
    } catch (error: any) {
      message.error(error.response?.data?.error || 'Ошибка при создании проекта');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSearch = () => {
    loadProjects();
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      stage: '',
      manager: '',
      service: '',
    });
  };

  const columns: ColumnsType<Project> = [
    {
      title: 'Название проекта',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: 'ИНН',
      dataIndex: 'inn',
      key: 'inn',
      width: 120,
    },
    {
      title: 'Услуга',
      dataIndex: 'service',
      key: 'service',
      width: 150,
    },
    {
      title: 'Менеджер',
      dataIndex: 'manager',
      key: 'manager',
      width: 150,
    },
    {
      title: 'Стадия',
      dataIndex: 'stage_name',
      key: 'stage',
      width: 120,
      render: (stageName: string) => {
        const stageConfig: { [key: string]: { color: string; text: string } } = {
          '1. Лид': { color: 'green', text: 'Лид' },
          '2. Проработка лида': { color: 'lime', text: 'Проработка' },
          '3. КП': { color: 'blue', text: 'КП' },
          '4. Пилот': { color: 'orange', text: 'Пилот' },
          '5. Выделение финансирования': { color: 'gold', text: 'Финансирование' },
          '6. Закупка/торги': { color: 'cyan', text: 'Закупка' },
          '7. Заключение Д Д': { color: 'purple', text: 'Договор' },
          '8. Заключение РД': { color: 'magenta', text: 'РД' },
          '9. Реализация': { color: 'red', text: 'Реализация' },
          '10. Успех': { color: 'success', text: 'Успех' },
        };
        const config = stageConfig[stageName] || { color: 'default', text: stageName };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: 'Вероятность',
      dataIndex: 'probability',
      key: 'probability',
      width: 100,
      render: (probability: number) => (
        <Tag color={probability >= 70 ? 'success' : probability >= 30 ? 'warning' : 'default'}>
          {probability}%
        </Tag>
      ),
    },
    {
      title: 'Общая выручка',
      key: 'totalRevenue',
      width: 150,
      render: (record: Project) => {
        const total = record.finances?.reduce((sum, finance) => sum + parseFloat(finance.revenue.toString()), 0) || 0;
        return `${(total / 1000000).toFixed(1)} млн руб`;
      },
    },
    {
      title: 'Дата создания',
      dataIndex: 'created_at',
      key: 'createdAt',
      width: 120,
      render: (date: string) => new Date(date).toLocaleDateString('ru-RU'),
    },
    {
      title: 'Действия',
      key: 'actions',
      width: 120,
      fixed: 'right' as const,
      render: (_, record) => {
        const userRole = currentUser?.role;
        
        return (
          <Space>
            <Button
              type="link"
              icon={<EyeOutlined />}
              onClick={() => navigate(`/projects/${record.id}`)}
            >
              Просмотр
            </Button>
            
            {(userRole === 'admin' || userRole === 'user') && (
              <Button
                type="link"
                icon={<EditOutlined />}
                onClick={() => navigate(`/projects/${record.id}?edit=true`)}
              >
                Редакт.
              </Button>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <div>
      <Card>
        <Title level={2} style={{ marginBottom: 24 }}>Управление проектами</Title>
        
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <Space wrap>
            <Search
              placeholder="Поиск проектов..."
              style={{ width: 300 }}
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              onSearch={handleSearch}
              enterButton={<SearchOutlined />}
            />
            <Select 
              placeholder="Стадия проекта" 
              style={{ width: 180 }} 
              allowClear
              value={filters.stage}
              onChange={(value) => handleFilterChange('stage', value)}
            >
              {referenceData?.stages?.map((stage: any) => (
                <Option key={stage.id} value={stage.id}>
                  {stage.name}
                </Option>
              ))}
            </Select>
            <Select 
              placeholder="Менеджер" 
              style={{ width: 180 }} 
              allowClear
              value={filters.manager}
              onChange={(value) => handleFilterChange('manager', value)}
            >
              {referenceData?.managers?.map((manager: string) => (
                <Option key={manager} value={manager}>
                  {manager}
                </Option>
              ))}
            </Select>
            <Select 
              placeholder="Услуга" 
              style={{ width: 180 }} 
              allowClear
              value={filters.service}
              onChange={(value) => handleFilterChange('service', value)}
            >
              {referenceData?.services?.map((service: string) => (
                <Option key={service} value={service}>
                  {service}
                </Option>
              ))}
            </Select>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={handleResetFilters}
            >
              Сбросить
            </Button>
          </Space>
          
          {currentUser?.role !== 'analyst' && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setIsModalVisible(true)}
            >
              Новый проект
            </Button>
          )}
        </div>

        <Table
          columns={columns}
          dataSource={projects}
          loading={loading}
          scroll={{ x: 1000 }}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total, range) => 
              `Показано ${range[0]}-${range[1]} из ${total} проектов`,
          }}
        />
      </Card>

      <Modal
        title="Создание нового проекта"
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
        }}
        footer={null}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateProject}
        >
          <Form.Item
            name="name"
            label="Название проекта"
            rules={[{ required: true, message: 'Введите название проекта' }]}
          >
            <Input placeholder="Введите название проекта" />
          </Form.Item>
          
          <Form.Item
            name="inn"
            label="ИНН клиента"
            rules={[
              { required: true, message: 'Введите ИНН' },
              { pattern: /^\d{10,12}$/, message: 'ИНН должен содержать 10 или 12 цифр' }
            ]}
          >
            <Input placeholder="Введите ИНН" />
          </Form.Item>
          
          <Form.Item
            name="service"
            label="Услуга"
            rules={[{ required: true, message: 'Выберите услугу' }]}
          >
            <Select placeholder="Выберите услугу">
              {referenceData?.services?.map((service: string) => (
                <Option key={service} value={service}>{service}</Option>
              ))}
            </Select>
          </Form.Item>
          
          <Form.Item
            name="manager"
            label="Менеджер"
            rules={[{ required: true, message: 'Выберите менеджера' }]}
          >
            <Select placeholder="Выберите менеджера">
              {referenceData?.managers?.map((manager: string) => (
                <Option key={manager} value={manager}>{manager}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="stage_id"
            label="Стадия проекта"
            rules={[{ required: true, message: 'Выберите стадию' }]}
          >
            <Select placeholder="Выберите стадию проекта">
              {referenceData?.stages?.map((stage: any) => (
                <Option key={stage.id} value={stage.id}>
                  {stage.name} ({stage.probability}%)
                </Option>
              ))}
            </Select>
          </Form.Item>
          
          <Form.Item
            name="description"
            label="Описание проекта"
          >
            <Input.TextArea rows={4} placeholder="Опишите проект..." />
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                Создать проект
              </Button>
              <Button 
                onClick={() => {
                  setIsModalVisible(false);
                  form.resetFields();
                }}
              >
                Отмена
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Projects;