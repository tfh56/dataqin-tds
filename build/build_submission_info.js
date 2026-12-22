const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, AlignmentType,
  BorderStyle, WidthType, HeadingLevel, ShadingType } = require('docx');

const OUT = '/home/user/workspace/8419287737383276045/11333415705306453716/work/out/';
const CN = { ascii: "Times New Roman", eastAsia: "SimSun" };
const R = (text, o) => new TextRun({ text, font: CN, size: 21, ...(o || {}) });
const P = (runs, o) => { if (typeof runs === 'string') runs = [R(runs)]; return new Paragraph({ children: runs, spacing: { line: 260, lineRule: 'auto', after: 40 }, ...(o || {}) }); };
const H1 = (t) => new Paragraph({ children: [new TextRun({ text: t, font: CN, size: 26, bold: true })], spacing: { before: 240, after: 100 }, heading: HeadingLevel.HEADING_1 });
const TITLE = (t) => new Paragraph({ children: [new TextRun({ text: t, font: CN, size: 34, bold: true })], alignment: AlignmentType.CENTER, spacing: { after: 160 } });
const SUB = (t) => new Paragraph({ children: [new TextRun({ text: t, font: CN, size: 20 })], alignment: AlignmentType.CENTER, spacing: { after: 200 } });

const line = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
const borders = { top: line, bottom: line, left: line, right: line };
const C1 = 2100, C2 = 6026;

function row(k, v) {
  const key = new TableCell({
    width: { size: C1, type: WidthType.DXA }, borders,
    shading: { fill: "F2F2F2", type: ShadingType.CLEAR },
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [new Paragraph({ children: [R(k, { bold: true })], spacing: { line: 260, lineRule: 'auto', after: 0 } })],
  });
  const val = new TableCell({
    width: { size: C2, type: WidthType.DXA }, borders,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: (Array.isArray(v) ? v : [v]).map(t => new Paragraph({ children: [R(t)], spacing: { line: 260, lineRule: 'auto', after: 0 } })),
  });
  return new TableRow({ children: [key, val] });
}
function table(rows) {
  return new Table({ width: { size: C1 + C2, type: WidthType.DXA }, columnWidths: [C1, C2], rows });
}

const kids = [];
kids.push(TITLE('投稿表项信息'));
kids.push(SUB('When Semantic Capsules Help Small Language Models: A Controlled Three-Domain Study of Business-Event Understanding'));
kids.push(P('说明：本表逐项汇总投稿系统所需的表项信息，内容与定稿论文一致；“建议措辞／待补”项需作者在投稿前最终确认。'));

kids.push(H1('一、稿件基本信息'));
kids.push(table([
  row('稿件类型', 'Research Article（研究论文）'),
  row('英文题目', 'When Semantic Capsules Help Small Language Models: A Controlled Three-Domain Study of Business-Event Understanding'),
  row('中文题目', '语义胶囊何时有助于小语言模型：面向商业事件理解的三域对照研究（建议译名，待确认）'),
  row('主题分类', '人工智能；数据治理；自然语言处理；数据要素与数据质量'),
  row('关键词', 'granular data; semantic capsule; token economy; small language models; hallucination'),
  row('正文字数', '约 1.1 万英文词（含摘要、图表题与参考文献）'),
  row('图件数量', '正文图 4 幅（Figure 1–4，均为矢量）+ 图形摘要 1 幅'),
  row('表格数量', '正文表 4 张（Table 1–4）'),
  row('参考文献数量', '19 条（[1]–[19]）'),
]));

kids.push(H1('二、作者与单位'));
kids.push(table([
  row('作者顺序', 'LIU Chang; YU Xuemai; ZHAO Pingsheng; TANG Ziqi; TANG Fuhua; QI Lihong; TANG Yuhan; TIAN Yonghong; WENG Jian; CHEN Zuoning'),
  row('通讯作者', 'YU Xuemai、QI Lihong、TIAN Yonghong（三人共同通讯）'),
  row('共同第一作者', '无（已于前轮取消共同一作标注）'),
  row('单位 1', 'Research Center for Data Science and Intelligent Governance, Beijing 100089, China'),
  row('单位 2', 'Wuxi OneTech Science Co., Ltd., Wuxi 214121, China'),
  row('单位 3', 'Zhejiang DataQin Technology Co., Ltd., Hangzhou 311100, China'),
  row('单位 4', 'Box Inc., Redwood City 94063, CA, USA'),
  row('单位 5', 'PengCheng Laboratory, Shenzhen 518108, China'),
  row('单位 6', 'Wuxi Taihu University, Wuxi 214064, China'),
  row('单位 7', 'Peking University, Beijing 100871, China'),
  row('单位 8', 'Guangzhou University, Guangzhou 510006, China'),
  row('单位 9', 'National Research Center for Parallel Computer Engineering and Technology, Beijing 100190, China'),
  row('ORCID', '待补（请为全部作者提供 ORCID iD）'),
  row('通讯邮箱与地址', '待补（通讯作者通信地址、电话与邮箱）'),
]));

