import { useEffect, useState, type FormEvent } from 'react';
import { useProductStore } from './store/useProductStore';

export function App() {
  const { productsState, creating, createError, fetchProducts, simulateError, addProduct } =
    useProductStore();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Периферия');
  const [price, setPrice] = useState('5990');
  const [description, setDescription] = useState('');
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);

  useEffect(() => {
    void fetchProducts(selectedCategory);
  }, [fetchProducts, selectedCategory]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormNotice(null);
    const trimmedTitle = title.trim();
    const trimmedCategory = category.trim();
    const trimmedDesc = description.trim();
    const numericPrice = Number(price);

    if (trimmedTitle.length < 2 || trimmedCategory.length < 2 || trimmedDesc.length < 5) {
      setFormNotice('Заполните название (от 2 симв.), категорию и описание (от 5 симв.).');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFormNotice('Цена должна быть больше 0.');
      return;
    }

    const ok = await addProduct({
      title: trimmedTitle,
      category: trimmedCategory,
      price: numericPrice,
      in_stock: true,
      description: trimmedDesc,
    });
    if (ok) {
      if (selectedCategory && selectedCategory.toLowerCase() !== trimmedCategory.toLowerCase()) {
        setSelectedCategory(undefined);
      }
      setTitle('');
      setDescription('');
      setFormNotice('Товар добавлен через POST /api/products.');
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand-mark">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M6 20V11a6 6 0 1 1 12 0v9"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
            <span>NEXORA</span>
          </div>

          <nav className="nav-list">
            <button
              type="button"
              className={!selectedCategory ? 'nav-item active' : 'nav-item'}
              onClick={() => setSelectedCategory(undefined)}
            >
              <span>⌂</span>
              <span>Все товары</span>
            </button>
            <button
              type="button"
              className={selectedCategory === 'Периферия' ? 'nav-item active' : 'nav-item'}
              onClick={() => setSelectedCategory('Периферия')}
            >
              <span>◫</span>
              <span>Периферия</span>
            </button>
            <button
              type="button"
              className={selectedCategory === 'Мониторы' ? 'nav-item active' : 'nav-item'}
              onClick={() => setSelectedCategory('Мониторы')}
            >
              <span>◎</span>
              <span>Мониторы</span>
            </button>
            <button
              type="button"
              className={selectedCategory === 'Аудио' ? 'nav-item active' : 'nav-item'}
              onClick={() => setSelectedCategory('Аудио')}
            >
              <span>♫</span>
              <span>Аудио</span>
            </button>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-mini-card">
            <div className="sidebar-mini-icon">⚡</div>
            <div>
              <div className="sidebar-mini-title">FastAPI + Zustand</div>
              <div className="sidebar-mini-sub">✦ Статус: {productsState.status}</div>
            </div>
          </div>
          <button
            type="button"
            className="btn-blue btn-full"
            onClick={() => void fetchProducts(selectedCategory)}
          >
            Обновить с API
          </button>
          <div className="sidebar-caption">КТ4 · Axios + Pydantic + CORS</div>
        </div>
      </aside>

      <div className="main-area">
        <div className="topbar">
          <span className="topbar-brand">NEXORA · KT4 API</span>
          <button
            type="button"
            className="icon-circle-btn"
            style={{ cursor: 'pointer' }}
            title="Обновить данные с API"
            onClick={() => void fetchProducts(selectedCategory)}
          >
            ↻
          </button>
        </div>

        <main className="content-wrap">
          <section className="hero">
            <div className="hero-emblem" aria-hidden="true">
              <svg width="56" height="56" viewBox="0 0 64 64" fill="none">
                <path
                  d="M18 52V28a14 14 0 1 1 28 0v24"
                  stroke="#E2EEFF"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className="eyebrow">NEXORA · FASTAPI + ZUSTAND</div>
            <h1 className="hero-title">API, который просто работает.</h1>
            <p className="hero-subtitle">
              Типизированный Axios-клиент, discriminated union (idle / loading / error / success) и
              глобальное хранилище Zustand с реальным FastAPI.
            </p>
            <div className="hero-cta-stack">
              <button
                type="button"
                className="btn-white btn-full"
                onClick={() => void fetchProducts(selectedCategory)}
              >
                Загрузить данные с FastAPI →
              </button>
              <button
                type="button"
                className="btn-blue btn-full"
                onClick={() => void simulateError()}
              >
                Проверить состояние ошибки (HTTP 500)
              </button>
            </div>

            <div className="feature-bar">
              <div className="feature-cell">
                <div style={{ color: '#a78bfa' }}>∞</div>
                <div className="feature-title">Axios</div>
                <div className="feature-sub">baseURL + типы</div>
              </div>
              <div className="feature-cell">
                <div style={{ color: '#38a7f0' }}>⌘</div>
                <div className="feature-title">Zustand</div>
                <div className="feature-sub">Хранилище + fetch</div>
              </div>
              <div className="feature-cell">
                <div style={{ color: '#4ade80' }}>◎</div>
                <div className="feature-title">Union State</div>
                <div className="feature-sub">loading / error / data</div>
              </div>
            </div>
          </section>

          <section className="card form-card">
            <div className="eyebrow">01 · ДОБАВЛЕНИЕ В FASTAPI</div>
            <form onSubmit={(e) => void handleSubmit(e)} className="form-grid">
              <input
                type="text"
                placeholder="Название товара"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                minLength={2}
              />
              <input
                type="text"
                placeholder="Категория"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              />
              <input
                type="number"
                placeholder="Цена"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                min={1}
              />
              <input
                type="text"
                placeholder="Описание товара"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                minLength={5}
              />
              <button type="submit" className="btn-white" disabled={creating}>
                {creating ? 'Отправка...' : 'Создать →'}
              </button>
            </form>
            {formNotice && <p className="status-ok" style={{ marginTop: '10px' }}>{formNotice}</p>}
            {createError && <p className="error-text">Ошибка создания: {createError}</p>}
          </section>

          <section>
            <div className="section-head">
              <span className="eyebrow">02 · ДАННЫЕ ИЗ FASTAPI</span>
            </div>

            {productsState.status === 'idle' && (
              <div className="state-box">Нажмите «Загрузить данные с FastAPI».</div>
            )}

            {productsState.status === 'loading' && (
              <div className="state-box">Загрузка данных с FastAPI-сервера...</div>
            )}

            {productsState.status === 'error' && (
              <div className="state-box error-box">
                <p style={{ marginTop: 0 }}>Ошибка загрузки: {productsState.error}</p>
                <button
                  type="button"
                  className="btn-white"
                  onClick={() => void fetchProducts(selectedCategory)}
                >
                  Повторить запрос →
                </button>
              </div>
            )}

            {productsState.status === 'success' && (
              <div className="grid">
                {productsState.data.map((product, idx) => {
                  const featured = idx === 1;
                  return (
                    <article key={product.id} className={featured ? 'card card-featured' : 'card'}>
                      <div className="card-top">
                        <span className="pill-badge">
                          {featured ? 'Популярно' : `#${product.id}`}
                        </span>
                        {featured && <span className="check-dot">✓</span>}
                      </div>
                      <div className="card-category">{product.category}</div>
                      <h3 style={{ margin: '6px 0 0' }}>{product.title}</h3>
                      <p className="price">{product.price.toLocaleString('ru-RU')} ₽</p>
                      <p className="muted">{product.description}</p>
                      <p className={product.in_stock ? 'status-ok' : 'status-out'}>
                        {product.in_stock ? '● В наличии' : '● Нет в наличии'}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
