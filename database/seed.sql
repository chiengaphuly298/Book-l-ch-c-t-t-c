-- Demo-only credentials. Change them before any real deployment.
-- admin@atelier.local / Admin123!
-- stylist.le@atelier.local / Stylist123!
-- customer@atelier.local / Customer123!

INSERT INTO users (id, full_name, email, phone, password_hash, role)
VALUES
  ('10000000-0000-4000-8000-000000000001', 'Nguyễn Minh Anh', 'admin@atelier.local', '0901000001', crypt('Admin123!', gen_salt('bf')), 'admin'),
  ('10000000-0000-4000-8000-000000000002', 'Lê Minh Quân', 'stylist.le@atelier.local', '0901000002', crypt('Stylist123!', gen_salt('bf')), 'stylist'),
  ('10000000-0000-4000-8000-000000000003', 'Trần Gia Huy', 'customer@atelier.local', '0901000003', crypt('Customer123!', gen_salt('bf')), 'customer'),
  ('10000000-0000-4000-8000-000000000004', 'Phạm Quốc Bảo', 'stylist.bao@atelier.local', '0901000004', crypt('Stylist123!', gen_salt('bf')), 'stylist'),
  ('10000000-0000-4000-8000-000000000005', 'Vũ Đức Khoa', 'stylist.khoa@atelier.local', '0901000005', crypt('Stylist123!', gen_salt('bf')), 'stylist')
ON CONFLICT (email) DO NOTHING;

INSERT INTO services (id, name, slug, description, price_cents, duration_minutes, image_url, is_active)
VALUES
  ('20000000-0000-4000-8000-000000000001', 'Signature Cut', 'signature-cut', 'Tư vấn form mặt, cắt tạo kiểu và sấy hoàn thiện theo cá tính.', 28000000, 45, 'https://images.pexels.com/photos/3993448/pexels-photo-3993448.jpeg', true),
  ('20000000-0000-4000-8000-000000000002', 'Classic Fade', 'classic-fade', 'Fade sắc nét, đường viền gọn và styling matte tự nhiên.', 32000000, 60, 'https://images.pexels.com/photos/8552627/pexels-photo-8552627.jpeg', true),
  ('20000000-0000-4000-8000-000000000003', 'Beard Ritual', 'beard-ritual', 'Tỉa râu, khăn nóng và dưỡng ẩm da mặt trong một ritual thư giãn.', 22000000, 35, 'https://images.pexels.com/photos/9456810/pexels-photo-9456810.jpeg', true),
  ('20000000-0000-4000-8000-000000000004', 'Hot Towel Shave', 'hot-towel-shave', 'Cạo êm với khăn nóng, straight razor và aftershave dịu nhẹ.', 26000000, 40, 'https://images.pexels.com/photos/7447149/pexels-photo-7447149.jpeg', true),
  ('20000000-0000-4000-8000-000000000005', 'Executive Grooming', 'executive-grooming', 'Combo Signature Cut và Beard Ritual cho lịch trình bận rộn.', 42000000, 80, 'https://images.pexels.com/photos/3993448/pexels-photo-3993448.jpeg', true),
  ('20000000-0000-4000-8000-000000000006', 'Young Gentleman', 'young-gentleman', 'Form cắt nhẹ, dễ chăm sóc, phù hợp học sinh và sinh viên.', 18000000, 35, 'https://images.pexels.com/photos/20302331/pexels-photo-20302331.jpeg', true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO stylists (id, user_id, bio, avatar_url, rating, review_count)
VALUES
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 'Chuyên classic fade và những đường cắt sạch, gọn, có chủ đích.', 'https://images.pexels.com/photos/8552627/pexels-photo-8552627.jpeg', 4.9, 128),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000004', 'Tập trung vào texture tự nhiên và trải nghiệm tư vấn riêng cho từng khách.', 'https://images.pexels.com/photos/20302331/pexels-photo-20302331.jpeg', 4.8, 96),
  ('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000005', 'Một chút tối giản, một chút phá cách — luôn tìm đúng form dành cho bạn.', 'https://images.pexels.com/photos/19555674/pexels-photo-19555674.jpeg', 4.9, 84)
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO stylist_schedules (stylist_id, day_of_week, start_time, end_time, is_day_off)
SELECT s.id, d.day_of_week, '09:00', '19:00', false
FROM stylists s
CROSS JOIN (VALUES (1), (2), (3), (4), (5), (6)) AS d(day_of_week)
WHERE NOT EXISTS (
  SELECT 1 FROM stylist_schedules ss WHERE ss.stylist_id = s.id AND ss.day_of_week = d.day_of_week
);

INSERT INTO stylist_schedules (stylist_id, day_of_week, is_day_off)
SELECT s.id, 0, true
FROM stylists s
WHERE NOT EXISTS (
  SELECT 1 FROM stylist_schedules ss WHERE ss.stylist_id = s.id AND ss.day_of_week = 0
);

INSERT INTO stylist_schedules (stylist_id, specific_date, is_day_off)
SELECT '30000000-0000-4000-8000-000000000002', current_date + 5, true
WHERE NOT EXISTS (
  SELECT 1 FROM stylist_schedules ss
  WHERE ss.stylist_id = '30000000-0000-4000-8000-000000000002' AND ss.specific_date = current_date + 5
);

INSERT INTO bookings (
  id, customer_id, stylist_id, service_id, service_name_snapshot, price_cents_snapshot,
  duration_minutes_snapshot, starts_at, ends_at, status, notes
)
VALUES
  (
    '40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003',
    '30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000002',
    'Classic Fade', 32000000, 60, date_trunc('day', now()) + interval '1 day 10 hours',
    date_trunc('day', now()) + interval '1 day 11 hours', 'confirmed', 'Ưu tiên fade thấp, giữ texture trên đỉnh.'
  ),
  (
    '40000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000003',
    '30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001',
    'Signature Cut', 28000000, 45, date_trunc('day', now()) - interval '8 days 14 hours',
    date_trunc('day', now()) - interval '8 days 13 hours 15 minutes', 'completed', 'Tạo cảm giác gọn và trưởng thành.'
  ),
  (
    '40000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003',
    '30000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000004',
    'Hot Towel Shave', 26000000, 40, date_trunc('day', now()) - interval '30 days 10 hours',
    date_trunc('day', now()) - interval '30 days 9 hours 20 minutes', 'completed', NULL
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO reviews (booking_id, rating, comment)
VALUES
  ('40000000-0000-4000-8000-000000000002', 5, 'Không gian rất chỉn chu, Quân tư vấn đúng form mình cần.')
ON CONFLICT (booking_id) DO NOTHING;