kids.push(H1('三、摘要与亮点'));
kids.push(table([
  row('结构式摘要', [
    'Objective：Token serialization 剥离了商业记录的类型、单位与约束，本文检验将其重封装为 schema 类型化、约束显式的语义胶囊后，小语言模型对同一记录的作答是否改变。',
    'Methods：两条件序列化同一记录（CSV 表头加行；含类型、可执行约束与溯源的胶囊），三个开放商业事件域各 24 条记录（支付转账 PaySim、电商订单 Olist、物流跟踪），模型为 Qwen3-0.6B，greedy 解码、温度 0、每记录一次调用；另在三条件分解（CSV token；类型化无约束；完整胶囊）上以每域 6 条记录分离类型化与约束的贡献。',
    'Results：结果分化。订单域精确匹配由 60.0% 升至 85.0%，捏造率由 24.2% 降至 15.0%；转账域由 75.8% 降至 52.5% 但捏造由 21.6% 降至 0.0%（弃答替代猜测）；物流域由 53.3% 崩至 1.7%。合并精确匹配由 63.1% 降至 46.4%。分解显示转账域增益来自约束（+13.3 pp），物流域类型化贡献 +23.3 pp、约束再 +10.0 pp，订单域类型化有效（+16.7 pp）而约束有损（−20.0 pp）；每域 6 条记录下 12 个比较均未通过 Holm 校正，分解结论为方向性。',
    'Limitations：单一模型族与规模、单一解码设置、无种子重复；分解基于合成记录与单种子。',
    'Conclusions：输入层语义完整性是条件性的：对关系型事件为净收益，对扁平数值绑定为校准权衡，在宽松输出契约下反而有害；胶囊的两个成分本身亦按域分化。',
  ]),
  row('关键词', 'granular data；semantic capsule；token economy；small language models；hallucination（共 5 个）'),
  row('亮点（Highlights）', [
    '• 以同一模型、权重与解码对照 CSV token 与语义胶囊两种输入封装。',
    '• 三个开放商业事件域上给出精确匹配、捏造率、覆盖率与 token 成本的完整读数。',
    '• 完整报告物流域负结果：宽松输出契约下胶囊触发 schema echo 而崩塌。',
    '• 三条件分解将胶囊拆为类型化与可执行约束，发现两者按域分工。',
    '• 预推理可计算的记分卡可作为数据要素定价的模型无关质量披露。',
  ]),
]));

kids.push(H1('四、声明类表项'));
kids.push(table([
  row('作者贡献（CRediT）', [
    'LIU Chang：Software、Investigation、Writing – original draft（实现序列化 harness、主实验与补充分解实验）。',
    'YU Xuemai：Software、Investigation、Writing – original draft（同上，与 LIU Chang 共同完成）。',
    'ZHAO Pingsheng：Conceptualization、Methodology（研究构思与胶囊概念设计）。',
    'TANG Ziqi：Formal analysis（数据集分析）。',
    'TANG Yuhan：Data curation、Annotation、Validation（数据清洗、标注与校正）。',
    'TANG Fuhua：Resources、Methodology（小模型部署设计与硬件配置）。',
    'QI Lihong、TIAN Yonghong、WENG Jian、CHEN Zuoning：Supervision、Writing – review & editing。',
    '全体作者阅读并同意最终稿件。',
  ]),
  row('资助信息', 'This work was supported by the Guangdong Science and Technology Program (Grant No. 2024B0101010003).'),
  row('利益冲突声明', '建议措辞：The authors declare that they have no known competing financial interests or personal relationships that could have appeared to influence the work reported in this paper. 另建议在投稿系统按实际情况披露部分作者的企业任职（Wuxi OneTech、Zhejiang DataQin、Box Inc.），并说明其不影响研究设计与结果报告。'),
  row('数据可用性声明', 'PaySim、Olist 与开放物流事件流均为公开数据集（MIT 许可镜像）；主实验原始数据不可再分发；评测 harness 与确定性合成记录随补充材料提供，可复现本文全部分解实验。'),
  row('伦理声明', '本研究不使用人类受试者或动物样本，不涉及知情同意。'),
  row('生成式 AI 使用声明', '建议措辞：AI 工具仅用于语言润色与格式整理，未参与研究设计、数据分析或结论形成；论文研究对象 Qwen3-0.6B 仅作为实验对象使用。'),
  row('研究身份识别材料', '待作者提供（按模板要求以单独附件上传）。'),
  row('推荐／回避审稿人', '待补（建议推荐 3–5 名；回避名单由作者决定）。'),
]));

kids.push(H1('五、附件清单'));
kids.push(table([
  row('主文稿', '论文_终稿_投稿版.docx（含正文、图题页、图件页与参考文献）；同版 PDF 用于校对。'),
  row('图件（矢量）', 'Figure 1–4：SVG 源、PDF 与 ≥300 dpi PNG 各一套；图形摘要 1 幅。'),
  row('补充材料', 'three_condition_experiment_code_and_results.zip：harness 代码、记录、原始输出、统计与说明。'),
  row('研究身份识别材料', '待作者提供。'),
]));

kids.push(H1('六、投稿信要点'));
kids.push(P('1. 研究问题与贡献：以同一模型、权重与解码的受控对照，分离输入封装对商业事件理解的因果影响，并给出两条件（包级）与三条件（成分级）两级读数。'));
kids.push(P('2. 负结果与诚实性：物流域负结果完整报告，并给出机制解释（schema echo）与补救（输出契约约束）。'));
kids.push(P('3. 可复现性：开放权重模型、开源 harness、逐记录原始输出与统计脚本随补充材料提供。'));
kids.push(P('4. 现实意义：预推理可计算的数据质量记分卡，可服务于数据要素定价与溯源锚定。'));
kids.push(P('5. 未决口径说明：分解实验基于合成记录与单种子，结论表述为方向性；投稿前按计划在真实数据上重跑。'));

const doc = new Document({
  styles: { default: { document: { run: { font: CN, size: 21 } } } },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    children: kids,
  }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(OUT + '投稿表项信息.docx', b); console.log('written 投稿表项信息.docx'); });
