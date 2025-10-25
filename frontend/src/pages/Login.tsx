import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Form,
  Input,
  Button,
  Typography,
  Space,
  Divider,
  App,
} from 'antd';
import {
  MailOutlined,
  LockOutlined,
} from '@ant-design/icons';
import { authAPI } from '../services/api';

const { Title, Text } = Typography;
const { useApp } = App;

const Login: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const { message } = useApp();

  const handleLogin = async (values: any) => {
    setLoading(true);
    
    try {
      const response = await authAPI.login(values);
      
      if (response.data.success) {
        localStorage.setItem('auth_token', response.data.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.data.user));
        message.success(`Добро пожаловать, ${response.data.data.user.name}!`);
        navigate('/');
      }
    } catch (error: any) {
      console.error('Ошибка входа:', error);
      message.error(error.response?.data?.error || 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1e5ba6 0%, #1890ff 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <Card
        style={{
          width: '100%',
          maxWidth: 400,
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
          borderRadius: 12,
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Title level={2} style={{ color: '#1e5ba6', margin: 0 }}>
            Ростелеком
          </Title>
          <Text type="secondary">Управление проектами</Text>
        </div>

        <Form 
          form={form} 
          layout="vertical" 
          onFinish={handleLogin}
          initialValues={{
            email: 'admin@rostelecom.ru',
            password: 'admin123'
          }}
        >
          <Form.Item 
            name="email" 
            rules={[{ required: true, message: 'Введите email' }]}
          >
            <Input 
              prefix={<MailOutlined />} 
              placeholder="Email" 
              size="large" 
            />
          </Form.Item>

          <Form.Item 
            name="password" 
            rules={[{ required: true, message: 'Введите пароль' }]}
          >
            <Input.Password 
              prefix={<LockOutlined />} 
              placeholder="Пароль" 
              size="large" 
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              size="large"
              block
            >
              Войти
            </Button>
          </Form.Item>
        </Form>

        <Divider />

        <Space direction="vertical" style={{ width: '100%', textAlign: 'center' }}>
          <Text strong>Тестовые доступы:</Text>
          <Text type="secondary">admin@rostelecom.ru / admin123</Text>
          <Text type="secondary">analyst@rostelecom.ru / analyst123</Text>
          <Text type="secondary">user@rostelecom.ru / user123</Text>
        </Space>
      </Card>
    </div>
  );
};

export default Login;