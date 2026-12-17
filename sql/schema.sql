-- =====================================================================
-- 门诊医疗与医保实时结算系统 · MySQL 8.0 结构
-- 字符集 utf8mb4 / 引擎 InnoDB
-- 说明：金额统一 DECIMAL(12,2)；时间统一 DATETIME；敏感字段以 *_cipher 密文
--       + *_hash HMAC 盲索引存储，任何明文都不落库。
-- =====================================================================

CREATE DATABASE IF NOT EXISTS clinic
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE clinic;

-- ---------------------------------------------------------------------
-- 基础与权限
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS department (
  id          BIGINT       NOT NULL AUTO_INCREMENT,
  code        VARCHAR(32)  NOT NULL,
  name        VARCHAR(64)  NOT NULL,
  sort_no     INT          NOT NULL DEFAULT 0,
  status      TINYINT      NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uk_dept_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='科室';

CREATE TABLE IF NOT EXISTS sys_user (
  id            BIGINT       NOT NULL AUTO_INCREMENT,
  username      VARCHAR(64)  NOT NULL,
  password      VARCHAR(100) NOT NULL,
  real_name     VARCHAR(64)  NOT NULL,
  phone         VARCHAR(32)  DEFAULT NULL,
  dept_id       BIGINT       DEFAULT NULL,
  status        TINYINT      NOT NULL DEFAULT 1,
  last_login_at DATETIME     DEFAULT NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_user_name (username),
  KEY idx_user_dept (dept_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统用户';

CREATE TABLE IF NOT EXISTS sys_role (
  id         BIGINT      NOT NULL AUTO_INCREMENT,
  code       VARCHAR(32) NOT NULL,
  name       VARCHAR(64) NOT NULL,
  data_scope VARCHAR(16) NOT NULL DEFAULT 'SELF' COMMENT 'ALL/DEPT/SELF',
  remark     VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_role_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色';

CREATE TABLE IF NOT EXISTS sys_user_role (
  user_id BIGINT NOT NULL,
  role_id BIGINT NOT NULL,
  PRIMARY KEY (user_id, role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户角色';

CREATE TABLE IF NOT EXISTS sys_permission (
  id     BIGINT      NOT NULL AUTO_INCREMENT,
  code   VARCHAR(64) NOT NULL,
  name   VARCHAR(64) NOT NULL,
  module VARCHAR(32) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_perm_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='权限点';

CREATE TABLE IF NOT EXISTS sys_role_permission (
  role_id       BIGINT NOT NULL,
  permission_id BIGINT NOT NULL,
  PRIMARY KEY (role_id, permission_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色权限';

CREATE TABLE IF NOT EXISTS biz_sequence (
  seq_key   VARCHAR(32) NOT NULL,
  seq_date  DATE        NOT NULL,
  seq_value BIGINT      NOT NULL DEFAULT 0,
  PRIMARY KEY (seq_key, seq_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='业务单号序列';

CREATE TABLE IF NOT EXISTS sys_config (
  id           BIGINT       NOT NULL AUTO_INCREMENT,
  config_key   VARCHAR(64)  NOT NULL,
  config_value VARCHAR(512) NOT NULL,
  remark       VARCHAR(255) DEFAULT NULL,
  updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_config_key (config_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统参数';

-- ---------------------------------------------------------------------
-- 患者 / 挂号 / 分诊
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS patient (
  id                 BIGINT       NOT NULL AUTO_INCREMENT,
  patient_no         VARCHAR(32)  NOT NULL,
  name               VARCHAR(64)  NOT NULL,
  gender             CHAR(1)      NOT NULL COMMENT 'M/F',
  birth_date         DATE         DEFAULT NULL,
  id_card_cipher     VARCHAR(255) DEFAULT NULL,
  id_card_hash       CHAR(64)     DEFAULT NULL,
  phone_cipher       VARCHAR(255) DEFAULT NULL,
  phone_hash         CHAR(64)     DEFAULT NULL,
  insurance_no_cipher VARCHAR(255) DEFAULT NULL,
  insurance_no_hash  CHAR(64)     DEFAULT NULL,
  card_no_cipher     VARCHAR(255) DEFAULT NULL,
  card_no_hash       CHAR(64)     DEFAULT NULL,
  address            VARCHAR(255) DEFAULT NULL,
  status             TINYINT      NOT NULL DEFAULT 1,
  created_by         BIGINT       DEFAULT NULL,
  created_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_patient_no (patient_no),
  UNIQUE KEY uk_patient_idcard (id_card_hash),
  KEY idx_patient_phone (phone_hash),
  KEY idx_patient_ins (insurance_no_hash),
  KEY idx_patient_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='患者（敏感字段加密）';

CREATE TABLE IF NOT EXISTS registration (
  id              BIGINT       NOT NULL AUTO_INCREMENT,
  reg_no          VARCHAR(32)  NOT NULL,
  patient_id      BIGINT       NOT NULL,
  dept_id         BIGINT       NOT NULL,
  doctor_id       BIGINT       DEFAULT NULL,
  visit_type      VARCHAR(16)  NOT NULL DEFAULT 'GENERAL' COMMENT 'GENERAL/EXPERT',
  visit_date      DATE         NOT NULL,
  queue_no        INT          NOT NULL DEFAULT 0,
  status          VARCHAR(20)  NOT NULL DEFAULT 'WAITING' COMMENT 'WAITING/IN_TREATMENT/FINISHED/CANCELLED',
  reg_fee         DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  reg_paid        TINYINT      NOT NULL DEFAULT 0,
  reg_refunded    TINYINT      NOT NULL DEFAULT 0,
  chief_complaint VARCHAR(255) DEFAULT NULL,
  created_by      BIGINT       DEFAULT NULL,
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_reg_no (reg_no),
  KEY idx_reg_day_dept (visit_date, dept_id, status),
  KEY idx_reg_patient (patient_id),
  KEY idx_reg_doctor (doctor_id, visit_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='挂号';

CREATE TABLE IF NOT EXISTS triage_record (
  id              BIGINT       NOT NULL AUTO_INCREMENT,
  registration_id BIGINT       NOT NULL,
  patient_id      BIGINT       NOT NULL,
  triage_level    VARCHAR(8)   NOT NULL COMMENT '1/2/3/4',
  chief_complaint VARCHAR(255) DEFAULT NULL,
  temperature     DECIMAL(4,1) DEFAULT NULL,
  pulse           INT          DEFAULT NULL,
  breathing       INT          DEFAULT NULL,
  blood_pressure  VARCHAR(20)  DEFAULT NULL,
  nurse_id        BIGINT       DEFAULT NULL,
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_triage_reg (registration_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分诊';

-- ---------------------------------------------------------------------
-- 诊疗 / 处方 / 检验
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS diagnosis (
  id                    BIGINT       NOT NULL AUTO_INCREMENT,
  registration_id       BIGINT       NOT NULL,
  patient_id            BIGINT       NOT NULL,
  doctor_id             BIGINT       NOT NULL,
  icd_code              VARCHAR(32)  DEFAULT NULL,
  icd_name              VARCHAR(128) DEFAULT NULL,
  diagnosis_text_cipher TEXT         DEFAULT NULL,
  created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_diag_reg (registration_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='诊断（病历文本加密）';

CREATE TABLE IF NOT EXISTS drug (
  id             BIGINT        NOT NULL AUTO_INCREMENT,
  code           VARCHAR(32)   NOT NULL,
  name           VARCHAR(128)  NOT NULL,
  spec           VARCHAR(64)   DEFAULT NULL,
  unit           VARCHAR(16)   NOT NULL DEFAULT '盒',
  price          DECIMAL(12,2) NOT NULL,
  stock_qty      INT           NOT NULL DEFAULT 0,
  category       VARCHAR(16)   NOT NULL DEFAULT '甲' COMMENT '甲/乙/丙',
  status         TINYINT       NOT NULL DEFAULT 1,
  created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_drug_code (code),
  KEY idx_drug_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='药品目录';

CREATE TABLE IF NOT EXISTS prescription (
  id                BIGINT        NOT NULL AUTO_INCREMENT,
  prescription_no   VARCHAR(32)   NOT NULL,
  registration_id   BIGINT        NOT NULL,
  patient_id        BIGINT        NOT NULL,
  doctor_id         BIGINT        NOT NULL,
  prescription_type VARCHAR(16)   NOT NULL DEFAULT 'WESTERN' COMMENT 'WESTERN/CHINESE',
  status            VARCHAR(20)   NOT NULL DEFAULT 'UNPAID' COMMENT 'UNPAID/PAID/DISPENSED/CANCELLED',
  total_amount      DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  insurance_amount  DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  self_amount       DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  settle_type       VARCHAR(16)   DEFAULT NULL COMMENT 'INSURANCE/SELF',
  remark_cipher     TEXT          DEFAULT NULL,
  created_at        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_prescription_no (prescription_no),
  KEY idx_presc_reg (registration_id),
  KEY idx_presc_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='处方';

CREATE TABLE IF NOT EXISTS prescription_item (
  id              BIGINT        NOT NULL AUTO_INCREMENT,
  prescription_id BIGINT        NOT NULL,
  drug_id         BIGINT        NOT NULL,
  drug_name       VARCHAR(128)  NOT NULL,
  spec            VARCHAR(64)   DEFAULT NULL,
  unit            VARCHAR(16)   DEFAULT NULL,
  price           DECIMAL(12,2) NOT NULL,
  quantity        INT           NOT NULL,
  amount          DECIMAL(12,2) NOT NULL,
  usage_text      VARCHAR(128)  DEFAULT NULL,
  dosage          VARCHAR(64)   DEFAULT NULL,
  days            INT           DEFAULT NULL,
  PRIMARY KEY (id),
  KEY idx_presc_item_pid (prescription_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='处方明细';

CREATE TABLE IF NOT EXISTS lab_item (
  id        BIGINT        NOT NULL AUTO_INCREMENT,
  code      VARCHAR(32)   NOT NULL,
  name      VARCHAR(128)  NOT NULL,
  price     DECIMAL(12,2) NOT NULL,
  unit      VARCHAR(16)   DEFAULT NULL,
  ref_range VARCHAR(64)   DEFAULT NULL,
  status    TINYINT       NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uk_lab_item_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='检验项目';

CREATE TABLE IF NOT EXISTS lab_order (
  id              BIGINT        NOT NULL AUTO_INCREMENT,
  order_no        VARCHAR(32)   NOT NULL,
  registration_id BIGINT        NOT NULL,
  patient_id      BIGINT        NOT NULL,
  doctor_id       BIGINT        NOT NULL,
  status          VARCHAR(20)   NOT NULL DEFAULT 'APPLIED' COMMENT 'APPLIED/ACCEPTED/SAMPLED/REPORTED/CANCELLED',
  total_amount    DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  settle_type     VARCHAR(16)   DEFAULT NULL,
  paid            TINYINT       NOT NULL DEFAULT 0,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_lab_order_no (order_no),
  KEY idx_lab_reg (registration_id),
  KEY idx_lab_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='检验申请单';

CREATE TABLE IF NOT EXISTS lab_order_item (
  id          BIGINT        NOT NULL AUTO_INCREMENT,
  order_id    BIGINT        NOT NULL,
  lab_item_id BIGINT        NOT NULL,
  item_name   VARCHAR(128)  NOT NULL,
  price       DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_lab_item_oid (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='检验申请明细';

CREATE TABLE IF NOT EXISTS lab_result (
  id           BIGINT       NOT NULL AUTO_INCREMENT,
  order_id     BIGINT       NOT NULL,
  lab_item_id  BIGINT       NOT NULL,
  result_value VARCHAR(128) NOT NULL,
  unit         VARCHAR(16)  DEFAULT NULL,
  ref_range    VARCHAR(64)  DEFAULT NULL,
  abnormal_flag VARCHAR(8)  NOT NULL DEFAULT 'NORMAL' COMMENT 'NORMAL/HIGH/LOW',
  technician_id BIGINT      DEFAULT NULL,
  reported_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  remark       VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (id),
  KEY idx_lab_result_oid (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='检验结果';

-- ---------------------------------------------------------------------
-- 结算 / 医保 / 票据 / 退费
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS settle_order (
  id                  BIGINT        NOT NULL AUTO_INCREMENT,
  settle_no           VARCHAR(32)   NOT NULL,
  biz_type            VARCHAR(20)   NOT NULL COMMENT 'PRESCRIPTION/LAB',
  biz_id              BIGINT        NOT NULL,
  biz_no              VARCHAR(32)   NOT NULL,
  registration_id     BIGINT        NOT NULL,
  patient_id          BIGINT        NOT NULL,
  settle_type         VARCHAR(16)   NOT NULL COMMENT 'INSURANCE/SELF',
  status              VARCHAR(20)   NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING/SETTLING/SUCCESS/FAILED/UNKNOWN/REVERSED',
  total_amount        DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  insurance_amount    DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  self_amount         DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  request_no          VARCHAR(64)   NOT NULL COMMENT '医保结算请求号，幂等键',
  insurance_trade_no  VARCHAR(64)   DEFAULT NULL,
  insurance_settle_no VARCHAR(64)   DEFAULT NULL,
  fail_code           VARCHAR(32)   DEFAULT NULL,
  fail_reason         VARCHAR(255)  DEFAULT NULL,
  cashier_id          BIGINT        DEFAULT NULL,
  paid_at             DATETIME      DEFAULT NULL,
  reversed_at         DATETIME      DEFAULT NULL,
  version             INT           NOT NULL DEFAULT 0,
  success_key         VARCHAR(64) GENERATED ALWAYS AS
                      (CASE WHEN status = 'SUCCESS' THEN CONCAT(biz_type, ':', biz_id) ELSE NULL END) STORED,
  created_at          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_settle_no (settle_no),
  UNIQUE KEY uk_settle_request (request_no),
  UNIQUE KEY uk_settle_success (success_key),
  KEY idx_settle_biz (biz_type, biz_id),
  KEY idx_settle_paid (paid_at, cashier_id),
  KEY idx_settle_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='结算单';

CREATE TABLE IF NOT EXISTS settle_detail (
  id         BIGINT        NOT NULL AUTO_INCREMENT,
  settle_id  BIGINT        NOT NULL,
  item_type  VARCHAR(20)   NOT NULL COMMENT 'DRUG/LAB',
  item_id    BIGINT        DEFAULT NULL,
  item_name  VARCHAR(128)  NOT NULL,
  spec       VARCHAR(64)   DEFAULT NULL,
  unit_price DECIMAL(12,2) NOT NULL,
  quantity   INT           NOT NULL DEFAULT 1,
  amount     DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_settle_detail_sid (settle_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='结算明细快照';

CREATE TABLE IF NOT EXISTS insurance_request_log (
  id            BIGINT       NOT NULL AUTO_INCREMENT,
  settle_id     BIGINT       DEFAULT NULL,
  request_no    VARCHAR(64)  NOT NULL,
  trade_no      VARCHAR(64)  DEFAULT NULL,
  api_code      VARCHAR(32)  NOT NULL COMMENT 'PRE_SETTLE/SETTLE/QUERY/REVERSE',
  request_body  TEXT,
  response_body TEXT,
  http_status   INT          DEFAULT NULL,
  status        VARCHAR(20)  NOT NULL COMMENT 'SUCCESS/FAILED/TIMEOUT/UNKNOWN',
  amount        DECIMAL(12,2) DEFAULT NULL,
  cost_ms       INT          DEFAULT NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_ins_request (request_no),
  KEY idx_ins_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='医保接口报文流水';

CREATE TABLE IF NOT EXISTS refund_order (
  id                  BIGINT        NOT NULL AUTO_INCREMENT,
  refund_no           VARCHAR(32)   NOT NULL,
  settle_id           BIGINT        NOT NULL,
  refund_type         VARCHAR(16)   NOT NULL COMMENT 'INSURANCE/SELF',
  amount              DECIMAL(12,2) NOT NULL,
  insurance_amount    DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  self_amount         DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  status              VARCHAR(20)   NOT NULL COMMENT 'PENDING/REVERSED/SUCCESS/FAILED/MANUAL',
  reason              VARCHAR(255)  DEFAULT NULL,
  operator_id         BIGINT        DEFAULT NULL,
  insurance_trade_no  VARCHAR(64)   DEFAULT NULL,
  fail_reason         VARCHAR(255)  DEFAULT NULL,
  success_key         BIGINT GENERATED ALWAYS AS
                      (CASE WHEN status = 'SUCCESS' THEN settle_id ELSE NULL END) STORED,
  created_at          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_refund_no (refund_no),
  UNIQUE KEY uk_refund_success (success_key),
  KEY idx_refund_settle (settle_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='退费单';

CREATE TABLE IF NOT EXISTS invoice (
  id           BIGINT        NOT NULL AUTO_INCREMENT,
  invoice_no   VARCHAR(32)   NOT NULL,
  settle_id    BIGINT        NOT NULL,
  patient_name VARCHAR(64)   NOT NULL,
  amount       DECIMAL(12,2) NOT NULL,
  status       VARCHAR(16)   NOT NULL DEFAULT 'NORMAL' COMMENT 'NORMAL/VOID',
  printed_at   DATETIME      DEFAULT NULL,
  voided_at    DATETIME      DEFAULT NULL,
  operator_id  BIGINT        DEFAULT NULL,
  print_count  INT           NOT NULL DEFAULT 0,
  created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_invoice_no (invoice_no),
  UNIQUE KEY uk_invoice_settle (settle_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='票据';

CREATE TABLE IF NOT EXISTS dispense_record (
  id              BIGINT       NOT NULL AUTO_INCREMENT,
  prescription_id BIGINT       NOT NULL,
  pharmacist_id   BIGINT       DEFAULT NULL,
  status          VARCHAR(16)  NOT NULL DEFAULT 'DISPENSED',
  remark          VARCHAR(255) DEFAULT NULL,
  dispensed_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_dispense_presc (prescription_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='发药记录';

CREATE TABLE IF NOT EXISTS dispense_item (
  id                 BIGINT       NOT NULL AUTO_INCREMENT,
  dispense_id        BIGINT       NOT NULL,
  prescription_item_id BIGINT     NOT NULL,
  drug_id            BIGINT       NOT NULL,
  drug_name          VARCHAR(128) NOT NULL,
  quantity           INT          NOT NULL,
  PRIMARY KEY (id),
  KEY idx_dispense_item_did (dispense_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='发药明细';

-- ---------------------------------------------------------------------
-- 日结 / 补偿任务 / 审计
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS daily_close (
  id               BIGINT        NOT NULL AUTO_INCREMENT,
  cashier_id       BIGINT        NOT NULL,
  close_date       DATE          NOT NULL,
  total_amount     DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  insurance_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  self_amount      DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  refund_amount    DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  reg_amount       DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  settle_count     INT           NOT NULL DEFAULT 0,
  status           VARCHAR(16)   NOT NULL DEFAULT 'CLOSED',
  closed_at        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_close_cashier_day (cashier_id, close_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收费员日结';

CREATE TABLE IF NOT EXISTS retry_task (
  id           BIGINT       NOT NULL AUTO_INCREMENT,
  task_type    VARCHAR(32)  NOT NULL COMMENT 'INSURANCE_QUERY/INSURANCE_SETTLE',
  settle_id    BIGINT       NOT NULL,
  request_no   VARCHAR(64)  NOT NULL,
  payload      TEXT         DEFAULT NULL,
  retry_count  INT          NOT NULL DEFAULT 0,
  max_retry    INT          NOT NULL DEFAULT 8,
  next_retry_at DATETIME    NOT NULL,
  status       VARCHAR(16)  NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING/RUNNING/DONE/FAILED',
  last_error   VARCHAR(255) DEFAULT NULL,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_retry_settle_type (settle_id, task_type),
  KEY idx_retry_next (status, next_retry_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='断网补偿任务';

CREATE TABLE IF NOT EXISTS audit_log (
  id         BIGINT       NOT NULL AUTO_INCREMENT,
  user_id    BIGINT       DEFAULT NULL,
  username   VARCHAR(64)  DEFAULT NULL,
  action     VARCHAR(64)  NOT NULL,
  module     VARCHAR(32)  NOT NULL,
  biz_type   VARCHAR(32)  DEFAULT NULL,
  biz_id     VARCHAR(64)  DEFAULT NULL,
  detail     TEXT         DEFAULT NULL,
  ip         VARCHAR(64)  DEFAULT NULL,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_audit_created (created_at),
  KEY idx_audit_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审计日志（只追加）';

-- 审计日志只允许 INSERT：数据库层兜底，应用层也不提供 update/delete。
-- 触发器体为单条 SIGNAL 语句，无需切换 DELIMITER，便于脚本/客户端直接执行。
DROP TRIGGER IF EXISTS trg_audit_log_no_update;
DROP TRIGGER IF EXISTS trg_audit_log_no_delete;
CREATE TRIGGER trg_audit_log_no_update BEFORE UPDATE ON audit_log FOR EACH ROW
  SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'audit_log is append-only';
CREATE TRIGGER trg_audit_log_no_delete BEFORE DELETE ON audit_log FOR EACH ROW
  SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'audit_log is append-only';

-- ---------------------------------------------------------------------
-- 二期：线上预约 / 微信小程序
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS doctor_schedule (
  id            BIGINT       NOT NULL AUTO_INCREMENT,
  doctor_id     BIGINT       NOT NULL,
  dept_id       BIGINT       NOT NULL,
  schedule_date DATE         NOT NULL,
  period        VARCHAR(8)   NOT NULL COMMENT 'AM/PM',
  start_time    TIME         NOT NULL,
  end_time      TIME         NOT NULL,
  slot_minutes  INT          NOT NULL DEFAULT 15,
  capacity      INT          NOT NULL DEFAULT 1 COMMENT '每个时段的号源数',
  visit_type    VARCHAR(16)  NOT NULL DEFAULT 'GENERAL' COMMENT 'GENERAL/EXPERT',
  status        VARCHAR(16)  NOT NULL DEFAULT 'OPEN' COMMENT 'OPEN/CLOSED',
  created_by    BIGINT       DEFAULT NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_schedule_doctor_period (doctor_id, schedule_date, period),
  KEY idx_schedule_dept_date (dept_id, schedule_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='医生排班';

CREATE TABLE IF NOT EXISTS schedule_slot (
  id          BIGINT      NOT NULL AUTO_INCREMENT,
  schedule_id BIGINT      NOT NULL,
  slot_time   TIME        NOT NULL,
  end_time    TIME        NOT NULL,
  capacity    INT         NOT NULL DEFAULT 1,
  booked      INT         NOT NULL DEFAULT 0,
  status      VARCHAR(16) NOT NULL DEFAULT 'OPEN' COMMENT 'OPEN/FULL/CLOSED',
  PRIMARY KEY (id),
  UNIQUE KEY uk_schedule_slot (schedule_id, slot_time),
  KEY idx_slot_schedule (schedule_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预约号源';

CREATE TABLE IF NOT EXISTS appointment (
  id              BIGINT       NOT NULL AUTO_INCREMENT,
  appointment_no  VARCHAR(32)  NOT NULL,
  mp_user_id      BIGINT       DEFAULT NULL,
  patient_id      BIGINT       NOT NULL,
  schedule_id     BIGINT       NOT NULL,
  slot_id         BIGINT       NOT NULL,
  doctor_id       BIGINT       NOT NULL,
  dept_id         BIGINT       NOT NULL,
  appointment_date DATE        NOT NULL,
  slot_time       TIME         NOT NULL,
  visit_type      VARCHAR(16)  NOT NULL DEFAULT 'GENERAL',
  status          VARCHAR(16)  NOT NULL DEFAULT 'BOOKED' COMMENT 'BOOKED/CANCELLED/CHECKED_IN/COMPLETED',
  source          VARCHAR(16)  NOT NULL DEFAULT 'MINI',
  contact_phone   VARCHAR(32)  DEFAULT NULL,
  cancel_reason   VARCHAR(255) DEFAULT NULL,
  registration_id BIGINT       DEFAULT NULL,
  checked_in_at   DATETIME     DEFAULT NULL,
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_slot_key BIGINT GENERATED ALWAYS AS
    (CASE WHEN status IN ('BOOKED','CHECKED_IN') THEN slot_id ELSE NULL END) STORED,
  active_patient_key VARCHAR(64) GENERATED ALWAYS AS
    (CASE WHEN status IN ('BOOKED','CHECKED_IN') THEN CONCAT(schedule_id, ':', patient_id) ELSE NULL END) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uk_appointment_no (appointment_no),
  UNIQUE KEY uk_appt_active_slot (active_slot_key),
  UNIQUE KEY uk_appt_active_patient (active_patient_key),
  KEY idx_appt_date (appointment_date, status),
  KEY idx_appt_patient (patient_id),
  KEY idx_appt_mp_user (mp_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='线上预约';

CREATE TABLE IF NOT EXISTS mp_user (
  id            BIGINT       NOT NULL AUTO_INCREMENT,
  open_id       VARCHAR(64)  NOT NULL,
  union_id      VARCHAR(64)  DEFAULT NULL,
  nickname      VARCHAR(64)  DEFAULT NULL,
  avatar_url    VARCHAR(255) DEFAULT NULL,
  phone         VARCHAR(32)  DEFAULT NULL,
  sys_user_id   BIGINT       NOT NULL,
  status        TINYINT      NOT NULL DEFAULT 1,
  last_login_at DATETIME     DEFAULT NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_mp_openid (open_id),
  UNIQUE KEY uk_mp_sys_user (sys_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='小程序用户';

CREATE TABLE IF NOT EXISTS mp_patient (
  id          BIGINT      NOT NULL AUTO_INCREMENT,
  mp_user_id  BIGINT      NOT NULL,
  patient_id  BIGINT      NOT NULL,
  relation    VARCHAR(16) NOT NULL DEFAULT 'SELF' COMMENT 'SELF/FAMILY',
  is_default  TINYINT     NOT NULL DEFAULT 0,
  created_at  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_mp_patient (mp_user_id, patient_id),
  KEY idx_mp_patient_pid (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='小程序就诊人绑定';
