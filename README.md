# 仁心门诊 · 门诊医疗与医保实时结算系统

面向只开展门诊业务的基层医疗机构（普内科、普外科、中医科，无病床）的门诊业务闭环系统。覆盖 **建档 → 挂号 → 分诊 → 接诊 → 诊断/开方/检验申请 → 收费（医保实时结算或自费）→ 票据打印 → 药房发药 / 检验结果回传 → 退费冲正 → 日结与报表**，并提供**医生排班、号源、微信小程序在线预约与到院签到转挂号**。

系统采用“单体模块化 + 前后端分离”结构，后端 Spring Boot 3 + MyBatis-Plus + MySQL 8，前端 Vue 3 + Element Plus，最终打包为一个可执行 JAR，前端静态资源内置于 JAR 中。

> **公开演示版说明**：本仓库是脱敏后的公开演示版，不含真实患者数据；医保接口为 Mock；开发/演示配置下微信登录默认 Mock，正式环境按 3.5 配置真实 AppID/Secret。`application.yml` 中的数据库密码和安全密钥是公开演示值，**只能用于本地演示，生产环境必须通过环境变量替换**。
>
> **公开源码版运行提醒**：本仓库只包含源码，不包含 `.tools`、JDK、MySQL、已构建 JAR 和 `.env`，不能直接双击 `启动门诊系统.cmd`。请按 **3.0 公开源码版运行** 操作；正式部署细节见 [交付说明-交付版.md](交付说明-交付版.md)。

---

## 1. 功能范围

| 模块 | 主要能力 |
| --- | --- |
| 建档挂号 | 患者建档、身份证/手机号/医保号盲索引查询、挂号、候诊队列、取消挂号 |
| 分诊处置 | 四级分诊、生命体征录入、候诊列表 |
| 医生工作站 | 接诊、诊断、处方（西药/中药）、检验申请、病历聚合、完成接诊 |
| 收费结算 | 待收费列表、医保预结算、正式结算、自费结算、结果查询、票据打印 |
| 医保结算服务 | 医保适配层、预结算/结算/查询/冲正、超时与断网补偿、幂等控制 |
| 药房发药 | 已缴费处方核对、发药登记、发药记录 |
| 检验管理 | 接收、采样、结果录入、参考范围异常判断、报告回传医生站 |
| 退费冲正 | 医保冲正→本地退款→票据作废，失败挂起转人工 |
| 对账报表 | 收入/医保/自费/退费汇总、科室分布、每日趋势、药品 Top10 |
| 日结管理 | 收费员日结、当日数据锁定、日结记录 |
| 系统管理 | 用户/角色、药品、检验项目、运行参数、审计日志 |
| 预约管理 | 医生排班、号源生成/停诊、预约查询、到院签到转挂号 |
| 微信小程序 | 微信登录、绑定就诊人、选科室/医生/号源、预约与取消、我的预约 |

线上预约只锁号、不收费、不结算医保；患者到院后由收费窗口缴费取号，复用挂号流程完成接诊。

---

## 2. 技术栈与目录

- 后端：Java 17、Spring Boot 3.3.5、Spring Security + JWT、MyBatis-Plus 3.5.7、MySQL 8.0、Caffeine、Lombok
- 前端：Vue 3.5、Vue Router 4、Element Plus 2.9、Axios、Vite 6
- 数据库：MySQL 8.0，库名 `clinic`，默认端口 `3307`（项目内独立实例）
- 部署：院内单机/双机，Nginx 反向代理，定时备份

