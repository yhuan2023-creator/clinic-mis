USE clinic;

-- 科室 -----------------------------------------------------------------
INSERT IGNORE INTO department (id, code, name, sort_no) VALUES
  (1, 'PUNEI',  '普内科', 1),
  (2, 'PUWAI',  '普外科', 2),
  (3, 'ZHONGYI','中医科', 3);

-- 角色 -----------------------------------------------------------------
INSERT IGNORE INTO sys_role (id, code, name, data_scope, remark) VALUES
  (1, 'ADMIN',      '系统管理员', 'ALL',  '全部数据与系统配置'),
  (2, 'CASHIER',    '收费员',     'ALL',  '建档、挂号、收费、退费'),
  (3, 'DOCTOR',     '医师',       'DEPT', '接诊、诊断、处方、检验申请'),
  (4, 'PHARMACIST', '药房人员',   'ALL',  '核对已缴费处方并发药'),
  (5, 'LAB_TECH',   '检验技师',   'ALL',  '接收申请、采样、录入结果'),
  (6, 'NURSE',      '护士',       'DEPT', '分诊与生命体征'),
  (7, 'FINANCE',    '财务',       'ALL',  '对账、报表、日结查看'),
  (8, 'PATIENT',    '小程序患者', 'SELF', '线上预约、就诊人管理');

-- 权限点 ---------------------------------------------------------------
INSERT IGNORE INTO sys_permission (code, name, module) VALUES
  ('patient:view',        '查看患者',       'patient'),
  ('patient:create',      '建档',           'patient'),
  ('patient:update',      '修改患者资料',   'patient'),
  ('registration:view',   '查看挂号',       'registration'),
  ('registration:create', '挂号',           'registration'),
  ('registration:cancel', '退号',           'registration'),
  ('triage:operate',      '分诊处置',       'triage'),
  ('doctor:view',         '医生站查看',     'doctor'),
  ('doctor:diagnose',     '书写诊断',       'doctor'),
  ('doctor:prescribe',    '开处方/检验',    'doctor'),
  ('settlement:view',     '查看结算',       'settlement'),
  ('settlement:create',   '收费结算',       'settlement'),
  ('settlement:refund',   '退费冲正',       'settlement'),
  ('pharmacy:view',       '查看待发药',     'pharmacy'),
  ('pharmacy:dispense',   '发药',           'pharmacy'),
  ('lab:view',            '查看检验',       'lab'),
  ('lab:operate',         '检验操作',       'lab'),
  ('report:view',         '查看报表',       'report'),
  ('report:close',        '日结',           'report'),
  ('admin:user',          '用户管理',       'admin'),
  ('admin:drug',          '药品目录',       'admin'),
  ('admin:labitem',       '检验项目',       'admin'),
  ('admin:audit',         '审计日志',       'admin'),
  ('admin:config',        '系统参数',       'admin'),
  ('appointment:view',    '查看预约',       'appointment'),
  ('appointment:manage',  '排班管理',       'appointment'),
  ('appointment:checkin', '预约签到',       'appointment'),
  ('mp:appointment',      '线上预约',       'mp'),
  ('mp:patient',          '就诊人管理',     'mp');

-- 角色权限 -------------------------------------------------------------
INSERT IGNORE INTO sys_role_permission (role_id, permission_id)
SELECT r.id, p.id FROM sys_role r CROSS JOIN sys_permission p WHERE r.code = 'ADMIN';

INSERT IGNORE INTO sys_role_permission (role_id, permission_id)
SELECT r.id, p.id FROM sys_role r JOIN sys_permission p
  ON p.code IN ('patient:view','patient:create','patient:update',
                'registration:view','registration:create','registration:cancel',
                'settlement:view','settlement:create','settlement:refund',
                'report:view','report:close','triage:operate',
                'appointment:view','appointment:manage','appointment:checkin')
WHERE r.code = 'CASHIER';

INSERT IGNORE INTO sys_role_permission (role_id, permission_id)
SELECT r.id, p.id FROM sys_role r JOIN sys_permission p
  ON p.code IN ('patient:view','registration:view','doctor:view','doctor:diagnose',
                'doctor:prescribe','lab:view','settlement:view','report:view',
                'appointment:view')
WHERE r.code = 'DOCTOR';

INSERT IGNORE INTO sys_role_permission (role_id, permission_id)
SELECT r.id, p.id FROM sys_role r JOIN sys_permission p
  ON p.code IN ('patient:view','registration:view','pharmacy:view','pharmacy:dispense',
                'settlement:view')
WHERE r.code = 'PHARMACIST';

INSERT IGNORE INTO sys_role_permission (role_id, permission_id)
SELECT r.id, p.id FROM sys_role r JOIN sys_permission p
  ON p.code IN ('patient:view','registration:view','lab:view','lab:operate','doctor:view')
WHERE r.code = 'LAB_TECH';

