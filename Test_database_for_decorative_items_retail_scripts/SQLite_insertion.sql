PRAGMA foreign_keys = ON;

--
-- НЕЗАВИСИМЫЕ СПРАВОЧНИКИ
--


INSERT INTO decor_type (name, displacement, description) VALUES
  ('Ceiling decor', 2, NULL),
  ('Floor decor', 0, NULL);


INSERT INTO decor_variety (name, description) VALUES
  ('Balloons', NULL),
  ('Flower decor', NULL),
  ('Garlands', NULL),
  ('Lamps', NULL);


INSERT INTO payment_method (name, description) VALUES
  ('Bank transfer', NULL),
  ('Card', NULL),
  ('Cash', NULL);


INSERT INTO payment_status (name, description) VALUES
  ('Awaiting payment', NULL),
  ('Paid', NULL),
  ('Unpaid', NULL);


--
-- КЛЮЧЕВЫЕ ОБЪЕКТЫ
--


INSERT INTO manufacturer (name, inn) VALUES
  ('Some manufacturer', '0000000000');


INSERT INTO manufacturer_phone_number (manufacturer_id, phone_number) VALUES
  (1, '80000000000'),
  (1, '80000000001');


INSERT INTO decor_item (name, photo, article_number, decor_type_id, decor_variety_id, manufacturer_id, color, material, size, price) VALUES
  ('Origami garland', './path_placeholder/photo.png', '0000000001', 1, 3, 1, 'multicolour', 'paper', '0,35 m × 0,35 m × 1 m', 300.00),
  ('Old kerosene lamp', './path_placeholder/another_photo.png', '0000000002', 2, 4, 1, 'copper', 'metal', '0,13 m × 0,13 m × 0,38 m', 680.00);


INSERT INTO decor_model (decor_item_id, model, scale, environment) VALUES
  (1, './Models_and_tools/origami_paper_crane_on_string.glb', 0.5, './Models_and_tools/ferndale_studio_01_1k.hdr'),
  (2, './Models_and_tools/rusty_kerosene_lamp.glb', 0, './Models_and_tools/ferndale_studio_01_1k.hdr');


INSERT INTO stock (decor_item_id, quantity)  VALUES
  (1, 100),
  (2, 100);


INSERT INTO client (last_name, first_name, middle_name, phone_number) VALUES
  ('Ivanov', 'Ivan', 'Ivanovich', '80000000002');


INSERT INTO cart (client_id) VALUES
  (1);


--
-- ДОКУМЕНТЫ И РЕГИСТРЫ
--


INSERT INTO "order" (client_id, delivery_address, payment_method_id, payment_status_id) VALUES
  (1, 'ul. Lenina, d. 19, k. 2, kv. 2', 2, 1);


--
-- ПРОМЕЖУТОЧНЫЕ ТАБЛИЦЫ (позиции документов и связи M:N)
--


INSERT INTO cart_item (cart_id,  decor_item_id, quantity, price) VALUES
  (1, 1, 50, 300.00);


INSERT INTO order_item (order_id,  decor_item_id, quantity, price) VALUES
  (1, 1, 50, 300.00);