```text
门诊系统/
├─ backend/                     Spring Boot 后端
│  ├─ src/main/java/com/clinic/
│  │  ├─ common/                统一响应、异常、审计、工具
│  │  ├─ crypto/                AES-256-GCM / HMAC 盲索引
│  │  ├─ security/              JWT、登录用户、权限
│  │  ├─ modules/
│  │  │  ├─ auth/               登录
│  │  │  ├─ patient/            建档
│  │  │  ├─ registration/       挂号
│  │  │  ├─ triage/             分诊
│  │  │  ├─ doctor/             医生站、处方、检验申请
│  │  │  ├─ settlement/         收费、退费、日结、补偿任务
│  │  │  ├─ insurance/          医保适配层 + Mock
│  │  │  ├─ pharmacy/           药房
│  │  │  ├─ lab/                检验
│  │  │  ├─ report/             报表
│  │  │  ├─ appointment/        排班、号源、预约、小程序登录
│  │  │  ├─ admin/              系统管理
│  │  │  └─ common/             选项、健康检查
│  │  └─ seq/                   业务单号
│  └─ src/main/resources/
│     ├─ application.yml
│     └─ static/                前端构建产物（打包进 JAR）
├─ frontend/                    Vue 3 前端源码
│  ├─ src/views/                13 个业务页面
│  ├─ build.mjs                 沙箱兼容的 Vite 构建脚本
│  └─ vite.config.js
├─ miniprogram/                 微信原生小程序（直接导入开发者工具）
│  ├─ pages/                    登录、首页、号源、确认预约、我的预约、就诊人、我的
│  └─ utils/                    请求封装与格式化
├─ sql/
│  ├─ schema.sql                34 张表、索引、生成列、审计只追加触发器
│  └─ seed.sql                  科室/角色/权限/药品/检验项目/参数
├─ scripts/
│  ├─ start-clinic-prod.ps1     正式/独立启动（读取 .env，初始化 MySQL 与库）
│  ├─ start-clinic.ps1          开发机启动（需 .tools 与已构建 JAR）
│  ├─ stop-clinic-prod.ps1      停止应用并备份数据库
│  ├─ test-all.ps1              一键运行单元/集成/功能测试
│  ├─ prepare-test-db.ps1       重建隔离测试库 clinic_test
│  ├─ e2e-test.ps1              主流程端到端测试
│  └─ e2e-extra.ps1             退费、结果未知、日结测试
├─ 测试说明.md                   测试分层、运行方式与协作流程
├─ 测试报告.md                   本轮测试执行结果与缺陷记录
├─ .env.example                 环境变量模板（不含真实密钥）
├─ .tools/                      开发机 JDK17、Maven（公开仓库不含，不提交）
└─ README.md
```

---

## 3. 快速启动（Windows）

> **公开源码版请直接看 3.0。** 本仓库不带 JDK、MySQL、JAR 和 `.tools`；`启动门诊系统.cmd` 依赖开发机的 `.tools` 和已构建 JAR，不能直接双击运行。
> 3.1–3.3 是开发机的手工启动方式，仅用于调试，路径可按实际目录调整。

### 3.0 公开源码版运行（推荐）

适合第一次运行的人：安装环境、构建 JAR、初始化独立数据库，再以 `prod` 配置启动。

前置条件：Windows 10/11、JDK 17、Maven 3.9+、MySQL 8.0。

**1. 下载并构建**

```powershell
git clone https://github.com/yhuan2023-creator/clinic-mis.git
cd clinic-mis
cd backend
mvn -DskipTests package
cd ..
```

生成 `backend\target\clinic-mis.jar`（约 37 MB，前端静态资源已打在 JAR 里）。

**2. 配置 `.env`**

在项目根目录复制 `.env.example` 为 `.env`，填写：

```properties
DB_PASSWORD=至少12位的数据库密码
CLINIC_ADMIN_PASSWORD=至少8位的管理员密码（不要用 admin123）
```

再生成三个不同的密钥，分别填入 `CLINIC_AES_KEY`、`CLINIC_HMAC_KEY`、`CLINIC_JWT_SECRET`。在 PowerShell 中执行下面命令三次：

```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Max 256 }))
```

如果 JDK 或 MySQL 不在默认安装路径，在 `.env` 中增加：

```properties
JAVA_HOME=C:\Program Files\Java\jdk-17
MYSQL_HOME=C:\Program Files\MySQL\MySQL Server 8.0
```

如果本机 3307 端口已被占用：

```properties
MYSQL_PORT=3308
CLINIC_PORT=8081
```

**3. 启动**

```powershell
powershell -ExecutionPolicy Bypass -File scripts\start-clinic-prod.ps1
```

脚本会初始化 `%LOCALAPPDATA%\ClinicMIS\mysql-data`、启动独立 MySQL 3307、导入 `schema.sql` / `seed.sql`、以 `prod` 配置启动应用。

**4. 访问**

打开 <http://127.0.0.1:8080>，用户名 `admin`，密码为 `.env` 中的 `CLINIC_ADMIN_PASSWORD`。

