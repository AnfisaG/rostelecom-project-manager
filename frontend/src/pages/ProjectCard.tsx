import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Descriptions,
  Tabs,
  Table,
  Button,
  Space,
  Tag,
  Form,
  Input,
  Select,
  InputNumber,
  DatePicker,
  message,
  Divider,
  Timeline,
  Statistic,
  Row,
  Col,
} from 'antd';
import {
  EditOutlined,
  SaveOutlined,
  CloseOutlined,
  ArrowLeftOutlined,
  DollarOutlined,
  HistoryOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { Project, ProjectStage, Finance } from '../types';

const { Option } = Select;
const { TextArea } = Input;
const { TabPane } = Tabs;

const ProjectCard: React.FC = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(searchParams.get('edit') === 'true');
  const [form] = Form.useForm();

  // Моковые данные
  const mockProject: Project = {
    id: '1',
    name: 'Разработка CRM системы',
    inn: '7736207543',
    service: 'Разработка ПО',
    manager: 'Иванов Иван',
    stage: ProjectStage.IN_PROGRESS,
    description: 'Разработка корпоративной CRM системы с интеграцией в существующие бизнес-процессы компании. Проект включает аналитику, разработку, тестирование и внедрение.',
    finances: [
      { period: '2024-01', revenue: 1000000, costs: 500000, paymentType: 'Аванс' },
      { period: '2024-02', revenue: 1500000, costs: 600000, paymentType: 'Основной' },
      { period: '2024-03', revenue: 800000, costs: 400000, paymentType: 'Финальный' },
    ],
    createdAt: '2024-01-15',
    updatedAt: '2024-02-20',
    createdBy: 'admin',
  };

  const historyData = [
    {
      id: 1,
      date: '2024-02-20 14:30',
      user: 'Иванов Иван',
      action: 'Изменение стадии',
      details: 'Стадия изменена с "Новый" на "В работе"',
    },
    {
      id: 2,
      date: '2024-02-15 11:20',
      user: 'Петрова Светлана',
      action: 'Обновление финансов',
      details: 'Добавлены финансовые данные за февраль',
    },
    {
      id: 3,
      date: '2024-01-15 09:15',
      user: 'admin',
      action: 'Создание проекта',
      details: 'Проект создан в системе',
    },
  ];

  useEffect(() => {
    setLoading(true);
    // Имитация загрузки данных
    setTimeout(() => {
      setProject(mockProject);
      form.setFieldsValue(mockProject);
      setLoading(false);
    }, 1000);
  }, [id, form]);

  const handleSave = async (values: any) => {
    setLoading(true);
    try {
      // Здесь будет API вызов
      console.log('Сохранение проекта:', values);
      message.success('Проект успешно сохранен');
      setEditing(false);
    } catch (error) {
      message.error('Ошибка при сохранении проекта');
    } finally {
      setLoading(false);
    }
  };

  const financeColumns: ColumnsType<Finance> = [
    {
      title: 'Период',
      dataIndex: 'period',
      key: 'period',
      width: 100,
    },
    {
      title: 'Выручка (руб)',
      dataIndex: 'revenue',
      key: 'revenue',
      width: 150,
      render: (value: number) => value.toLocaleString('ru-RU'),
    },
    {
      title: 'Затраты (руб)',
      dataIndex: 'costs',
      key: 'costs',
      width: 150,
      render: (value: number) => value.toLocaleString('ru-RU'),
    },
    {
      title: 'Прибыль (руб)',
      key: 'profit',
      width: 150,
      render: (_, record) => (record.revenue - record.costs).toLocaleString('ru-RU'),
    },
    {
      title: 'Тип платежа',
      dataIndex: 'paymentType',
      key: 'paymentType',
      width: 120,
    },
  ];

  const totalRevenue = project?.finances.reduce((sum, finance) => sum + finance.revenue, 0) || 0;
  const totalCosts = project?.finances.reduce((sum, finance) => sum + finance.costs, 0) || 0;
  const totalProfit = totalRevenue - totalCosts;

  if (loading && !project) {
    return <div>Загрузка...</div>;
  }

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={() => navigate('/projects')}
        >
          Назад к проектам
        </Button>
        {!editing ? (
          <Button 
            type="primary" 
            icon={<EditOutlined />}
            onClick={() => setEditing(true)}
          >
            Редактировать
          </Button>
        ) : (
          <Space>
            <Button 
              type="primary" 
              icon={<SaveOutlined />}
              onClick={() => form.submit()}
              loading={loading}
            >
              Сохранить
            </Button>
            <Button 
              icon={<CloseOutlined />}
              onClick={() => {
                setEditing(false);
                form.setFieldsValue(project);
              }}
            >
              Отмена
            </Button>
          </Space>
        )}
      </Space>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSave}
        initialValues={project || undefined}
      >
        <Tabs defaultActiveKey="info">
          <TabPane tab="Основная информация" key="info">
            <Card loading={loading}>
              <Descriptions 
                column={2} 
                bordered 
                size="middle"
                labelStyle={{ fontWeight: 600, width: '200px' }}
              >
                <Descriptions.Item label="Название проекта" span={2}>
                  {editing ? (
                    <Form.Item
                      name="name"
                      rules={[{ required: true, message: 'Введите название проекта' }]}
                      style={{ margin: 0 }}
                    >
                      <Input />
                    </Form.Item>
                  ) : (
                    project?.name
                  )}
                </Descriptions.Item>

                <Descriptions.Item label="ИНН">
                  {editing ? (
                    <Form.Item
                      name="inn"
                      rules={[
                        { required: true, message: 'Введите ИНН' },
                        { pattern: /^\d{10,12}$/, message: 'Неверный формат ИНН' }
                      ]}
                      style={{ margin: 0 }}
                    >
                      <Input />
                    </Form.Item>
                  ) : (
                    project?.inn
                  )}
                </Descriptions.Item>

                <Descriptions.Item label="Услуга">
                  {editing ? (
                    <Form.Item
                      name="service"
                      rules={[{ required: true, message: 'Выберите услугу' }]}
                      style={{ margin: 0 }}
                    >
                      <Select>
                        <Option value="Разработка ПО">Разработка ПО</Option>
                        <Option value="Аналитика">Аналитика</Option>
                        <Option value="Консалтинг">Консалтинг</Option>
                        <Option value="Техподдержка">Техподдержка</Option>
                      </Select>
                    </Form.Item>
                  ) : (
                    project?.service
                  )}
                </Descriptions.Item>

                <Descriptions.Item label="Менеджер">
                  {editing ? (
                    <Form.Item
                      name="manager"
                      rules={[{ required: true, message: 'Выберите менеджера' }]}
                      style={{ margin: 0 }}
                    >
                      <Select>
                        <Option value="Иванов Иван">Иванов Иван</Option>
                        <Option value="Петрова Светлана">Петрова Светлана</Option>
                        <Option value="Сидоров Алексей">Сидоров Алексей</Option>
                      </Select>
                    </Form.Item>
                  ) : (
                    project?.manager
                  )}
                </Descriptions.Item>

                <Descriptions.Item label="Стадия проекта">
                  {editing ? (
                    <Form.Item
                      name="stage"
                      rules={[{ required: true, message: 'Выберите стадию' }]}
                      style={{ margin: 0 }}
                    >
                      <Select>
                        <Option value={ProjectStage.NEW}>Новый</Option>
                        <Option value={ProjectStage.IN_PROGRESS}>В работе</Option>
                        <Option value={ProjectStage.ON_HOLD}>На паузе</Option>
                        <Option value={ProjectStage.COMPLETED}>Завершен</Option>
                        <Option value={ProjectStage.CANCELLED}>Отменен</Option>
                      </Select>
                    </Form.Item>
                  ) : (
                    <Tag color={
                      project?.stage === ProjectStage.NEW ? 'green' :
                      project?.stage === ProjectStage.IN_PROGRESS ? 'blue' :
                      project?.stage === ProjectStage.ON_HOLD ? 'orange' :
                      project?.stage === ProjectStage.COMPLETED ? 'purple' : 'red'
                    }>
                      {project?.stage === ProjectStage.NEW ? 'Новый' :
                       project?.stage === ProjectStage.IN_PROGRESS ? 'В работе' :
                       project?.stage === ProjectStage.ON_HOLD ? 'На паузе' :
                       project?.stage === ProjectStage.COMPLETED ? 'Завершен' : 'Отменен'}
                    </Tag>
                  )}
                </Descriptions.Item>

                <Descriptions.Item label="Описание проекта" span={2}>
                  {editing ? (
                    <Form.Item
                      name="description"
                      style={{ margin: 0 }}
                    >
                      <TextArea rows={4} />
                    </Form.Item>
                  ) : (
                    project?.description
                  )}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </TabPane>

          <TabPane tab="Финансы" key="finance">
            <Card loading={loading}>
              <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={6}>
                  <Statistic
                    title="Общая выручка"
                    value={totalRevenue}
                    prefix={<DollarOutlined />}
                    valueStyle={{ color: '#52c41a' }}
                    formatter={value => `${Number(value).toLocaleString('ru-RU')} руб`}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="Общие затраты"
                    value={totalCosts}
                    valueStyle={{ color: '#cf1322' }}
                    formatter={value => `${Number(value).toLocaleString('ru-RU')} руб`}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="Прибыль"
                    value={totalProfit}
                    valueStyle={{ color: totalProfit >= 0 ? '#52c41a' : '#cf1322' }}
                    formatter={value => `${Number(value).toLocaleString('ru-RU')} руб`}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="Рентабельность"
                    value={totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100) : 0}
                    suffix="%"
                    valueStyle={{ color: totalProfit >= 0 ? '#52c41a' : '#cf1322' }}
                  />
                </Col>
              </Row>

              <Table
                columns={financeColumns}
                dataSource={project?.finances || []}
                pagination={false}
                rowKey="period"
                summary={() => (
                  <Table.Summary>
                    <Table.Summary.Row>
                      <Table.Summary.Cell index={0}>Итого</Table.Summary.Cell>
                      <Table.Summary.Cell index={1}>
                        <strong>{totalRevenue.toLocaleString('ru-RU')}</strong>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={2}>
                        <strong>{totalCosts.toLocaleString('ru-RU')}</strong>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={3}>
                        <strong style={{ color: totalProfit >= 0 ? '#52c41a' : '#cf1322' }}>
                          {totalProfit.toLocaleString('ru-RU')}
                        </strong>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={4}></Table.Summary.Cell>
                    </Table.Summary.Row>
                  </Table.Summary>
                )}
              />
            </Card>
          </TabPane>

          <TabPane tab="История изменений" key="history">
            <Card loading={loading}>
              <Timeline>
                {historyData.map(item => (
                  <Timeline.Item key={item.id}>
                    <div>
                      <strong>{item.date}</strong> - {item.user}
                    </div>
                    <div>
                      <strong>{item.action}:</strong> {item.details}
                    </div>
                  </Timeline.Item>
                ))}
              </Timeline>
            </Card>
          </TabPane>
        </Tabs>
      </Form>
    </div>
  );
};

export default ProjectCard;