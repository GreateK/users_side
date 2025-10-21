import { createContext, useContext, useState } from 'react';
import StyleButton from './blocks/StyleButton';
import { ToastContainer, toast } from 'react-toastify';
import axios from 'axios';
import 'antd/dist/reset.css';
import 'react-toastify/dist/ReactToastify.css';
import '../styles/CartPage.css';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
const PAYKEEPER_URL = import.meta.env.VITE_PAYKEEPER_URL || 'https://demo.paykeeper.ru/create/';
const PAYKEEPER_POLL_INTERVAL = import.meta.env.VITE_PAYKEEPER_POLL_INTERVAL || 3000;

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const showToast = (message, type = 'error') => {
    toast[type](message, {
      position: 'top-right',
      autoClose: 3000,
    });
  };

  const addToCart = (product) => {
    if (!product?.id) {
      showToast('Невалидный товар');
      return;
    }

    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === product.id);

      if (existingItem) {
        if (existingItem.quantity >= product.amount) {
          showToast(`Достигнут максимум: ${product.amount} шт.`);
          return prevItems;
        }
        return prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        if (product.amount <= 0) {
          showToast('Товар отсутствует');
          return prevItems;
        }
        return [...prevItems, { ...product, quantity: 1 }];
      }
    });
  };

  const updateQuantity = (productId, newQuantity, amount) => {
    const quantity = Math.max(1, Math.min(newQuantity, amount));
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== productId));
  };

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + (item.price || 0) * (item.quantity || 0),
    0
  );

  const value = {
    cartItems,
    addToCart,
    updateQuantity,
    removeFromCart,
    totalPrice,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
      <ToastContainer />
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart должен использоваться внутри CartProvider');
  }
  return context;
};

export const CartPage = () => {
  const { cartItems = [], updateQuantity, removeFromCart, totalPrice = 0 } = useCart();
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    comment: '',
  });
  const [waitingPayment, setWaitingPayment] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCustomerInfo((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      toast.error('Корзина пуста!');
      return;
    }

    try {
      // 1️ Обновляем остатки товаров
      await Promise.all(
        cartItems.map(async (item) => {
          const updatedProduct = {
            catigory: item.catigory,
            name: item.name,
            price: item.price,
            amount: item.amount - item.quantity,
            description: item.description || '',
          };
          await axios.patch(`${BASE_URL}/products/${item.id}`, updatedProduct);
        })
      );

      // 2️ Создаём заказ
      const orderData = {
        user_id: null,
        items: cartItems.map((item) => ({
          product_name: item.name,
          quantity: item.quantity,
        })),
      };

      const orderResponse = await axios.post(`${BASE_URL}/orders/`, orderData);
      const orderId = orderResponse?.data?.id;

      if (!orderId) throw new Error('Не удалось получить ID заказа');

      // 3️ Формируем cart для PayKeeper
      const cart = cartItems.map((item) => {
        const priceNum = Number(item.price) || 0;
        const quantityNum = Number(item.quantity) || 0;
        return {
          name: item.name,
          price: Number(priceNum.toFixed(2)),
          quantity: quantityNum,
          sum: Number((priceNum * quantityNum).toFixed(2)),
          tax: 'vat20',
          item_type: 'goods',
          payment_type: 'full_payment',
        };
      });

      const sumToPay = Number(cart.reduce((s, p) => s + p.sum, 0).toFixed(2));

      // 4️ Создаём форму для PayKeeper
      const paymentData = {
        sum: sumToPay,
        orderid: orderId,
        service_name: `Заказ №${orderId}`,
        clientid: customerInfo.name,
        client_email: customerInfo.email,
        client_phone: customerInfo.phone,
        cart: JSON.stringify(cart),
      };

      const form = document.createElement('form');
      form.method = 'POST';
      form.action = PAYKEEPER_URL;
      form.target = '_blank';

      Object.entries(paymentData).forEach(([key, value]) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = String(value);
        form.appendChild(input);
      });

      document.body.appendChild(form);
      form.submit();

      setWaitingPayment(true);

      // 5️ Проверяем оплату
      const checkPayment = setInterval(async () => {
        try {
          const res = await axios.get(`${BASE_URL}/orders/${orderId}`);
          if (res.data.status === 'paid') {
            clearInterval(checkPayment);
            window.location.href = `/payment/success?order_id=${orderId}`;
          }
        } catch (err) {
          console.error('Ошибка проверки статуса заказа', err);
        }
      }, PAYKEEPER_POLL_INTERVAL);
    } catch (error) {
      console.error('Ошибка при оформлении заказа:', error);
      toast.error('Ошибка при оформлении заказа. Попробуйте позже.');
    }
  };

  if (waitingPayment) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Ждём завершения оплаты…</h2>
        <p>Не закрывайте эту страницу, пока не завершите оплату.</p>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1>Ваша корзина</h1>
      <div className="cart-container">
        <div className="cart-items">
          {cartItems.length === 0 ? (
            <div className="empty-cart">
              <p>Ваша корзина пуста</p>
              <StyleButton
                text="Вернуться в каталог"
                onClick={() => (window.location.href = '/products')}
              />
            </div>
          ) : (
            <ul>
              {cartItems.map((item) => (
                <li key={item.id} className="cart-item">
                  <div className="item-image">
                    <img src={item.image || 'default-product.jpg'} alt={item.name} />
                  </div>
                  <div className="item-details">
                    <h3>{item.name}</h3>
                    <p className="price">{item.price} ₽</p>
                    <div className="quantity-control">
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1, item.amount)
                        }
                        disabled={item.quantity <= 1}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        value={item.quantity}
                        min="1"
                        max={item.amount}
                        onChange={(e) =>
                          updateQuantity(item.id, parseInt(e.target.value) || 1, item.amount)
                        }
                      />
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1, item.amount)
                        }
                        disabled={item.quantity >= item.amount}
                      >
                        +
                      </button>
                    </div>
                    <p className="available">Доступно: {item.amount} шт.</p>
                    <button className="remove-btn" onClick={() => removeFromCart(item.id)}>
                      Удалить
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="checkout-section">
            <div className="order-summary">
              <h3>Итого:</h3>
              <p>Товаров: {cartItems.reduce((sum, item) => sum + item.quantity, 0)}</p>
              <p className="total-price">Сумма: {totalPrice} ₽</p>
            </div>

            <form onSubmit={handleSubmit} className="customer-form">
              <h3>Контактные данные</h3>

              <div className="form-group">
                <label>ФИО*</label>
                <input
                  type="text"
                  name="name"
                  value={customerInfo.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Телефон*</label>
                <input
                  type="tel"
                  name="phone"
                  value={customerInfo.phone}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email*</label>
                <input
                  type="email"
                  name="email"
                  value={customerInfo.email}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Адрес доставки*</label>
                <input
                  type="text"
                  name="address"
                  value={customerInfo.address}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Комментарий к заказу</label>
                <textarea
                  name="comment"
                  value={customerInfo.comment}
                  onChange={handleInputChange}
                />
              </div>

              <StyleButton type="submit" text="Оплатить" fullWidth />
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