> `prod` 模式只创建管理员，**不会创建 3.4 的演示账号**。需要医生、收费员、药房、检验账号时，登录后在“系统管理 → 用户管理”新建。3.4 的 `admin/admin123` 等账号只在开发/演示模式下创建，不要用于正式环境。

### 3.1 开发机手工方式（可选）

以下 3.1–3.3 是原开发机的手工启动方式，适合调试；普通使用者直接用 3.0 即可。

- Windows 10/11
- JDK 17（自行安装；开发机可放在 `.tools/jdk-17.0.21+9`）
- Maven 3.9+（构建 JAR 需要）
- MySQL 8.0（默认路径 `C:\Program Files\MySQL\MySQL Server 8.0`）
- Node.js 20+（仅重新构建前端时需要）

### 3.2 初始化数据库

项目开发期使用 **ASCII 临时目录 + 独立 3307 端口**，避免 MySQL 对中文路径处理异常。

> 下面命令中的 `D:\ClinicMIS` 是示例项目路径、`%TEMP%\clinic-dev` 是示例数据目录，请按实际路径修改；普通运行请直接用 3.0。

```powershell
$root = 'D:\ClinicMIS'
$tempRoot = "$env:TEMP\clinic-dev"
New-Item -ItemType Directory -Force -Path $tempRoot | Out-Null

# 1) 如数据目录不存在，初始化（只需一次；会生成 root 空密码实例）
& 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe' `
  --initialize-insecure --basedir='C:\Program Files\MySQL\MySQL Server 8.0' `
  --datadir="$tempRoot\mysql-data"

# 2) 写 my.ini（注意：不要保存为 UTF-8 BOM）
@"
[mysqld]
basedir=C:/Program Files/MySQL/MySQL Server 8.0
datadir=$($tempRoot.Replace('\','/'))/mysql-data
port=3307
mysqlx=0
skip-log-bin
character-set-server=utf8mb4
collation-server=utf8mb4_0900_ai_ci
tmpdir=$($tempRoot.Replace('\','/'))/mysql-tmp
[client]
port=3307
default-character-set=utf8mb4
"@ | Set-Content -Encoding ascii "$tempRoot\my.ini"

# 3) 启动 MySQL（开发期可前台运行）
& 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe' "--defaults-file=$tempRoot\my.ini" --console
```

另开一个 PowerShell 窗口初始化库与账号：

```powershell
$root = 'D:\ClinicMIS'
$tempRoot = "$env:TEMP\clinic-dev"
Copy-Item "$root\sql\schema.sql" "$tempRoot\schema.sql" -Force
Copy-Item "$root\sql\seed.sql"   "$tempRoot\seed.sql"   -Force

$mysql = 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe'
& $mysql "--host=127.0.0.1" "--port=3307" "--user=root" "--default-character-set=utf8mb4" -e "SET NAMES utf8mb4; DROP DATABASE IF EXISTS clinic; SOURCE $($tempRoot.Replace('\','/'))/schema.sql; SOURCE $($tempRoot.Replace('\','/'))/seed.sql;"
& $mysql "--host=127.0.0.1" "--port=3307" "--user=root" "--default-character-set=utf8mb4" -e "CREATE USER IF NOT EXISTS 'clinic'@'%' IDENTIFIED BY 'ClinicDemo@2026'; GRANT ALL PRIVILEGES ON clinic.* TO 'clinic'@'%'; FLUSH PRIVILEGES;"
```

> `schema.sql` 只建表；需要清空重来时先执行 `DROP DATABASE IF EXISTS clinic;`。首次启动应用会由 `DataInitializer` 自动创建 9 个演示账号。

### 3.3 启动后端

```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-17'
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
& "$env:JAVA_HOME\bin\java.exe" "-Dfile.encoding=UTF-8" `
  -jar ".\backend\target\clinic-mis.jar" `
  --server.port=8080
```

浏览器访问 <http://127.0.0.1:8080/>。

> 如果使用 `mvn spring-boot:run` 在中文路径下报 `ClassNotFoundException: com.clinic.ClinicApplication`，这是 Maven 插件在中文 classpath 下的已知问题；直接 `java -jar` 不受影响。打包后的 JAR 也可复制到 ASCII 目录（如 `%TEMP%\clinic-run`）运行。

### 3.4 演示账号

