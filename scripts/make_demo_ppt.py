from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.dml import MSO_LINE
from pptx.oxml.ns import qn
from lxml import etree

# ---------- palette ----------
NAVY = RGBColor(0x0D, 0x2B, 0x45)
NAVY2 = RGBColor(0x12, 0x3A, 0x5A)
BLUE = RGBColor(0x2F, 0x7D, 0xE1)
TEAL = RGBColor(0x16, 0x9C, 0x93)
MINT = RGBColor(0x5F, 0xD3, 0xB0)
AMBER = RGBColor(0xF0, 0xA8, 0x2E)
RED = RGBColor(0xD9, 0x53, 0x4F)
PURPLE = RGBColor(0x7C, 0x6C, 0xD9)
BG = RGBColor(0xF3, 0xF6, 0xFA)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
TEXT = RGBColor(0x1F, 0x2D, 0x3D)
MUTED = RGBColor(0x7B, 0x8A, 0x9B)
LINE = RGBColor(0xE4, 0xEB, 0xF2)
PALE_BLUE = RGBColor(0xE9, 0xF1, 0xFC)
PALE_TEAL = RGBColor(0xE8, 0xF6, 0xF4)
PALE_AMBER = RGBColor(0xFD, 0xF4, 0xE3)
PALE_RED = RGBColor(0xFB, 0xEC, 0xEB)
PALE_PURPLE = RGBColor(0xF0, 0xEE, 0xFB)
SOFT_WHITE = RGBColor(0xF8, 0xFB, 0xFC)

FONT = "Microsoft YaHei"
MONO = "Consolas"

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)

page_counter = [0]


def style_run(run, size=14, bold=False, color=TEXT, font=FONT, italic=False):
    run.font.name = font
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color
    rPr = run._r.get_or_add_rPr()
    ea = rPr.find(qn("a:ea"))
    if ea is None:
        ea = etree.SubElement(rPr, qn("a:ea"))
    ea.set("typeface", font)


def add_text(slide, text, x, y, w, h, size=14, bold=False, color=TEXT,
             align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, font=FONT,
             line_spacing=1.0, margins=(0, 0, 0, 0), italic=False):
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame
    tf.word_wrap = True
    tf.margin_left, tf.margin_right, tf.margin_top, tf.margin_bottom = [Inches(m) for m in margins]
    tf.vertical_anchor = anchor
    lines = text.split("\n")
    for i, line in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        p.line_spacing = line_spacing
        p.space_before = Pt(0)
        p.space_after = Pt(0)
        r = p.add_run()
        r.text = line
        style_run(r, size, bold, color, font, italic)
    return box


def add_rect(slide, x, y, w, h, fill=WHITE, line=None, radius=0.08,
             shape=MSO_SHAPE.ROUNDED_RECTANGLE, line_width=1.0):
    s = slide.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    if fill is None:
        s.fill.background()
    else:
        s.fill.solid()
        s.fill.fore_color.rgb = fill
    if line is None:
        s.line.fill.background()
    else:
        s.line.color.rgb = line
        s.line.width = Pt(line_width)
    s.shadow.inherit = False
    if shape == MSO_SHAPE.ROUNDED_RECTANGLE:
        try:
            s.adjustments[0] = radius
        except Exception:
            pass
    return s


def set_alpha(shape, percent):
    """percent 0-100 opacity for a solid-filled shape."""
    try:
        solid = shape.fill._xPr.find(qn("a:solidFill"))
        clr = solid.find(qn("a:srgbClr"))
        alpha = etree.SubElement(clr, qn("a:alpha"))
        alpha.set("val", str(int(percent * 1000)))
    except Exception:
        pass


def add_line(slide, x1, y1, x2, y2, color=LINE, width=1.0, dash=None, arrow=False):
    c = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(x1), Inches(y1), Inches(x2), Inches(y2))
    c.line.color.rgb = color
    c.line.width = Pt(width)
    if dash:
        c.line.dash_style = dash
    if arrow:
        ln = c.line._get_or_add_ln()
        tail = etree.SubElement(ln, qn("a:tailEnd"))
        tail.set("type", "triangle")
        tail.set("w", "sm")
        tail.set("len", "sm")
    return c


def add_pill(slide, text, x, y, w, h, fill, color, size=9, bold=False, line=None):
    add_rect(slide, x, y, w, h, fill=fill, line=line, radius=0.5)
    add_text(slide, text, x, y, w, h, size=size, bold=bold, color=color,
             align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)


def set_bg(slide, color):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_header(slide, kicker, title, subtitle=None):
    page_counter[0] += 1
    add_text(slide, kicker, 0.72, 0.36, 9.5, 0.3, 9, True, TEAL)
    add_text(slide, title, 0.72, 0.65, 11.9, 0.62, 28, True, NAVY)
    if subtitle:
        add_text(slide, subtitle, 0.72, 1.31, 11.9, 0.38, 12, False, MUTED)
    add_text(slide, f"{page_counter[0]:02d} / 12", 11.75, 0.38, 0.9, 0.25, 9, False, MUTED, PP_ALIGN.RIGHT)


def add_footer(slide, text="仁心门诊 · 门诊医疗与医保实时结算系统"):
    add_line(slide, 0.72, 7.12, 12.62, 7.12, LINE, 0.7)
    add_text(slide, text, 0.72, 7.18, 8.0, 0.2, 8.5, False, MUTED)
    add_text(slide, "项目演示 · 2026.11", 10.4, 7.18, 2.2, 0.2, 8.5, False, MUTED, PP_ALIGN.RIGHT)


def add_notes(slide, text):
    slide.notes_slide.notes_text_frame.text = text


