# Прототип для демонстрации пользователю декоративных товаров различных категорий в AR с помощью Three.js и WebXR (hit-test)

## О чём проект?
WebAR-приложение для розничной торговли позволяет пользователю просматривать каталог декоративных товаров, открывать карточку товара, загружать 3D-модель и её PBR-окружение из локальной базы данных через Java-бэкенд и размещать модель в дополненной реальности с помощью WebXR hit-test. Текущий прототип настроен на потолочный декор (гирлянда с оригами); размещение напольного декора — перспективное расширение.

## Какие технологии были задействованы?
* HTML
* CSS
* JavaScript
* Three.js
* WebXR API
* Java (JDK 17+)
* SQLite (JDBC)
* VS Code (Java Extension Pack)

## Как я могу запустить его?
1. Клонировать репозиторий:
   git clone https://github.com/I-chip-I/Development_of_an_AR_application_for_retail_trade
2. Создать папку `lib` в корне проекта и поместить туда JAR-файл sqlite-jdbc-3.53.2.0-natives-all.jar
3. В VS Code убедиться, что в `.vscode/settings.json` указано:
   "java.project.referencedLibraries": ["lib/**/*.jar"]
4. Создать файл базы данных `DB_for_decorative_items_retail.db` в корне проекта (например, с помощью DB Browser for SQLite), выполнив SQL-скрипты из папки `Test_database_for_decorative_items_retail_scripts/`.
5. Запустить Java-сервер: `Data_base_interaction_modules/Main.java`.
6. Открыть `index.html` через Live Server (или HTTPS-хостинг).
7. В каталоге открыть карточку товара, дождаться активации кнопки AR и нажать «Start AR».
8. Навести камеру на горизонтальную поверхность. При появлении маркера коснуться экрана для размещения модели.

Для проверки на ПК использовать Immersive Web Emulator в Chrome DevTools. 
Для iOS — EyeJack (Safari не поддерживает WebXR).

## Тестовые данные
SQL-скрипты создания и заполнения базы данных находятся в папке:  
`Test_database_for_decorative_items_retail_scripts/`

## Тесты
Ручные сценарии (6 случаев) описаны в таблице 38 отчёта.  
Статический анализ: ESLint (frontend), PMD (backend).
