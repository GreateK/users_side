import { useState, useEffect } from 'react';
import {
  AppstoreOutlined,
  ReadOutlined,
  ShoppingCartOutlined,
  MenuOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Menu, Drawer, Button } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import '../../styles/Header.css';

const Header = () => {
  const [current, setCurrent] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL;

  useEffect(() => {
    const path = location.pathname;
    const hash = location.hash;

    if (path === '/catalog') setCurrent('catalog');
    else if (path === '/cart') setCurrent('cart');
    else if (path === '/settings') setCurrent('settings');
    else if (path === '/') {
      if (hash === '#news') setCurrent('news');
      else if (hash === '#facts') setCurrent('facts');
      else if (hash === '#contacts') setCurrent('contacts');
      else setCurrent('about');
    }
  }, [location.pathname, location.hash]);

  const scrollToSection = (id) => {
    navigate('/');
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 400);
  };

  const handleMenuClick = (e) => {
    setCurrent(e.key);
    if (e.key === 'catalog') navigate('/catalog');
    if (e.key === 'cart') navigate('/cart');
    if (e.key === 'login') {
      console.log('Открыть форму входа');
    }
    setDrawerOpen(false);
  };

  const menuItems = [
    {
      label: 'Главная',
      key: 'about',
      icon: <ReadOutlined />,
      children: [
        {
          label: <span onClick={() => scrollToSection('news')}>О нас</span>,
          key: 'news',
        },
        {
          label: <span onClick={() => scrollToSection('facts')}>Научные факты</span>,
          key: 'facts',
        },
        {
          label: <span onClick={() => scrollToSection('contacts')}>Контакты</span>,
          key: 'contacts',
        },
      ],
    },
    {
      label: 'Каталог',
      key: 'catalog',
      icon: <AppstoreOutlined />,
    },
    {
      label: 'Корзина',
      key: 'cart',
      icon: <ShoppingCartOutlined />,
    },
    {
      key: 'feedback',
      label: (
        <a
          href={`mailto:${SUPPORT_EMAIL}?subject=Обращение%20в%20поддержку&body=Здравствуйте,%20опишите%20вашу%20проблему%20здесь...`}
        >
          Поддержка
        </a>
      ),
    },
    {
      label: 'Войти',
      key: 'login',
      icon: <UserOutlined />,
    },
  ];

  return (
    <header className="page-header">
      <div className="page-header__top">
        <a href="/" className="page-header__logo">
          <img src="/logo.png" className="page-header__logo--icon" alt="logo" />
        </a>

        <Button
          type="text"
          icon={<MenuOutlined />}
          className="page-header__burger"
          onClick={() => setDrawerOpen(true)}
        />
      </div>

      <div className="page-header__bottom">
        <Menu
          className="page-header__menu"
          onClick={handleMenuClick}
          selectedKeys={[current]}
          mode="horizontal"
          items={menuItems}
        />
      </div>

      <Drawer
        title="Меню"
        placement="right"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        bodyStyle={{ padding: 0 }}
      >
        <Menu
          mode="inline"
          items={menuItems}
          onClick={handleMenuClick}
          selectedKeys={[current]}
          style={{ borderRight: 'none' }}
        />
      </Drawer>
    </header>
  );
};

export default Header;