> 下表列出的账号只在开发/演示模式（`clinic.demo.enabled=true`，即默认 profile）首次启动时创建；3.0 的 `prod` 模式只创建管理员。

| 账号 | 密码 | 角色 | 用途 |
| --- | --- | --- | --- |
| `admin` | `admin123` | ADMIN | 系统管理、全部权限 |
| `cashier01` | `123456` | CASHIER | 收费、退费、日结 |
| `doctor01/02/03` | `123456` | DOCTOR | 普内/普外/中医医生站 |
| `nurse01` | `123456` | NURSE | 分诊 |
| `pharmacist01` | `123456` | PHARMACIST | 药房发药 |
| `lab01` | `123456` | LAB_TECH | 检验 |
| `finance01` | `123456` | FINANCE | 报表、财务日结 |

> 开发/演示账号不要用于正式环境。正式使用请用 3.0 的 `prod` 模式，并在 `.env` / 环境变量中替换数据库密码和安全密钥。

### 3.5 微信小程序

> 3.0 的 `prod` 配置按真实微信登录处理（`clinic.miniprogram.mock: false`），需要配置属于自己的 `WX_APPID`、`WX_SECRET`；只演示网页端可先不配置。下面第 2 步的免真实 AppID 联调适用于开发/演示 profile（默认 `WX_MOCK=true`）。

1. 打开微信开发者工具 → 导入项目 → 目录选择 `miniprogram/`。
2. 开发联调：`project.config.json` 中 `appid` 可先用 `touristappid`；后端开发/演示配置默认 `WX_MOCK=true`，无需真实微信密钥即可登录。
3. 真机调试：把 `miniprogram/app.js` 的 `apiBase` 改成电脑局域网地址（如 `http://192.168.1.20:8080/api`），并在开发者工具中关闭“校验合法域名”。
4. 正式环境：
   - 后端在 `.env` 中设置 `WX_APPID`、`WX_SECRET`（`prod` 配置固定不使用 Mock）；
   - `project.config.json` 填入真实小程序 AppID；
   - 小程序后台把 API 域名配置为 HTTPS 域名（如 `https://clinic.example.com`），不要使用 IP。
5. 小程序账号首次登录会自动创建 `PATIENT` 角色用户；患者在小程序绑定就诊人后可预约，到院由收费员在“预约管理 → 预约签到”完成签到并生成挂号单。

---

## 4. 核心业务规则

### 4.1 结算状态机

```text
待结算 PENDING
   ├─ 自费/医保成功 → 结算成功 SUCCESS
   ├─ 医保明确失败 → 结算失败 FAILED
   ├─ 超时/结果未知 → 结果未知 UNKNOWN
   └─ 退费冲正成功 → 已冲正 REVERSED
```

- **超时**：置 `UNKNOWN`，先调用查询接口确认结果，禁止直接重发。
- **断网**：本地挂起，写入 `insurance_request_log` 与 `retry_task`，恢复后由补偿任务重试。
- **医保明确失败**：回滚本地收费单，可修正后重试或转自费。
- **重复提交**：`settle_order.request_no` 唯一 + `success_key` 生成列唯一索引，保证同一处方/检验单只能成功结算一次。
- **退费顺序**：医保冲正 → 本地退款 → 票据作废；冲正失败置 `MANUAL`，未冲正不得退款。
- **日结锁**：收费员完成当日日结后，当日结算与退费均被拒绝。

### 4.2 医保 Mock 模式

开发/演示环境通过 `insurance.mock.mode` 模拟医保平台：

| 模式 | 行为 |
| --- | --- |
| `NORMAL` | 预结算、结算均成功 |
| `FAIL` | 返回明确业务失败 |
| `TIMEOUT` | 抛超时，结算单进入 `UNKNOWN` |
| `NETWORK` | 抛网络异常，本地挂起并由补偿任务重试 |
| `UNKNOWN` | 第一次结算结果未知；查询第一次返回处理中，第二次返回成功 |

可在“系统管理 → 运行参数”修改，或直接执行：

```sql
UPDATE sys_config SET config_value='UNKNOWN' WHERE config_key='insurance.mock.mode';
```

报销比例（Mock）：甲类 80%、乙类 60%、丙类 0%；检验项目 70%。金额四舍五入到分。

### 4.3 单号规则

