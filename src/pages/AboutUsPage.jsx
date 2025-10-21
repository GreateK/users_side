import { useEffect } from "react";
import SideDecorLayout from "./blocks/SideDecorLayout";
import "../styles/MainPage.css";

function AboutUs() {
  // Анимация появления при скролле
  useEffect(() => {
    const elements = document.querySelectorAll(".scroll-fade");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  console.log(import.meta.env.VITE_API_BASE_URL);

  return (
    <div className="page-wrapper">
      <SideDecorLayout>
        <div className="about-us">
          {/* Раздел "О нас" */}
          <section id="about" className="about-section scroll-fade">
            <h1>О нас</h1>

            {/* Видео */}
            <div className="about-video scroll-fade">
              <video controls poster="/screensaver.png">
                <source src="/video.mp4" type="video/mp4" />
                Ваш браузер не поддерживает воспроизведение видео.
              </video>
            </div>

            {/* Текстовый блок */}
            <div className="about-block scroll-fade">
              <img src="/KuzBassArea.jpg" alt="Кузбасс" />
              <div className="about-text">
                <p>
                  Мы являемся первой компанией в Кузбассе, производящей CO2-экстракты для пищевой промышленности. Наша приверженность качеству и безопасности — ключевой приоритет в работе. Мы используем передовые технологии экстракции на основе сверхкритического диоксида углерода, которые позволяют сохранять максимум полезных веществ без применения вредных химических растворителей.
                </p>
                <p>
                  Забота о здоровье людей — наш основной приоритет. Мы тщательно контролируем каждый этап производства, чтобы обеспечить соответствие всех наших продуктов строгим гигиеническим нормам. Наша цель — предоставлять натуральные, экологичные ингредиенты, которые помогут производителям создавать по-настоящему полезные и безопасные товары.
                </p>
              </div>
            </div>
          </section>

          {/* Раздел "Факты" */}
          <section id="facts" className="about-section scroll-fade">
            <h1>Научные факты</h1>

            <div className="about-block reverse scroll-fade">
              <img src="/about_us_1.jpg" alt="Лаборатория" />
              <div className="about-text">
                <p>
                  Лаборатория сверхкритической флюидной экстракции создана в 2023 году на базе Кемеровского государственного университета. Она занимается разработкой новых и оптимизацией существующих протоколов извлечения биологически активных веществ из различных источников.
                </p>
              </div>
            </div>

            <div className="about-block scroll-fade">
              <img src="/about_us_2.jpg" alt="Исследования" />
              <div className="about-text">
                <p>
                  Технология СКФЭ, использующая углекислый газ, является экологически безопасной и эффективной экстракционной техникой. Она позволяет получать концентраты с антиоксидантными и противовоспалительными свойствами, которые могут служить основой для создания функциональных продуктов питания.
                </p>
              </div>
            </div>
          </section>

          {/* Контакты */}
          <section id="contacts" className="contacts-section scroll-fade">
            <h1>Контакты</h1>
            <div className="contacts">
              <p><strong>Адрес:</strong> г. Кемерово, ул. Красная, 6</p>
              <p><strong>Телефон:</strong> +7 (3842) 58-00-00</p>
              <p><strong>Email:</strong> info@example.com</p>
            </div>
          </section>
        </div>
      </SideDecorLayout>
    </div>
  );
}

export default AboutUs;