def add_metric(slide, x, y, w, h, number, unit, label, accent=TEAL):
    add_rect(slide, x, y, w, h, WHITE, LINE, 0.09)
    add_text(slide, number, x + 0.18, y + 0.18, w - 0.36, 0.5, 28, True, accent)
    add_text(slide, unit, x + 0.18, y + 0.68, w - 0.36, 0.24, 9, False, MUTED)
    add_text(slide, label, x + 0.18, y + 0.94, w - 0.36, 0.24, 9.5, True, TEXT)


# =====================================================================
# 1. COVER
# =====================================================================
s = prs.slides.add_slide(prs.slide_layouts[6])
set_bg(s, NAVY)
# decorative circles
c1 = add_rect(s, 9.15, -1.9, 6.4, 6.4, NAVY2, None, 0.5, MSO_SHAPE.OVAL)
set_alpha(c1, 70)
c2 = add_rect(s, 11.25, 0.95, 2.5, 2.5, TEAL, None, 0.5, MSO_SHAPE.OVAL)
set_alpha(c2, 16)
c3 = add_rect(s, 10.2, 4.9, 3.2, 3.2, BLUE, None, 0.5, MSO_SHAPE.OVAL)
set_alpha(c3, 10)
# thin vertical marks
for i, xx in enumerate([12.15, 12.35, 12.55]):
    add_line(s, xx, 0.65, xx, 6.85, RGBColor(0x1E, 0x4B, 0x66), 0.5)
# accent bar
add_rect(s, 0.78, 1.35, 0.07, 2.55, TEAL, None, 0.0, MSO_SHAPE.RECTANGLE)
add_text(s, "基层门诊 · 医保实时结算 · 微信预约", 1.02, 1.18, 8.8, 0.3, 10.5, True, MINT)
add_text(s, "门诊医疗与\n医保实时结算系统", 1.0, 1.62, 8.6, 2.15, 39, True, WHITE, line_spacing=1.15)
add_text(s, "从建档挂号到医保结算、发药检验的完整闭环", 1.02, 4.05, 7.8, 0.4, 14, False, RGBColor(0xB9, 0xCB, 0xD8))
for i, (label, w) in enumerate([("单体模块化", 1.35), ("医保异常可控", 1.55), ("单 JAR 交付", 1.45)]):
    add_pill(s, label, 1.02 + i * 1.75, 5.05, w, 0.38, NAVY2, WHITE, 9.5, False, RGBColor(0x2A, 0x55, 0x70))
add_text(s, "项目演示 · 2026.11", 1.02, 6.55, 5.0, 0.28, 9, False, RGBColor(0x7F, 0xA0, 0xB5))
add_text(s, "仁心门诊部", 10.4, 6.55, 2.2, 0.28, 9, False, RGBColor(0x7F, 0xA0, 0xB5), PP_ALIGN.RIGHT)
add_notes(s, "开场只讲一句话：这套系统覆盖基层门诊的最小完整闭环，重点不是页面多，而是收费和医保不出错。")

# =====================================================================
# 2. POSITIONING
# =====================================================================
s = prs.slides.add_slide(prs.slide_layouts[6])
set_bg(s, BG)
add_header(s, "01 · 项目定位", "基层门诊的难点，不是“挂个号”", "而是让收费、医保、药房、检验在同一个闭环里不出错。")

add_rect(s, 0.72, 1.85, 5.35, 3.95, NAVY, None, 0.06)
add_text(s, "一套系统\n覆盖门诊最小完整闭环", 1.02, 2.1, 4.8, 0.9, 19, True, WHITE, line_spacing=1.2)
add_text(s, "建档  →  挂号  →  接诊  →  收费\n→  医保实时结算  →  发药 / 检查", 1.02, 3.2, 4.75, 1.05, 13, False, RGBColor(0xC9, 0xD9, 0xE4), line_spacing=1.5)
add_line(s, 1.02, 4.55, 5.55, 4.55, RGBColor(0x2A, 0x55, 0x70), 0.8)
add_text(s, "3 个科室 · 无病床 · 单机 / 双机部署", 1.02, 4.85, 4.8, 0.3, 10, True, MINT)
add_text(s, "主要使用者：收费员、医师、护士、药师、检验技师、财务、院领导", 1.02, 5.25, 4.75, 0.45, 8.5, False, RGBColor(0x9D, 0xB6, 0xC8))

pains = [
    ("01", "系统割裂", "挂号、收费、药房、检验各一套，状态对不上"),
    ("02", "医保异常", "超时、断网、重复提交，最容易出错"),
    ("03", "网络不稳", "乡镇网络抖动，不能影响自费收费"),
    ("04", "数据敏感", "身份证、手机号、医保编号必须加密"),
]
for i, (num, title, body) in enumerate(pains):
    col, row = i % 2, i // 2
    x = 6.35 + col * 3.15
    y = 1.85 + row * 1.98
    add_rect(s, x, y, 3.0, 1.78, WHITE, LINE, 0.08)
    add_text(s, num, x + 0.22, y + 0.18, 0.5, 0.35, 11, True, TEAL)
    add_text(s, title, x + 0.62, y + 0.17, 2.2, 0.35, 13.5, True, NAVY)
    add_text(s, body, x + 0.22, y + 0.72, 2.58, 0.8, 9.2, False, MUTED, line_spacing=1.25)

add_rect(s, 0.72, 6.1, 11.9, 0.62, PALE_TEAL, None, 0.08)
add_text(s, "建设原则：先落本地、再连医保；不确定的交易，先查询再决策。", 0.98, 6.1, 11.4, 0.62, 11, True, TEAL, anchor=MSO_ANCHOR.MIDDLE)
add_footer(s)
add_notes(s, "先讲痛点，不要先讲功能。四个痛点分别对应后面的四个亮点：闭环、医保异常、断网自费、数据安全。")