| 前缀 | 含义 |
| --- | --- |
| `P` | 患者号（全局递增） |
| `R` | 挂号号（按日） |
| `CF` | 处方号（按日） |
| `JY` | 检验申请单（按日） |
| `JS` | 结算单（按日） |
| `FP` | 票据号（按日） |
| `TK` | 退费单（按日） |
| `YY` | 预约号（按日） |

### 4.4 预约规则

- 排班按医生 + 日期 + 上午/下午唯一；按 `slotMinutes` 自动切分号源，每个号源可设置 `capacity`。
- 预约成功只锁定 `schedule_slot`，不创建收费单、不调用医保；到院签到时才调用挂号服务并生成 `registration`，按窗口已收挂号费处理。
- 同一患者同一排班只能有一个有效预约；`appointment.active_slot_key` 与 `active_patient_key` 生成列唯一索引兜底。
- 就诊前 `appointment.cancel.before.minutes`（默认 120 分钟）可取消；取消后释放号源。
- 医生停诊只关闭未预约号源，已预约患者需人工联系改约或取消。

---

## 5. 安全设计

- **字段加密**：身份证号、手机号、医保人员编号、社保卡号使用 AES-256-GCM 加密存储；同时保存 HMAC-SHA256 盲索引用于精确查询；接口统一返回掩码。
- **字段级加密**：诊断文本、处方备注等敏感字段加密后落库。
- **密钥管理**：AES/HMAC/JWT 密钥通过 `application.yml` 或环境变量注入，生产环境必须分离保管并定期轮换；不得使用仓库中的开发密钥。
- **认证授权**：Spring Security + JWT（12 小时），RBAC 权限点 + 数据范围（ALL/DEPT/SELF）；收费、退费按收费员隔离。
- **小程序认证**：`wx.login` code 换取 openid，首次登录自动建 `PATIENT` 用户并签发 JWT；AppID/Secret 仅从环境变量读取，不落库、不写仓库。
- **审计**：建档修改、退费、票据作废、医保冲正、日结、管理员操作等写入 `audit_log`；表上触发器禁止 `UPDATE/DELETE`，日志只追加。
- **传输**：生产环境由 Nginx 启用 HTTPS；应用本身不直接暴露公网。

---

## 6. 主要接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/auth/login` | 登录 |
| GET | `/api/auth/me` | 当前用户 |
| GET/POST/PUT | `/api/patients` | 患者分页/建档/修改 |
| GET/POST | `/api/registrations` | 挂号分页/挂号 |
| GET | `/api/registrations/queue` | 候诊队列 |
| POST | `/api/registrations/{id}/start` | 开始接诊 |
| POST | `/api/registrations/{id}/cancel` | 取消挂号 |
| GET | `/api/triage/queue` | 分诊队列 |
| POST | `/api/triage/{registrationId}` | 录入分诊 |
| GET | `/api/doctor/worklist` | 医生候诊 |
| GET | `/api/doctor/registrations/{id}/record` | 病历聚合 |
| POST | `/api/doctor/registrations/{id}/diagnoses` | 诊断 |
| POST | `/api/doctor/registrations/{id}/prescriptions` | 开处方 |
| POST | `/api/doctor/registrations/{id}/lab-orders` | 检验申请 |
| GET | `/api/settlements/pending` | 待收费 |
| POST | `/api/settlements/pre-settle` | 预结算 |
| POST | `/api/settlements/{id}/confirm` | 正式结算 |
| POST | `/api/settlements/{id}/query` | 查询医保结果 |
| POST | `/api/settlements/{id}/print` | 打印票据 |
| POST | `/api/refunds` | 退费 |
| POST | `/api/refunds/{id}/retry` | 退费冲正重试 |
| GET | `/api/pharmacy/pending` | 待发药 |
| POST | `/api/pharmacy/{prescriptionId}/dispense` | 发药 |
| GET | `/api/lab/orders` | 检验列表 |
| POST | `/api/lab/orders/{id}/accept` | 接收 |
| POST | `/api/lab/orders/{id}/sample` | 采样 |
| POST | `/api/lab/orders/{id}/report` | 录入报告 |
| GET | `/api/reports/overview` | 报表 |
| GET/POST | `/api/daily-close` | 日结查询/执行 |
| GET/POST | `/api/schedules` | 医生排班查询/创建 |
| POST | `/api/schedules/{id}/close` | 停诊 |
| GET | `/api/schedules/{id}/slots` | 号源列表 |
| GET | `/api/appointments` | 预约分页 |
| POST | `/api/appointments/{id}/check-in` | 签到转挂号 |
| POST | `/api/appointments/{id}/cancel` | 窗口取消预约 |
| POST | `/api/mp/login` | 小程序登录（`WX_MOCK` 下免真实 code） |
| GET/POST | `/api/mp/patients` | 小程序就诊人列表/绑定 |
| GET | `/api/mp/schedules` | 小程序排班 |
| GET/POST | `/api/mp/appointments` | 小程序我的预约/预约 |
| GET | `/api/health` | 健康检查（含数据库） |

