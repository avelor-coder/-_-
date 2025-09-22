# СКАН - React приложение

Это React-версия сервиса по поиску публикаций о компании по ИНН.

## Установка и запуск

1. Установите зависимости:
```bash
npm install
```

2. Запустите приложение в режиме разработки:
```bash
npm start
```

Приложение откроется в браузере по адресу [http://localhost:3000](http://localhost:3000).

## Структура проекта

- `src/components/` - React компоненты (Header, Footer)
- `src/pages/` - Страницы приложения (HomePage, AuthPage, SearchPage, ResultsPage)
- `src/styles/` - CSS стили
- `public/` - Статические файлы (изображения, иконки)

## Функциональность

- **Главная страница** - информация о сервисе, тарифы
- **Авторизация** - вход в систему через API
- **Поиск** - форма поиска публикаций с валидацией
- **Результаты** - отображение найденных документов

## API интеграция

Приложение интегрировано с API СКАН:
- Авторизация: `https://gateway.scan-interfax.ru/api/v1/account/login`
- Поиск гистограмм: `https://gateway.scan-interfax.ru/api/v1/objectsearch/histograms`
- Поиск публикаций: `https://gateway.scan-interfax.ru/api/v1/objectsearch`
- Получение документов: `https://gateway.scan-interfax.ru/api/v1/documents`

## Технологии

- React 18
- React Router DOM
- CSS3 с адаптивным дизайном
- Fetch API для HTTP запросов