# =====================================================================
# 3. ARCHITECTURE
# =====================================================================
s = prs.slides.add_slide(prs.slide_layouts[6])
set_bg(s, BG)
add_header(s, "02 · 总体架构", "单体模块化：边界先划清，部署先做轻", "一个 JAR 启动，模块内高内聚；医保接口放在适配层，随时可替换。")

layers = [
    ("终端层", "ACCESS", BLUE, PALE_BLUE, ["Web 工作站", "微信小程序", "票据打印"]),
    ("应用层", "DOMAIN", TEAL, PALE_TEAL, ["建档 / 挂号 / 分诊", "医生站 / 处方", "收费结算 / 医保", "药房 / 检验", "预约 / 小程序", "报表 / 日结 / 管理"]),
    ("服务层", "SERVICE", AMBER, PALE_AMBER, ["医保适配层", "JWT / RBAC", "审计与脱敏", "补偿任务"]),
    ("数据层", "DATA", PURPLE, PALE_PURPLE, ["MySQL 8 · 34 表", "Caffeine 缓存", "本地备份 / 文件"]),
]
for i, (name, en, accent, pale, items) in enumerate(layers):
    x = 0.72 + i * 3.06
    add_rect(s, x, 1.8, 2.82, 4.35, WHITE, LINE, 0.06)
    add_rect(s, x, 1.8, 2.82, 0.72, accent, None, 0.06)
    add_text(s, name, x + 0.18, 1.87, 1.7, 0.3, 13, True, WHITE)
    add_text(s, en, x + 0.18, 2.18, 2.4, 0.2, 7.5, True, WHITE)
    for j, item in enumerate(items):
        iy = 2.72 + j * 0.54
        add_rect(s, x + 0.16, iy, 2.5, 0.4, pale, None, 0.12)
        add_text(s, item, x + 0.24, iy, 2.32, 0.4, 8.8, True, accent, anchor=MSO_ANCHOR.MIDDLE)
    if i < 3:
        add_line(s, x + 2.82, 3.95, x + 3.06, 3.95, MUTED, 1.0, arrow=True)

add_rect(s, 0.72, 6.35, 11.9, 0.48, WHITE, LINE, 0.1)
add_text(s, "单体模块化", 0.96, 6.35, 1.3, 0.48, 9.5, True, TEAL, anchor=MSO_ANCHOR.MIDDLE)
add_text(s, "前后端分离", 2.22, 6.35, 1.3, 0.48, 9.5, True, TEAL, anchor=MSO_ANCHOR.MIDDLE)
add_text(s, "医保适配层隔离", 3.52, 6.35, 1.65, 0.48, 9.5, True, TEAL, anchor=MSO_ANCHOR.MIDDLE)
add_text(s, "不强制 Redis", 5.25, 6.35, 1.5, 0.48, 9.5, True, TEAL, anchor=MSO_ANCHOR.MIDDLE)
add_text(s, "院内单机 / 双机  ·  定时备份", 9.9, 6.35, 2.9, 0.48, 8.8, False, MUTED, PP_ALIGN.RIGHT, MSO_ANCHOR.MIDDLE)
add_footer(s)
add_notes(s, "强调四层不是微服务，是逻辑边界。应用层 12 个模块共用一个进程、一个数据库；医保适配层是唯一允许调用医保平台的入口。")

# =====================================================================
# 4. BUSINESS LOOP
# =====================================================================
s = prs.slides.add_slide(prs.slide_layouts[6])
set_bg(s, BG)
add_header(s, "03 · 业务闭环", "一条主线：患者从进院到离院", "8 个环节，收费是闸门：先结算，后发药 / 检查。")