---

## 7. 测试

完整测试说明见 [测试说明.md](测试说明.md)，本轮执行结果见 [测试报告.md](测试报告.md)。

一键运行单元测试、集成测试和功能测试：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\test-all.ps1
```

只跑某一层：

```powershell
# 单元测试，不需要数据库
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\test-all.ps1 -UnitOnly

# 单元 + 集成，使用隔离库 clinic_test
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\test-all.ps1 -SkipFunctional

# 功能测试，自动启动 18080 临时应用
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\test-all.ps1 -FunctionalOnly
```

当前覆盖：

- 34 个 JUnit 单元测试：加密/掩码、单号、JWT、医保 Mock、结算状态机、退费。
- 5 个 Spring Boot 集成测试：健康检查、登录、科室选项、待收费、匿名 401、预约主链路。
- 2 套 HTTP 功能测试：主流程，以及退费、结果未知、日结异常。

功能测试使用独立的 `clinic_test` 和临时应用（默认 18080），不会修改开发库 `clinic`，也不需要停止 8080 的开发服务。

> 首次运行前确保 MySQL 3307 已启动。脚本默认按 root 空密码连接；root 有密码时先设置 `$env:MYSQL_ROOT_PASSWORD`。

前端重新构建：

```powershell
cd frontend
npm install --ignore-scripts --no-audit --no-fund --cache ..\.cache\npm
node build.mjs
```

> 本项目在受限沙箱中构建时，对 `node_modules/vite` 做了两处兼容补丁（见 `build.mjs` 顶部说明）；重新安装依赖后补丁会丢失，需要重新应用，或直接在普通 PowerShell 中执行 `npx vite build`。

完整打包：

```powershell
cd backend
mvn -DskipTests package
```

产物：`backend/target/clinic-mis.jar`（约 37 MB，内含前端静态资源）。

---

## 8. 生产部署建议

1. 将 MySQL 数据目录放在 ASCII 路径（如 `D:\ClinicMIS\mysql-data`），不要使用含中文的路径；配置定时全量备份与 binlog。
2. 使用 `application-prod.yml`，通过 `.env` 或系统环境变量注入数据库密码、AES/HMAC/JWT 密钥；不要使用仓库中的演示值，也不要启用 3.4 的开发/演示账号。
3. 使用 Nginx 托管 80/443，反向代理 `127.0.0.1:8080`，开启 HTTPS、访问日志与限流。
4. 双机部署时，MySQL 主从/主备，应用无状态；补偿任务通过数据库唯一键保证多实例下不重复执行。
5. 审计日志保留不少于 6 个月；建议按季度归档到独立存储，禁止应用账号执行 `DELETE`。
6. 上线前用 `scripts/e2e-test.ps1` 在预生产库完整跑一遍，并重点验证医保 Mock 切换为真实适配层后的报文映射。

---

## 9. 已知限制

- 医保为 Mock 适配层，真实上线需按当地医保平台接口实现 `InsuranceClient` 并补充签名、报文加密、对账文件。
- 未实现药房库存扣减/采购、退药流程；已发药处方退费会转人工。
- 未实现住院、检验仪器直连。
- 小程序为原生微信小程序，未做支付宝/抖音小程序；线上支付、医保线上结算未开放。
- 小程序预约依赖院内 API 可被微信访问；生产必须使用已备案 HTTPS 域名并配置微信后台 request 合法域名。
- 报表为实时聚合查询，数据量大时建议增加日汇总表。
- 前端为单页应用，使用 hash 路由，避免后端 SPA fallback 配置。