INSERT IGNORE INTO sys_role_permission (role_id, permission_id)
SELECT r.id, p.id FROM sys_role r JOIN sys_permission p
  ON p.code IN ('patient:view','registration:view','triage:operate','doctor:view')
WHERE r.code = 'NURSE';

INSERT IGNORE INTO sys_role_permission (role_id, permission_id)
SELECT r.id, p.id FROM sys_role r JOIN sys_permission p
  ON p.code IN ('patient:view','registration:view','settlement:view','report:view','report:close')
WHERE r.code = 'FINANCE';

INSERT IGNORE INTO sys_role_permission (role_id, permission_id)
SELECT r.id, p.id FROM sys_role r JOIN sys_permission p
  ON p.code IN ('mp:appointment','mp:patient')
WHERE r.code = 'PATIENT';

-- 药品目录 -------------------------------------------------------------
INSERT IGNORE INTO drug (code, name, spec, unit, price, stock_qty, category) VALUES
  ('D001', '阿莫西林胶囊',       '0.25g*24粒',  '盒', 12.50, 200, '甲'),
  ('D002', '头孢克肟分散片',     '0.1g*12片',   '盒', 26.80, 150, '乙'),
  ('D003', '布洛芬缓释胶囊',     '0.3g*20粒',   '盒', 18.00, 180, '甲'),
  ('D004', '对乙酰氨基酚片',     '0.5g*20片',   '盒',  8.50, 260, '甲'),
  ('D005', '蒙脱石散',           '3g*10袋',     '盒', 15.00, 120, '甲'),
  ('D006', '奥美拉唑肠溶胶囊',   '20mg*14粒',   '盒', 21.50, 160, '乙'),
  ('D007', '硝苯地平控释片',     '30mg*7片',    '盒', 32.00, 90,  '甲'),
  ('D008', '二甲双胍片',         '0.5g*48片',   '盒', 16.80, 140, '甲'),
  ('D009', '阿托伐他汀钙片',     '20mg*7片',    '盒', 28.00, 100, '乙'),
  ('D010', '复方甘草片',         '100片',       '瓶',  9.80, 80,  '丙'),
  ('D011', '连花清瘟胶囊',       '0.35g*24粒',  '盒', 14.80, 110, '乙'),
  ('D012', '藿香正气口服液',     '10ml*10支',   '盒', 12.00, 130, '甲'),
  ('D013', '维生素C片',          '0.1g*100片',  '瓶',  6.50, 300, '丙'),
  ('D014', '氯雷他定片',         '10mg*6片',    '盒', 11.20, 170, '乙'),
  ('D015', '头孢拉定胶囊',       '0.25g*24粒',  '盒', 19.90, 60,  '乙');

-- 检验项目 -------------------------------------------------------------
INSERT IGNORE INTO lab_item (code, name, price, unit, ref_range) VALUES
  ('L001', '血常规',       25.00, '次', 'WBC 4-10×10^9/L'),
  ('L002', '尿常规',       20.00, '次', '阴性'),
  ('L003', '肝功能',       60.00, '次', 'ALT 7-40 U/L'),
  ('L004', '肾功能',       55.00, '次', 'Cr 44-106 μmol/L'),
  ('L005', '空腹血糖',      8.00, '次', '3.9-6.1 mmol/L'),
  ('L006', '血脂四项',     45.00, '次', 'TC <5.2 mmol/L'),
  ('L007', 'C反应蛋白',    30.00, '次', '0-10 mg/L'),
  ('L008', '心电图',       25.00, '次', '窦性心律'),
  ('L009', '腹部彩超',     80.00, '次', '未见异常'),
  ('L010', '幽门螺杆菌检测',40.00, '次', '阴性');

-- 系统参数 -------------------------------------------------------------
INSERT INTO sys_config (config_key, config_value, remark) VALUES
  ('clinic.name',          '仁心门诊部',       '机构名称'),
  ('clinic.address',       'XX 县 XX 镇 XX 路 1 号', '机构地址'),
  ('registration.fee',     '10.00',            '普通挂号费'),
  ('registration.fee.expert', '20.00',         '专家挂号费'),
  ('invoice.title',        '门诊收费票据',     '票据抬头'),
  ('insurance.mock.mode',  'NORMAL',           '医保模拟模式 NORMAL/FAIL/TIMEOUT/UNKNOWN'),
  ('insurance.coverage.jia',  '0.80',          '甲类药品模拟报销比例'),
  ('insurance.coverage.yi',   '0.60',          '乙类药品模拟报销比例'),
  ('insurance.coverage.bing', '0.00',          '丙类药品模拟报销比例'),
  ('appointment.advance.days', '7',             '可预约未来天数'),
  ('appointment.cancel.before.minutes', '120',  '就诊前多少分钟停止取消'),
  ('appointment.slot.minutes', '15',            '默认号源间隔（分钟）'),
  ('miniprogram.name',        '仁心门诊部',     '小程序展示机构名')
ON DUPLICATE KEY UPDATE config_value = VALUES(config_value);