steps = [
    ("建档", "身份核验\n生成患者号"),
    ("挂号", "科室 / 医生\n挂号费"),
    ("分诊", "四级分诊\n生命体征"),
    ("接诊", "诊断\n病历"),
    ("开方 / 申请", "处方 CF\n检验 JY"),
    ("结算", "医保 / 自费\n票据 FP"),
    ("发药 / 检查", "核对已付费\n发药 / 采样"),
    ("报告 / 离院", "报告回传\n完成接诊"),
]
start_x, gap = 0.82, 1.54
line_y = 2.78
add_line(s, start_x + 0.28, line_y, start_x + 7 * gap + 0.28, line_y, RGBColor(0xC9, 0xD8, 0xE4), 2.0)
for i, (label, sub) in enumerate(steps):
    x = start_x + i * gap
    if i < 4:
        color = BLUE
    elif i == 4:
        color = AMBER
    elif i == 5:
        color = TEAL
    else:
        color = NAVY
    add_rect(s, x, line_y - 0.29, 0.58, 0.58, color, None, 0.5, MSO_SHAPE.OVAL)
    add_text(s, str(i + 1), x, line_y - 0.29, 0.58, 0.58, 12, True, WHITE, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
    add_text(s, label, x - 0.28, 3.25, 1.15, 0.35, 11.5, True, NAVY, PP_ALIGN.CENTER)
    add_text(s, sub, x - 0.27, 3.65, 1.12, 0.62, 8.2, False, MUTED, PP_ALIGN.CENTER, line_spacing=1.15)

# rule cards
add_rect(s, 0.72, 4.85, 5.75, 1.32, WHITE, LINE, 0.07)
add_text(s, "先结算，后发药 / 检查", 0.95, 4.98, 5.2, 0.35, 12.5, True, NAVY)
add_text(s, "未结算的处方不能发药；未结算的检验不能执行。", 0.95, 5.42, 5.2, 0.52, 9.3, False, MUTED, line_spacing=1.2)

add_rect(s, 6.78, 4.85, 5.85, 1.32, WHITE, LINE, 0.07)
add_text(s, "处方 / 检验必须关联当次挂号", 7.0, 4.98, 5.4, 0.35, 12.5, True, NAVY)
add_text(s, "杜绝跨次就诊、重复收费，也让退费能追溯到原结算。", 7.0, 5.42, 5.35, 0.52, 9.3, False, MUTED, line_spacing=1.2)

add_text(s, "收费不是收钱，是把业务状态推进到下一环。", 0.75, 6.5, 8.6, 0.35, 10.5, False, TEAL, italic=True)
add_footer(s)
add_notes(s, "沿着 8 个点讲一遍，重点停在第 6 步结算：只有结算成功，处方才变 PAID，药房才能发药；检验 paid=1 才能接收。")

# =====================================================================
# 5. INSURANCE STATE MACHINE
# =====================================================================
s = prs.slides.add_slide(prs.slide_layouts[6])
set_bg(s, BG)
add_header(s, "04 · 核心亮点", "医保结算，不是“调个接口”", "六个状态 + 四类异常，把不确定的交易关进笼子。")

# state cards
state_cards = [
    ("待结算", "PENDING", RGBColor(0x8B, 0x9A, 0xAA), RGBColor(0xEE, 0xF2, 0xF6), 0.8, 1.9),
    ("结算中", "SETTLING", BLUE, PALE_BLUE, 2.95, 1.9),
    ("结算成功", "SUCCESS", RGBColor(0x2E, 0x9E, 0x6E), RGBColor(0xE8, 0xF5, 0xEE), 5.1, 1.9),
    ("结算失败", "FAILED", RED, PALE_RED, 0.8, 3.78),
    ("结果未知", "UNKNOWN", AMBER, PALE_AMBER, 2.95, 3.78),
    ("已冲正", "REVERSED", PURPLE, PALE_PURPLE, 5.1, 3.78),
]
for title, code, accent, pale, x, y in state_cards:
    add_rect(s, x, y, 1.85, 0.98, pale, accent, 0.12, line_width=1.2)
    add_text(s, title, x + 0.12, y + 0.14, 1.6, 0.32, 12.5, True, accent)
    add_text(s, code, x + 0.12, y + 0.56, 1.6, 0.22, 7.5, True, accent)

# state arrows
add_line(s, 2.67, 2.39, 2.93, 2.39, MUTED, 1.2, arrow=True)
add_line(s, 4.82, 2.39, 5.08, 2.39, MUTED, 1.2, arrow=True)
# settling -> failed / unknown
add_line(s, 3.35, 2.9, 2.35, 3.76, AMBER, 1.0, MSO_LINE.DASH, True)
add_line(s, 3.85, 2.9, 3.85, 3.76, AMBER, 1.0, MSO_LINE.DASH, True)
# success -> reversed
add_line(s, 6.0, 2.9, 6.0, 3.76, PURPLE, 1.0, MSO_LINE.DASH, True)

add_text(s, "超时 / 断网 / 明确失败", 3.05, 3.1, 2.3, 0.25, 8, False, AMBER, PP_ALIGN.CENTER)
add_text(s, "退费冲正", 6.12, 3.25, 1.2, 0.25, 8, False, PURPLE)

# right exception panel
add_rect(s, 7.3, 1.8, 5.3, 4.95, WHITE, LINE, 0.06)
add_text(s, "四类异常，四种动作", 7.55, 1.98, 4.8, 0.35, 13, True, NAVY)
exceptions = [
    ("01", "接口超时", "置为“结果未知” → 先查询，禁止直接重发", AMBER),
    ("02", "网络断连", "本地挂起 + 记录报文 → 补偿任务重试", BLUE),
    ("03", "明确失败", "回滚本地收费单 → 修正重试或转自费", RED),
    ("04", "重复提交", "requestNo 幂等 + 唯一索引兜底", TEAL),
]
for i, (num, title, body, color) in enumerate(exceptions):
    y = 2.52 + i * 1.02
    add_text(s, num, 7.55, y, 0.34, 0.26, 8.5, True, color)
    add_text(s, title, 7.92, y - 0.02, 1.35, 0.28, 10.5, True, NAVY)
    add_text(s, body, 9.25, y - 0.02, 3.05, 0.65, 8.8, False, MUTED, line_spacing=1.2)
    if i < 3:
        add_line(s, 7.55, y + 0.83, 12.3, y + 0.83, LINE, 0.6)

add_text(s, "不确定时，宁可标记“未知”，也不重复扣款。", 0.75, 6.55, 9.5, 0.35, 11, False, TEAL, italic=True)
add_footer(s)
add_notes(s, "这页是全场重点。讲清楚：结果未知不是失败，不能重发；必须先查询。退费失败也不是退款失败，未冲正不能退款。")

# =====================================================================
# 6. REFUND & DAILY CLOSE
# =====================================================================
s = prs.slides.add_slide(prs.slide_layouts[6])
set_bg(s, BG)
add_header(s, "05 · 核心亮点", "退费与日结：用数据库约束代替口头规范", "规则写进表结构，换个人操作也绕不过去。")

add_text(s, "退费只允许这个顺序", 0.75, 1.85, 5.5, 0.35, 13, True, NAVY)
refund_steps = [("01", "医保冲正", "先调医保冲正接口"), ("02", "本地退款", "冲正成功才退款"), ("03", "票据作废", "最后作废票据")]
for i, (num, title, body) in enumerate(refund_steps):
    x = 0.75 + i * 1.93
    add_rect(s, x, 2.3, 1.78, 1.05, NAVY if i == 0 else WHITE, None if i == 0 else LINE, 0.1)
    add_text(s, num, x + 0.14, 2.4, 0.4, 0.25, 8, True, MINT if i == 0 else TEAL)
    add_text(s, title, x + 0.14, 2.65, 1.5, 0.32, 12, True, WHITE if i == 0 else NAVY)
    add_text(s, body, x + 0.14, 3.0, 1.55, 0.24, 7.8, False, RGBColor(0xC9, 0xD9, 0xE4) if i == 0 else MUTED)
    if i < 2:
        add_line(s, x + 1.78, 2.82, x + 1.93, 2.82, MUTED, 1.0, arrow=True)

add_rect(s, 0.75, 3.75, 5.55, 0.78, PALE_RED, None, 0.08)
add_text(s, "冲正失败 → 挂起转人工；未冲正，不退款。", 0.95, 3.75, 5.2, 0.78, 10, True, RED, anchor=MSO_ANCHOR.MIDDLE)
add_rect(s, 0.75, 4.68, 5.55, 0.78, PALE_AMBER, None, 0.08)
add_text(s, "已发药处方、已出报告检验 → 拒绝退费。", 0.95, 4.68, 5.2, 0.78, 10, True, RGBColor(0xB0, 0x72, 0x12), anchor=MSO_ANCHOR.MIDDLE)
add_text(s, "退费不是“把钱退回去”，而是把医保、收费、票据三个状态同时回滚。", 0.75, 5.72, 5.8, 0.7, 9.2, False, MUTED, line_spacing=1.3)

add_text(s, "三道数据库硬约束", 6.95, 1.85, 5.3, 0.35, 13, True, NAVY)
constraints = [
    ("settle_order.success_key", "一张处方 / 检验单，只能成功结算一次"),
    ("refund_order.success_key", "一笔结算，只能成功退费一次"),
    ("daily_close(cashier_id, close_date)", "日结后，当日收费数据锁定"),
]
for i, (code, desc) in enumerate(constraints):
    y = 2.32 + i * 1.23
    add_rect(s, 6.95, y, 5.5, 1.05, WHITE, LINE, 0.08)
    add_text(s, code, 7.12, y + 0.12, 5.1, 0.28, 8.6, True, TEAL, font=MONO)
    add_text(s, desc, 7.12, y + 0.52, 5.1, 0.35, 9.5, False, TEXT)
add_text(s, "数据库兜底，代码校验，审计留痕——三层防线。", 6.95, 6.05, 5.5, 0.35, 9.5, False, TEAL, italic=True)
add_footer(s)
add_notes(s, "讲退费顺序时用手势比三步：先医保、再本地、再票据。强调不是靠操作员自觉，是 success_key 唯一索引和日结唯一键在兜底。")

# =====================================================================
# 7. SECURITY
# =====================================================================
s = prs.slides.add_slide(prs.slide_layouts[6])
set_bg(s, BG)
add_header(s, "06 · 核心亮点", "敏感数据：存得安全、查得出来、看得见掩码", "加密解决“存”，盲索引解决“查”，掩码解决“看”，审计解决“追”。")

sec_cards = [
    ("AES", "加密存储", "AES-256-GCM", "身份证、手机号、医保号、社保卡号\n四类敏感字段密文落库", BLUE, PALE_BLUE),
    ("HMAC", "盲索引查询", "HMAC-SHA256", "归一化后生成盲索引，精确查询不暴露明文", TEAL, PALE_TEAL),
    ("MASK", "页面掩码", "按角色展示", "姓名、证件、手机号默认脱敏，减少明文暴露", AMBER, PALE_AMBER),
    ("LOG", "审计只追加", "Append-only", "关键操作记录操作人、IP、参数、结果，禁止改删", PURPLE, PALE_PURPLE),
]
for i, (tag, title, en, body, accent, pale) in enumerate(sec_cards):
    x = 0.72 + i * 3.02
    add_rect(s, x, 1.82, 2.86, 2.55, WHITE, LINE, 0.07)
    add_rect(s, x + 0.18, 1.98, 0.62, 0.28, accent, None, 0.3)
    add_text(s, tag, x + 0.18, 1.98, 0.62, 0.28, 6.5, True, WHITE, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
    add_text(s, title, x + 0.18, 2.38, 2.5, 0.35, 13, True, NAVY)
    add_text(s, en, x + 0.18, 2.76, 2.5, 0.25, 7.5, True, accent)
    add_text(s, body, x + 0.18, 3.18, 2.48, 0.95, 8.8, False, MUTED, line_spacing=1.3)

# data flow strip
add_text(s, "一条患者身份证号的旅程", 0.75, 4.72, 4.0, 0.3, 10, True, NAVY)
flow = [("患者身份证号", PALE_BLUE, BLUE), ("AES 密文", PALE_TEAL, TEAL), ("HMAC 盲索引", PALE_AMBER, RGBColor(0xB0, 0x72, 0x12)), ("MySQL 8", PALE_PURPLE, PURPLE)]
for i, (label, pale, accent) in enumerate(flow):
    x = 0.75 + i * 3.02
    add_rect(s, x, 5.12, 2.55, 0.58, pale, None, 0.15)
    add_text(s, label, x, 5.12, 2.55, 0.58, 9.2, True, accent, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
    if i < 3:
        add_line(s, x + 2.55, 5.41, x + 3.0, 5.41, MUTED, 1.0, arrow=True)

add_rect(s, 0.72, 6.0, 11.9, 0.62, WHITE, LINE, 0.1)
add_text(s, "RBAC 数据范围", 0.94, 6.0, 1.55, 0.62, 9.2, True, TEAL, anchor=MSO_ANCHOR.MIDDLE)
add_text(s, "ALL 全院  /  DEPT 本科室  /  SELF 本人", 2.55, 6.0, 5.0, 0.62, 9.2, False, TEXT, anchor=MSO_ANCHOR.MIDDLE)
add_text(s, "密钥分离保管 · 定期轮换 · 日志保留 ≥ 6 个月", 8.25, 6.0, 4.15, 0.62, 8.5, False, MUTED, PP_ALIGN.RIGHT, MSO_ANCHOR.MIDDLE)
add_footer(s)
add_notes(s, "用“存、查、看、追”四个字讲，不要陷入算法细节。强调盲索引让加密字段仍然可以精确查询，这是方案能落地的关键。")

# =====================================================================
# 8. APPOINTMENT / MINI PROGRAM
# =====================================================================
s = prs.slides.add_slide(prs.slide_layouts[6])
set_bg(s, BG)
add_header(s, "07 · 核心亮点", "预约不是加个表单，而是号源治理", "线上只锁号，到院再缴费——不把医保结算搬进小程序。")

# phone mock
add_rect(s, 0.82, 1.72, 3.15, 5.05, NAVY, None, 0.16)
add_rect(s, 0.98, 1.92, 2.83, 4.65, WHITE, None, 0.1)
add_rect(s, 1.65, 1.8, 1.05, 0.08, RGBColor(0x2C, 0x4C, 0x64), None, 0.5)
add_text(s, "9:41", 1.12, 1.98, 0.6, 0.18, 6.5, True, TEXT)
add_text(s, "● ● ●", 3.15, 1.98, 0.55, 0.18, 5.5, False, MUTED)
add_text(s, "预约挂号", 1.12, 2.22, 2.4, 0.3, 12, True, NAVY)
add_text(s, "仁心门诊部", 1.12, 2.54, 1.5, 0.2, 7, False, MUTED)
add_pill(s, "中医科", 1.12, 2.82, 0.82, 0.25, PALE_TEAL, TEAL, 6.5, True)
add_pill(s, "普内科", 2.02, 2.82, 0.82, 0.25, SOFT_WHITE, MUTED, 6.5, False, LINE)
# date chips
for i, (txt, active) in enumerate([("今天\n11/26", True), ("明天\n11/27", False), ("周五\n11/28", False)]):
    x = 1.12 + i * 0.88
    add_rect(s, x, 3.18, 0.78, 0.55, TEAL if active else SOFT_WHITE, None if active else LINE, 0.1)
    add_text(s, txt, x, 3.18, 0.78, 0.55, 6.2, active, WHITE if active else MUTED, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE, line_spacing=1.05)
# doctor card
add_rect(s, 1.12, 3.9, 2.55, 0.82, SOFT_WHITE, LINE, 0.08)
add_rect(s, 1.2, 3.98, 0.4, 0.4, PALE_TEAL, None, 0.5, MSO_SHAPE.OVAL)
add_text(s, "王", 1.2, 3.98, 0.4, 0.4, 7, True, TEAL, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
add_text(s, "王芳 · 副主任医师", 1.68, 4.0, 1.9, 0.22, 7.5, True, NAVY)
add_text(s, "中医科 · 14:00-15:00", 1.68, 4.25, 1.9, 0.2, 6.2, False, MUTED)
add_text(s, "余号 3", 3.05, 4.0, 0.55, 0.2, 6.2, True, TEAL, PP_ALIGN.RIGHT)
# slots
add_text(s, "选择号源", 1.12, 4.88, 1.4, 0.22, 7, True, NAVY)
slot_labels = ["14:00", "14:15", "14:30", "14:45"]
for i, label in enumerate(slot_labels):
    col, row = i % 2, i // 2
    x = 1.12 + col * 1.28
    y = 5.12 + row * 0.42
    active = label == "14:15"
    add_rect(s, x, y, 1.18, 0.32, TEAL if active else SOFT_WHITE, None if active else LINE, 0.1)
    add_text(s, label, x, y, 1.18, 0.32, 6.5, active, WHITE if active else TEXT, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
add_rect(s, 1.12, 6.08, 2.55, 0.39, TEAL, None, 0.12)
add_text(s, "确认预约", 1.12, 6.08, 2.55, 0.39, 7.5, True, WHITE, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)

# right features
features = [
    ("01", "排班生成号源", "按 15 / 20 / 30 分钟切分，每个号源独立容量"),
    ("02", "原子占号", "一条 UPDATE 完成 booked + 1，杜绝并发超卖"),
    ("03", "双重防重", "active_slot_key + active_patient_key 唯一索引"),
    ("04", "签到转挂号", "复用挂号服务，regPaid = 1，生成 R 号进入队列"),
]
for i, (num, title, body) in enumerate(features):
    y = 1.78 + i * 1.08
    add_text(s, num, 4.55, y + 0.05, 0.42, 0.3, 10, True, TEAL)
    add_text(s, title, 5.0, y, 3.0, 0.32, 12.5, True, NAVY)
    add_text(s, body, 5.0, y + 0.4, 7.2, 0.45, 9.2, False, MUTED, line_spacing=1.2)
    if i < 3:
        add_line(s, 4.55, y + 0.92, 12.25, y + 0.92, LINE, 0.6)

add_rect(s, 4.55, 6.25, 7.95, 0.42, PALE_TEAL, None, 0.1)
add_text(s, "小程序 7 页：登录 / 首页 / 号源 / 预约 / 我的预约 / 就诊人 / 我的", 4.72, 6.25, 7.6, 0.42, 8.5, True, TEAL, anchor=MSO_ANCHOR.MIDDLE)
add_footer(s)
add_notes(s, "拿手机界面讲三件事：有排班才有号源；占号是数据库原子操作；线上预约不收费，到院签到才生成挂号并收挂号费。")

# =====================================================================
# 9. ENGINEERING / DELIVERY
# =====================================================================
s = prs.slides.add_slide(prs.slide_layouts[6])
set_bg(s, BG)
add_header(s, "08 · 工程化", "能交付，不只是能跑", "单 JAR、prod 环境隔离、无演示账号、一键启停与备份。")

# terminal
add_rect(s, 0.72, 1.78, 7.05, 3.55, RGBColor(0x0B, 0x1F, 0x33), None, 0.1)
for i, color in enumerate([RGBColor(0xE0, 0x6C, 0x60), RGBColor(0xF0, 0xC0, 0x4A), RGBColor(0x5F, 0xC0, 0x7A)]):
    add_rect(s, 0.95 + i * 0.22, 1.98, 0.1, 0.1, color, None, 0.5, MSO_SHAPE.OVAL)
add_text(s, "Windows PowerShell  ·  交付版", 1.62, 1.94, 5.0, 0.22, 8, False, RGBColor(0x9F, 0xB6, 0xC7))
term_lines = [
    (">  启动门诊系统.cmd", WHITE),
    ("[OK]  MySQL 3307 已启动", MINT),
    ("[OK]  clinic-mis.jar 已加载", MINT),
    ("[OK]  /api/health  UP", MINT),
    ("[OK]  初始管理员已创建", MINT),
    ("[OK]  http://127.0.0.1:8080", RGBColor(0x8F, 0xC9, 0xFF)),
    ("[OK]  备份目录已就绪", MINT),
    ("[OK]  浏览器已打开", MINT),
]
for i, (line, color) in enumerate(term_lines):
    add_text(s, line, 1.0, 2.4 + i * 0.34, 6.4, 0.3, 10.5, False, color, font=MONO)

for i, label in enumerate(["prod profile", "环境变量密钥", "无演示账号"]):
    add_pill(s, label, 0.75 + i * 1.78, 5.55, 1.6, 0.36, WHITE, TEAL, 8.5, True, LINE)

metrics = [
    ("34", "张", "核心业务表", TEAL),
    ("1", "个", "可执行 JAR", BLUE),
    ("34", "个", "单元测试", PURPLE),
    ("5", "个", "集成测试", AMBER),
]
for i, (num, unit, label, accent) in enumerate(metrics):
    col, row = i % 2, i // 2
    x = 8.12 + col * 2.3
    y = 1.78 + row * 1.65
    add_rect(s, x, y, 2.15, 1.45, WHITE, LINE, 0.08)
    add_text(s, num, x + 0.18, y + 0.14, 1.2, 0.5, 25, True, accent)
    add_text(s, unit, x + 0.95, y + 0.3, 0.4, 0.22, 8, False, MUTED)
    add_text(s, label, x + 0.18, y + 0.98, 1.8, 0.24, 9, True, TEXT)

add_rect(s, 0.72, 6.22, 11.9, 0.5, WHITE, LINE, 0.1)
add_text(s, "开发库 clinic  /  测试库 clinic_test  /  交付库独立数据目录", 0.95, 6.22, 7.3, 0.5, 9.2, True, NAVY, anchor=MSO_ANCHOR.MIDDLE)
add_text(s, "三库分离，测试不污染业务数据", 8.55, 6.22, 3.9, 0.5, 9.2, True, TEAL, PP_ALIGN.RIGHT, MSO_ANCHOR.MIDDLE)
add_footer(s)
add_notes(s, "这页回应“能不能交付”。重点讲 prod profile 强制环境变量、默认关闭演示账号、首次启动只创建一个管理员，避免交付包里带弱口令账号。")

# =====================================================================
# 10. DEMO ROUTE
# =====================================================================
s = prs.slides.add_slide(prs.slide_layouts[6])
set_bg(s, BG)
add_header(s, "09 · 现场演示", "8 分钟演示路线", "一条主线走通，三个异常点讲透。")

demo_cards = [
    ("01", "建档挂号", "患者加密建档 → 挂号 → 候诊队列", "看患者号与挂号费"),
    ("02", "分诊接诊", "四级分诊 → 医生接诊 → 诊断", "看队列状态推进"),
    ("03", "开方", "处方 25 元 / 检验 33 元", "看处方 UNPAID、检验 paid=0"),
    ("04", "医保结算", "预结算 → 确认 → 打印票据", "看医保 20 / 自付 5"),
    ("05", "发药 / 检验", "核对已付费 → 发药 → 报告回传", "看 DISPENSED / REPORTED"),
    ("06", "退费 / 日结 / 预约", "冲正 → 退款 → 作废；日结锁定；签到转挂号", "看状态回滚与锁定"),
]
for i, (num, title, body, focus) in enumerate(demo_cards):
    col, row = i % 3, i // 3
    x = 0.72 + col * 4.02
    y = 1.8 + row * 2.0
    add_rect(s, x, y, 3.82, 1.78, WHITE, LINE, 0.07)
    add_text(s, num, x + 0.22, y + 0.18, 0.5, 0.3, 10, True, TEAL)
    add_text(s, title, x + 0.7, y + 0.16, 2.9, 0.34, 12.5, True, NAVY)
    add_text(s, body, x + 0.22, y + 0.7, 3.35, 0.5, 8.8, False, MUTED, line_spacing=1.2)
    add_text(s, focus, x + 0.22, y + 1.32, 3.35, 0.28, 8, True, TEAL)

for i, label in enumerate(["结算幂等", "结果未知先查询", "退费先冲正"]):
    add_pill(s, label, 0.75 + i * 2.05, 6.05, 1.9, 0.4, NAVY, WHITE, 9, True)
add_text(s, "重点看状态，不只看页面。", 8.0, 6.05, 4.15, 0.4, 9.5, False, MUTED, PP_ALIGN.RIGHT, MSO_ANCHOR.MIDDLE)
add_footer(s)
add_notes(s, "演示时不要每个页面都点。建档挂号快速过，把时间留给结算、退费、日结和预约签到。异常场景可以提前准备好数据。")

# =====================================================================
# 11. RESULTS / NEXT
# =====================================================================
s = prs.slides.add_slide(prs.slide_layouts[6])
set_bg(s, BG)
add_header(s, "10 · 总结", "项目成果与下一步", "先把闭环做对，再把规模做大。")

metrics = [
    ("34", "核心表", TEAL), ("12", "业务模块", BLUE), ("13", "Web 页面", PURPLE),
    ("7", "小程序页", AMBER), ("39", "自动化测试", TEAL), ("1", "单 JAR", NAVY),
]
for i, (num, label, accent) in enumerate(metrics):
    x = 0.72 + i * 1.98
    add_rect(s, x, 1.75, 1.86, 1.15, WHITE, LINE, 0.08)
    add_text(s, num, x + 0.15, 1.85, 1.5, 0.45, 23, True, accent)
    add_text(s, label, x + 0.15, 2.38, 1.55, 0.25, 8.5, True, MUTED)

add_rect(s, 0.72, 3.25, 5.85, 2.92, WHITE, LINE, 0.07)
add_text(s, "已经做到", 0.95, 3.42, 2.5, 0.35, 13, True, NAVY)
done = [
    "门诊全流程闭环：建档 → 挂号 → 接诊 → 收费 → 发药 / 检验",
    "医保异常可查询、可补偿、可冲正",
    "敏感数据加密 + 盲索引 + 掩码 + 审计",
    "开发、测试、交付三套环境分离",
]
for i, item in enumerate(done):
    y = 3.9 + i * 0.5
    add_rect(s, 0.98, y + 0.05, 0.16, 0.16, TEAL, None, 0.5, MSO_SHAPE.OVAL)
    add_text(s, item, 1.28, y, 5.05, 0.36, 8.9, False, TEXT, line_spacing=1.1)

add_rect(s, 6.78, 3.25, 5.85, 2.92, NAVY, None, 0.07)
add_text(s, "下一步", 7.02, 3.42, 2.5, 0.35, 13, True, WHITE)
nexts = [
    "真实医保接口适配（替换 Mock）",
    "前端与小程序 UI 自动化测试",
    "Git 分支规范 + CI 流水线",
    "性能、监控与运维告警",
]
for i, item in enumerate(nexts):
    y = 3.9 + i * 0.5
    add_text(s, "→", 7.02, y, 0.3, 0.3, 10, True, MINT)
    add_text(s, item, 7.38, y, 4.9, 0.36, 8.9, False, RGBColor(0xD5, 0xE2, 0xEB), line_spacing=1.1)

add_text(s, "系统价值不在于功能多，而在于每一次收费都能说清楚。", 0.75, 6.55, 9.8, 0.35, 10.5, False, TEAL, italic=True)
add_footer(s)
add_notes(s, "收尾不要逐条念数字。用一句话总结：闭环通了、异常可控、数据安全、能交付。然后自然过渡到提问。")

# =====================================================================
# 12. THANKS
# =====================================================================
s = prs.slides.add_slide(prs.slide_layouts[6])
set_bg(s, NAVY)
c1 = add_rect(s, 8.8, -1.4, 5.8, 5.8, NAVY2, None, 0.5, MSO_SHAPE.OVAL)
set_alpha(c1, 65)
c2 = add_rect(s, 11.0, 4.6, 2.8, 2.8, TEAL, None, 0.5, MSO_SHAPE.OVAL)
set_alpha(c2, 14)
add_rect(s, 0.78, 1.5, 0.07, 2.2, TEAL, None, 0.0, MSO_SHAPE.RECTANGLE)
add_text(s, "THANK YOU", 1.02, 1.38, 5.0, 0.3, 10, True, MINT)
add_text(s, "谢谢观看", 1.0, 1.85, 6.0, 0.9, 40, True, WHITE)
add_text(s, "欢迎现场体验：建档 → 挂号 → 医保结算 → 发药 / 检验 → 退费 / 日结", 1.02, 3.0, 8.6, 0.6, 13, False, RGBColor(0xB9, 0xCB, 0xD8))
for i, (label, w) in enumerate([("演示环境 8080", 1.55), ("测试库 clinic_test", 1.85), ("交付包 dist", 1.6)]):
    add_pill(s, label, 1.02 + i * 1.98, 4.1, w, 0.4, NAVY2, WHITE, 8.8, False, RGBColor(0x2A, 0x55, 0x70))
add_text(s, "仁心门诊部 · 2026.11", 1.02, 6.55, 5.0, 0.3, 9, False, RGBColor(0x7F, 0xA0, 0xB5))
add_notes(s, "留白给提问。如果时间够，可以现场打开小程序展示预约，或打开收费页面展示结果未知查询。")

prs.save("门诊医疗与医保实时结算系统-演示汇报.pptx")
print("saved, slides:", len(prs.slides))
