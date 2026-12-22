const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, AlignmentType, BorderStyle, WidthType, HeadingLevel } = require('docx');

const CN = { ascii: "Times New Roman", eastAsia: "SimSun" };
const R = (text, o) => new TextRun({ text, font: CN, size: 24, ...(o || {}) });
const P = (runs, o) => { if (typeof runs === 'string') runs = [R(runs)]; return new Paragraph({ children: runs, spacing: { line: 300, lineRule: 'auto', after: 100 }, ...(o || {}) }); };
const H1 = (t) => new Paragraph({ children: [R(t, { bold: true, size: 28 })], spacing: { before: 240, after: 140 }, heading: HeadingLevel.HEADING_1 });

function cell(txt, w, o) {
  const noB = { style: BorderStyle.NONE, size: 0, color: "auto" };
  const line = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
  return new TableCell({
    width: { size: w, type: WidthType.DXA },
    borders: { top: noB, bottom: line, left: noB, right: noB },
    margins: { top: 60, bottom: 60, left: 80, right: 80 },
    children: [new Paragraph({ children: [R(txt, { size: 20, ...((o && o.run) || {}) })], alignment: (o && o.align) || AlignmentType.LEFT, spacing: { line: 260, lineRule: 'auto', after: 0 } })],
  });
}
function tbl(cols, header, rows) {
  const topB = { style: BorderStyle.SINGLE, size: 8, color: "000000" };
  const noB = { style: BorderStyle.NONE, size: 0, color: "auto" };
  const out = [new TableRow({ children: header.map((h, i) => cell(h, cols[i], { align: AlignmentType.CENTER, run: { bold: true } })) })];
  rows.forEach(r => out.push(new TableRow({ children: r.map((c, i) => cell(c, cols[i])) })));
  return new Table({ width: { size: cols.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: cols, borders: { top: topB, bottom: topB, left: noB, right: noB, insideHorizontal: noB, insideVertical: noB }, rows: out });
}

const L = [];
const push = (...x) => x.forEach(e => L.push(e));

push(new Paragraph({ children: [R("论文改写说明（整合三条件分解实验）", { bold: true, size: 36 })], alignment: AlignmentType.CENTER, spacing: { after: 200 } }));
push(P([R("稿件：", { bold: true }), R("When Semantic Capsules Help Small Language Models: A Controlled Three-Domain Study of Business-Event Understanding")]));
push(P([R("改写范围：", { bold: true }), R("把补充的三条件分解实验（T／TyU／C）整合进稿件，并同步改写摘要、引言、文献综述、方法、结果、讨论、结论、声明与图表页。正文所有数值采用主口径（未截断，物流域按 320 token 预算计分）。")]));
push(P([R("基线：", { bold: true }), R("在原排版稿（build_paper.js 生成的 16 页定稿）上改写，版式、作者行、三条件术语与 19 条参考文献保持不变；改写后为 21 页。")]));

push(H1("一、总体说明"));
push(P("改写围绕一个新增实验展开。原稿在 5.3 节把“语义完备性的单独贡献”列为未做的开放问题，因为原设计只有 CSV 与胶囊两个条件，二者同时改变了格式紧凑度与语义标注。本轮把胶囊拆成两个成分并加入第三个条件：T＝CSV 表头＋行；TyU＝类型化 schema＋单位＋溯源、无约束等式；C＝完整胶囊。TyU 与 C 之间只差约束块，因此 C−TyU 分离可执行约束，TyU−T 分离类型化。"));
push(P("分解的结论是按域分化的：转账域收益全部来自约束（C−TyU＝+13.3 pp，4 胜 0 负），物流域类型化先贡献 +23.3 pp、约束再叠加 +10.0 pp，订单域类型化是有效成分（TyU−T＝+16.7 pp）而加约束反而损失 20.0 pp（6 条记录全部变差）。总体看类型化 +11.1 pp、约束仅 +1.1 pp。"));
push(P([R("统计边界已在正文如实写入：", { bold: true }), R("每域仅 6 条记录、单模型单种子，12 个比较在 Holm 校正后无一过 α＝0.05（最小校正 p＝0.094），因此正文一律表述为“效应方向”而非确证结论；5.3 节（i）归因局限据此重写，原“未做第三条件”的表述已被删除。")]));

push(H1("二、逐处改写对照"));
const rows1 = [
  ["摘要·Methods", "只描述两条件设计（CSV 与胶囊，每条件 72 条）", "补入三条件分解设计：18 条记录、每域 6 条，用于分离类型化与可执行约束"],
  ["摘要·Results", "止于 63.1%→46.4%、输入 token +84.6%、总 token +58.0%", "补入分解结果：转账约束 +13.3 pp、物流类型化 +23.3 pp 与约束 +10.0 pp、订单约束 −20.0 pp（6 条全负）；总体类型化 +11.1 pp、约束 +1.1 pp；Holm 校正后无一显著"],
  ["摘要·Limitations", "“条件同时改变语义标注与载荷紧凑度，所测差异属于胶囊包，不属于语义完备性”", "改为“已做分解，但每域 6 条、单种子，12 个比较无一过校正，归因仅为方向性”"],
  ["摘要·Conclusions", "“输入层语义完备性是有条件的”", "补一句“胶囊的两个成分本身也是按域分化的：类型化承担订单与物流收益，约束承担转账收益、在订单域为负”"],
  ["1 引言", "归因说明指向 5.3 节（未做的第三条件）", "改为指向 4.5 节，并写明“报告其检验力边界”"],
  ["1 贡献点 (ii)", "控制式三域评测，含物流负结果", "增列“补充的三条件分解，分离类型化与可执行约束（4.5 节）”"],
  ["2.3 表示经济学", "以 structure tax 收尾", "增一句：类型化与约束是可分还是只能作为整体，由 4.5 节直接回答"],
  ["3.4 条件与模型", "两条件（CSV／胶囊）", "增一段：该比较测的是胶囊包而非成分，指向 3.6 节"],
  ["3.6（新增）", "无", "三条件分解设计：三条件定义、唯一变量为约束块、配对设计、18 条／54 次调用、合成记录生成器的说明、统计方法"],
  ["4.4 胶囊失效处", "以 5.3 节局限收尾", "增一句：分解在受控条件下复现了 schema echo 机制（TyU 的 schema 4-gram 重叠 0.082／0.333，T 与 C 均为 0.000）"],
  ["4.5（新增）", "无", "三条件分解结果：总体与三个域的逐域读数、机制事实、统计边界、96→320 token 预算敏感性"],
  ["5.3 (i) 归因", "“未做第三条件，属最重要的开放问题”", "改为“已做分解，成分按域分化；但每域 6 条、单种子、合成记录，一律按方向性报告，Table 1 的包级读数仍为确证结果”"],
  ["5.3 (ii) 规模与检验力", "24 条／域", "补“分解为 6 条／域”"],
  ["6 结论", "“池化比较估计的是胶囊包，分离语义贡献需第三条件”", "改为“分解把胶囊包拆为类型化与约束，转账收益在约束块（+13.3 pp）、物流收益在类型化（+23.3 pp）、订单域约束为负（−20.0 pp），并注明域级符号基于 6 条记录”"],
  ["6 未来工作", "“做无约束紧凑基线以分离格式与语义”", "改为“在 24 条全样本与真实数据上重跑三条件分解”，紧凑格式对照（ONTO、TOON）单列"],
  ["作者贡献／致谢／支持信息", "面向两条件实验", "补入三条件分解（运行、发布内容、算力说明）"],
  ["图题页／图页", "Fig. 1–3", "新增 Fig. 4（三条件分解的逐域 M1 柱状图）"],
  ["表页", "Table 1–2", "新增 Table 3（三条件记分：M1／M2／token／ρ／覆盖率）与 Table 4（12 个计划比较）"],
];
push(tbl([1500, 4400, 3126], ["位置", "原表述", "改写后表述"], rows1));

push(H1("三、新增图表"));
push(P("Table 3 为三条件记分表，新增 M2（制造率）、输入／输出 token 均值、答案密度 ρ 与覆盖率四类列；表注明确“总体行为 18 条配对记录的简单均值，非 Table 1 的字段加权口径”。"));
push(P("Table 4 为 12 个计划比较（每域 3 个 × 4 行区组），给出 pp 差值、95% 自助置信区间、记录级胜／负／平计数、sign test p 与域内 Holm 校正 p；最小校正 p＝0.094，表注写明无一项达到 α＝0.05。"));
push(P("Fig. 4 为三条件分解的逐域精确匹配柱状图，取自本轮实验产物（fig_three_condition.png，1500×800 px，英文图例）。"));

push(H1("四、数值口径修正（重要）"));
push(P("本轮核对发现一处口径不一致，已按论文自身定义统一，请复核。实验脚本把 M2 的分母固定为 5 个提问字段（wrong_nonnull_fields/5），而论文 3.5 节与 Table 1 表注把 M2 定义为“非空答案中答错的比例”。改写版 Table 3 一律采用论文定义（逐记录非空错答占比的均值），因此下列单元格数值与上一轮交付的实验结果文档不同；差异仅出现在有弃答的单元格。"));
const rows2 = [
  ["Transfers · TyU", "20.0", "25.0", "6 条中有弃答，分母由 5 变为非空答案数"],
  ["Orders · T", "23.3", "35.0", "同上，订单域 token 条件弃答最多"],
  ["Orders · TyU", "20.0", "25.0", "同上"],
  ["Logistics · C", "30.0", "30.8", "同上"],
  ["Overall · T", "40.0", "44.4", "18 条配对均值"],
  ["Overall · TyU", "26.7", "30.0", "同上"],
  ["Overall · C", "32.2", "32.5", "同上"],
];
push(tbl([1900, 2400, 2400, 2326], ["域／条件", "旧交付口径 M2（%）", "论文口径 M2（%）", "说明"], rows2));
push(P("未列出的单元格两种口径数值相同（该条件在 5 个字段上均作答）。旧交付口径本身标注为“非空错答占比”，与其实算分母不符，属标注与算法不一致；此处按论文定义取数，未改动任何原始记录。"));
push(P([R("另一项敏感性：", { bold: true }), R("物流域在 96 token 上界下，T 与 TyU 各有 5／6 条被截断，会把 C−TyU 从真实的 +10.0 pp 放大到 +56.7 pp。Table 3 采用 320 token 上界（T 36.7%、TyU 60.0%、C 70.0%），54 条答案零截断，敏感性已在 4.5 节正文写明。")]));

push(H1("五、待作者确认与遗留事项"));
push(P("1. 资助信息待作者提供，本轮仍未臆造。"));
push(P("2. TANG Yuhan 的作者贡献分工待确认后补入作者贡献声明。"));
push(P("3. 三条件分解目前基于合成记录与单种子，投稿前建议在 PaySim、Olist 与物流真数据上以 24 条／域重跑；重跑后 Table 3／Table 4 与 4.5 节数值需同批替换。"));
push(P("4. Table 1 的覆盖率（M3）逐域精确值仍以定性标注呈现，待由 harness 导出补入；Figure 1 与 Figure 3 仍为位图（宽 721 px，约 138 dpi），低于 300 dpi，列为待替换项。"));
push(P("5. 若采纳本轮的归因口径，建议投稿信中与摘要保持同一表述：胶囊收益按域分化，类型化与约束各自承担不同域的增益，且分解结论为方向性。"));
push(P([R("本次未改动的部分：", { bold: true }), R("Table 1、Table 2 及其数值，Figure 1–3，参考文献 [1]–[19]，图形摘要，作者行与单位行。")]));

const doc = new Document({
  styles: { default: { document: { run: { font: CN, size: 24 } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } }, children: L }],
});
Packer.toBuffer(doc).then(b => fs.writeFileSync('/home/user/workspace/8419287737383276045/11333415705306453716/work/out/改写说明.docx', b)).then(() => console.log('rewrite note written'));
