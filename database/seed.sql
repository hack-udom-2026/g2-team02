INSERT INTO homework (title) SELECT 'อ่านหนังสือวิชาวิทยาศาสตร์ บทที่ 3' WHERE NOT EXISTS (SELECT 1 FROM homework WHERE title = 'อ่านหนังสือวิชาวิทยาศาสตร์ บทที่ 3');
INSERT INTO homework (title) SELECT 'ทำใบงานคณิตศาสตร์เรื่องสมการ' WHERE NOT EXISTS (SELECT 1 FROM homework WHERE title = 'ทำใบงานคณิตศาสตร์เรื่องสมการ');
INSERT INTO homework (title) SELECT 'เรียบเรียงคำศัพท์ภาษาไทย 20 คำ' WHERE NOT EXISTS (SELECT 1 FROM homework WHERE title = 'เรียบเรียงคำศัพท์ภาษาไทย 20 คำ');
