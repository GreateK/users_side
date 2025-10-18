import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";

function PaymentResult({ type }) {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("order_id");
  const [order, setOrder] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (type === "success" && orderId) {
      axios.get(`/api/payments/success?order_id=${orderId}`)
        .then(res => setOrder(res.data))
        .catch(() => setOrder({ error: "Ошибка загрузки данных" }));
    }
    if (type === "fail" && orderId) {
      setOrder({ status: "cancelled", message: "Оплата не прошла." });
    }
  }, [type, orderId]);

  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      {order ? (
        <>
          <h2>{order.message}</h2>
          {order.email && <p>Чек отправлен на: <b>{order.email}</b></p>}
          <button 
            style={{ marginTop: "20px", padding: "10px 20px", cursor: "pointer" }}
            onClick={() => navigate("/")}
          >
            На главную
          </button>
        </>
      ) : (
        <p>Загрузка...</p>
      )}
    </div>
  );
}

export default PaymentResult;
