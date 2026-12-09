PRAGMA foreign_keys = ON;

--
-- НЕЗАВИСИМЫЕ СПРАВОЧНИКИ
--


CREATE TABLE decor_type (
  id integer NOT NULL PRIMARY KEY AUTOINCREMENT,
  name varchar(100) NOT NULL UNIQUE CONSTRAINT chk_decor_type_name_length CHECK (length(name) >= 5),
  displacement integer NOT NULL DEFAULT 0,
  description varchar(500)
);


CREATE TABLE decor_variety (
  id integer NOT NULL PRIMARY KEY AUTOINCREMENT,
  name varchar(100) NOT NULL UNIQUE CONSTRAINT chk_decor_variety_name_length CHECK (length(name) >= 4),
  description varchar(500)
);


CREATE TABLE payment_method (
  id integer NOT NULL PRIMARY KEY AUTOINCREMENT,
  name varchar(100) NOT NULL UNIQUE CONSTRAINT chk_payment_method_name_length CHECK (length(name) >= 4),
  description varchar(500)
);


CREATE TABLE payment_status (
  id integer NOT NULL PRIMARY KEY AUTOINCREMENT,
  name varchar(100) NOT NULL UNIQUE CONSTRAINT chk_payment_status_name_length CHECK (length(name) >= 4),
  description varchar(500)
);


--
-- КЛЮЧЕВЫЕ ОБЪЕКТЫ
--


CREATE TABLE manufacturer (
  id integer NOT NULL PRIMARY KEY AUTOINCREMENT,
  name varchar(100) NOT NULL,
  inn varchar(10) NOT NULL UNIQUE CONSTRAINT chk_inn_length CHECK (length(inn) = 10)
);


CREATE TABLE manufacturer_phone_number (
  id integer NOT NULL PRIMARY KEY AUTOINCREMENT,
  manufacturer_id integer NOT NULL,
  phone_number varchar(20) NOT NULL UNIQUE CONSTRAINT chk_manufacturer_phone_number_length CHECK (length(phone_number) = 11),

  CONSTRAINT manufacturer_phone_number_id_fk FOREIGN KEY (manufacturer_id) REFERENCES manufacturer (id) ON DELETE CASCADE
);


CREATE TABLE decor_item (
  id integer NOT NULL PRIMARY KEY AUTOINCREMENT,
  name varchar(100) NOT NULL,
  photo varchar(500) NOT NULL,
  article_number varchar(20) NOT NULL UNIQUE CONSTRAINT chk_article_number_length CHECK (length(article_number) = 10),
  decor_type_id integer NOT NULL,
  decor_variety_id integer NOT NULL,
  manufacturer_id integer NOT NULL,
  color varchar(100) NOT NULL,
  material varchar(100) NOT NULL,
  size varchar(100) NOT NULL,
  price numeric(10,2) NOT NULL DEFAULT 0.00 CONSTRAINT chk_decor_item_price CHECK (price >= 0),
  
  CONSTRAINT decor_item_type_id_fk FOREIGN KEY (decor_type_id) REFERENCES decor_type (id) ON DELETE RESTRICT,
  CONSTRAINT decor_item_variety_id_fk FOREIGN KEY (decor_variety_id) REFERENCES decor_variety (id) ON DELETE RESTRICT,
  CONSTRAINT decor_item_manufacturer_id_fk FOREIGN KEY (manufacturer_id) REFERENCES  manufacturer (id) ON DELETE CASCADE
);


CREATE TABLE decor_model (
  id integer NOT NULL PRIMARY KEY AUTOINCREMENT,
  decor_item_id integer NOT NULL UNIQUE,
  model varchar(500) NOT NULL,
  scale numeric(10,2) NOT NULL DEFAULT 0 CONSTRAINT chk_model_scale CHECK (scale >= 0),
  environment varchar(500) NOT NULL,

  CONSTRAINT decor_item_model_id_fk FOREIGN KEY (decor_item_id) REFERENCES decor_item (id) ON DELETE CASCADE
);


CREATE TABLE stock (
  id integer NOT NULL PRIMARY KEY AUTOINCREMENT,
  decor_item_id integer NOT NULL UNIQUE,
  quantity integer NOT NULL DEFAULT 0 CONSTRAINT chk_decor_item_quantity CHECK (quantity >= 0),

  CONSTRAINT decor_item_stock_id_fk FOREIGN KEY (decor_item_id) REFERENCES decor_item (id) ON DELETE CASCADE
);


CREATE TABLE client (
  id integer NOT NULL PRIMARY KEY AUTOINCREMENT,
  last_name varchar(50) NOT NULL,
  first_name varchar(50) NOT NULL,
  middle_name varchar(50),
  phone_number varchar(20) NOT NULL UNIQUE CONSTRAINT chk_client_phone_number_length CHECK (length(phone_number) = 11)
);


CREATE TABLE cart (
  id integer NOT NULL PRIMARY KEY AUTOINCREMENT,
  client_id integer NOT NULL UNIQUE,

  CONSTRAINT client_cart_id_fk FOREIGN KEY (client_id) REFERENCES client (id) ON DELETE CASCADE
);


--
-- ДОКУМЕНТЫ И РЕГИСТРЫ
--


CREATE TABLE "order" (
  id integer NOT NULL PRIMARY KEY AUTOINCREMENT,
  client_id integer NOT NULL,
  delivery_address varchar(500) NOT NULL CONSTRAINT chk_delivery_address_length CHECK (length(delivery_address) >= 5),
  payment_method_id integer NOT NULL,
  payment_status_id integer NOT NULL,

  CONSTRAINT order_payment_method_id_fk FOREIGN KEY (payment_method_id) REFERENCES payment_method (id) ON DELETE RESTRICT,
  CONSTRAINT order_payment_status_id_fk FOREIGN KEY (payment_status_id) REFERENCES payment_status (id) ON DELETE RESTRICT,
  CONSTRAINT client_order_id_fk FOREIGN KEY (client_id) REFERENCES client (id) ON DELETE CASCADE
);


--
-- ПРОМЕЖУТОЧНЫЕ ТАБЛИЦЫ (позиции документов и связи M:N)
--


CREATE TABLE cart_item (
  cart_id integer NOT NULL,
  decor_item_id integer NOT NULL,
  quantity integer NOT NULL DEFAULT 1 CONSTRAINT chk_cart_item_quantity CHECK (quantity > 0),
  price numeric(10,2) NOT NULL CONSTRAINT chk_cart_item_price CHECK (price > 0),
  PRIMARY KEY (cart_id, decor_item_id),

  CONSTRAINT cart_item_cart_id_fk FOREIGN KEY (cart_id) REFERENCES cart (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT cart_item_decor_item_id_fk FOREIGN KEY (decor_item_id) REFERENCES decor_item (id) ON DELETE CASCADE ON UPDATE CASCADE
);


CREATE TABLE order_item (
  order_id integer NOT NULL,
  decor_item_id integer NOT NULL,
  quantity integer NOT NULL DEFAULT 1 CONSTRAINT chk_order_item_quantity CHECK (quantity > 0),
  price numeric(10,2) NOT NULL CONSTRAINT chk_order_item_price CHECK (price > 0),
  PRIMARY KEY (order_id, decor_item_id),

  CONSTRAINT order_item_order_id_fk FOREIGN KEY (order_id) REFERENCES "order" (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT order_item_decor_item_id_fk FOREIGN KEY (decor_item_id) REFERENCES decor_item (id) ON DELETE CASCADE ON UPDATE CASCADE
);