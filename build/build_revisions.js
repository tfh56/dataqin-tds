const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, AlignmentType, BorderStyle, WidthType, HeadingLevel } = require('docx');

const CN = { ascii: "Times New Roman", eastAsia: "SimSun" };
const R = (text, o) => new TextRun({ text, font: CN, size: 24, ...(o || {}) });
const P = (runs, o) => { if (typeof runs === 'string') runs = [R(runs)]; return new Paragraph({ children: runs, spacing: { line: 300, lineRule: 'auto', after: 100 }, ...(o || {}) }); };
const H1 = (t) => new Paragraph({ children: [R(t, { bold: true, size: 28 })], spacing: { before: 240, after: 140 }, heading: HeadingLevel.HEADING_1 });
const H2 = (t) => new Paragraph({ children: [R(t, { bold: true, size: 25 })], spacing: { before: 200, after: 100 }, heading: HeadingLevel.HEADING_2 });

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
  const out = [new TableRow({ children: header.map((h, i) => cell(h, cols[i], { align: AlignmentType.CENTER, run: { bold: true }, bordersOverride: true, borders: { top: noB, bottom: topB, left: noB, right: noB } })) })];
  rows.forEach(r => out.push(new TableRow({ children: r.map((c, i) => cell(c, cols[i], { align: i === 0 ? AlignmentType.LEFT : AlignmentType.LEFT }) ) })));
  return new Table({ width: { size: cols.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: cols, borders: { top: topB, bottom: topB, left: noB, right: noB, insideHorizontal: noB, insideVertical: noB }, rows: out });
}

const L = [];
const push = (...x) => x.forEach(e => L.push(e));

push(new Paragraph({ children: [R("修改说明（逐条回应评审意见）", { bold: true, size: 36 })], alignment: AlignmentType.CENTER, spacing: { after: 200 } }));
push(P([R("稿件：", { bold: true }), R("When Semantic Capsules Help Small Language Models: A Controlled Three-Domain Study of Business-Event Understanding")]));
push(P([R("流程：", { bold: true }), R("第一轮评审→第一轮修改；第二轮评审（针对修改稿与排版稿）→第二轮排版与复核。本说明逐条列出意见、修改动作与落点。")]));

push(H1("一、总体说明"));
push(P("本稿的核心结论已由“语义完备性提升小模型理解”调整为一个条件化的表述：胶囊封装在关系型事件（订单）上是净收益，在扁平数值绑定（转账）上是校准权衡，在松散输出契约下（物流）为负结果。为配合这一调整，摘要、第 4 章与结论已同步改写口径。"));
push(P("按第一轮意见，已完成三类工作：一是内部一致性整改（样本量、token 增幅、ρ 的定义与方向、统计口径）；二是定位与文献补强（新增“序列化的表示经济学”小节，明确格式紧凑与语义标注的区分）；三是规范整改（作者署名、单位、关键词数、文献著录、图题页、声明与公式编号）。"));
push(P("按模板要求，全文重排为：题目—作者—单位—结构化摘要—关键词—1 引言—2 文献综述—3 方法—4 结果—5 讨论—6 结论—作者贡献—致谢—参考文献—支持信息—图题页—图—表。正文小四 Times New Roman，通栏单倍行距，公式后空一格并加小括号序号，表为三线表、表注以 Note 起头。"));
push(P([R("需特别说明：", { bold: true }), R("第一轮意见中的核心一条（缺少“类型化但无约束”的紧凑对照条件）本轮未通过补做实验解决，而是按评审给的替代路径处理——把结论降级为“胶囊包整体效应”，并在 5.3 节以“（i）归因”专段声明边界。该项列为最重要的待办，非本轮可闭合。")]));

push(H1("二、第一轮：逐条回应"));

const rows1 = [
  ["M1", "关键对照缺失，归因不成立：CSV 与胶囊同时改变格式紧凑度与语义标注。", "未补做第三组条件对照；摘要与结论的归因由“语义完备性”降级为“胶囊包整体效应”，5.3 节新增“（i）归因”专段，并把“语义完备单独贡献”列为待做的开放问题。", "摘要、1、5.3、6"],
  ["M2", "“推理前可计算”断言与 ρ 自相矛盾。", "区分输入侧密度 σ（推理前、仅需分词器）与答案密度 ρ（推理后）；把“模型无关的质量披露”限定为 schema 完备度、约束覆盖率与 σ 三项。", "3.2、5.2"],
  ["M3", "ρ 两套定义并存；摘要方向写反。", "式(1) 改为输入侧密度 σ，式(2) 单列答案密度 ρ；表 2 与式(2) 对齐；摘要删除“up from 5.02 to 4.31”，改述为“池化下降、订单域由 4.17 升到 6.34”。", "3.2、4.3、摘要、表 2"],
  ["M4", "样本量与统计口径三处冲突；{nfraud} 未填。", "全文统一为每域 24 条、每条件 72 条、360 字段；占位符改为比例口径“约 20% 对 全量约 0.13%”；新增单模型、单解码、未做种子重复的局限。", "3.3、4.1、5.3、摘要"],
  ["M5", "M2 奖励弃答，转账结论不可解释；5.3 用域级数指代字段级。", "4.2 节新增覆盖率（M3）讨论，明确“转账是校准效应而非精度增益”；表 1 增设 M3 列。覆盖率具体数值本轮以定性标注（high/reduced/collapsed）呈现，待作者由 harness 导出补入。", "4.1、4.2、表 1"],
  ["M6", "多处数值与统计内部不一致。", "逐项复核：总增幅 58.1%→58.0%，输入增幅 84.1%→84.6%，差值 −116.7%→−16.7 pp，CI 单位统一，sign test 统一为 p=0.0001，表 1 标注字段加权口径。", "摘要、4.1、4.3、表 1、表 2"],
  ["M7", "漏掉“输入序列化表示优化”这条线。", "新增 2.3 节“序列化的表示经济学”，补入列式记法（46–51%）、TOON（30–60%）、结构化输出的 structure tax 三条线，并点明其收益来自格式紧凑而非新增语义。新增参考文献 [16]–[19]。", "2.3、参考文献"],
  ["M8", "与 Query Capsule／类型化记录定位不清。", "2.1 节显式区分胶囊与 Query Capsule 的对象与下游任务；摘要删除“范式”级措辞。", "2.1、摘要"],
  ["次要项", "单位拼写、署名顺序、共同一作人数、通讯作者写法、关键词数、文献著录、图题页、声明缺失、公式标点、口语化语域。", "Research/Computer 拼写已修；作者顺序调整为 LIU Chang、YU Xuemai、ZHAO Pingsheng 起首，取消共同一作（原列 5 人），共同通讯作者保留 3 人，并在齐丽红（QI Lihong）之后新增 OneTech 的 TANG Yuhan；通讯作者改为姓名写法；关键词减为 5 个；文献重排为规范著录；新增图题页与作者贡献、致谢、支持信息；公式编号改为 (1)(2) 并后空一格；口语化表述改为中性与学术表述。", "全文"],
];
push(tbl([700, 2900, 3600, 1426], ["编号", "评审意见", "修改内容", "修改位置"], rows1));

push(H1("三、第二轮：排版稿复核与新增整改"));
push(P("第二轮评审针对修改稿与排版稿，核对结果为新发现四类问题，并已完成整改："));
push(P("· 图件与表格的修正安排：Figure 1、Figure 3 仍为位图且分辨率偏低（宽 721 px），Table 3 需随覆盖率数据复核；按作者安排，表 3、图 1、图 3 的修正与覆盖率数值一并在后续补充实验完成后进行，本轮排版稿不作改动，仅按模板以独立页承载图题与图。"));
push(P("· 表 1 增列覆盖率后口径：在表注中明确整体行为字段加权、非简单域平均。"));
push(P("· 结论段与摘要一致性：已逐句核对，通过。"));
push(P("· 作者贡献声明与资助信息：已按模板补入作者贡献声明，资助信息维持不臆造、留待作者补充。"));

push(H1("四、修改前后关键数值对照"));
const rows2 = [
  ["每域记录数", "摘要 72／方法 50／局限 24（三处冲突）", "统一为 24 条/域、72 条/条件、360 字段", "与 sign test 的 72 对一致"],
  ["欺诈富集", "“10 fraud-positive of 50”与“24 sampled…{nfraud}”冲突，占位符未填", "约 20% 对 全量约 0.13%（比例口径）", "保留富集比例、避免臆造计数"],
  ["总 token 增幅", "58.1%", "58.0%", "376/238 实算"],
  ["输入 token 增幅", "84.1%（摘要）", "84.6%", "323/175 实算"],
  ["精度差", "−116.7%", "−16.7 个百分点", "46.4−63.1"],
  ["ρ 方向", "摘要“up from 5.02 to 4.31”（与数值方向相反）", "池化 5.02→4.31 为下降；订单域 4.17→6.34 为上升", "数值方向自洽"],
  ["sign test", "摘要 0.0000／正文 0.0001", "统一 p = 0.0001", "统一口径"],
  ["ρ 定义", "式(1) 输入侧、表 2 输出侧并存", "式(1)=σ 输入侧；式(2)=ρ 输出侧", "消除双定义"],
];
push(tbl([1800, 2900, 2600, 2326], ["项目", "原稿", "修改稿", "依据"], rows2));

push(H1("五、需作者确认的事项"));
push(P("以下四项无法由修改自身闭合，需作者提供原始信息或数据，本轮以规范口径先行占位："));
push(P("1. 表 3、图 1、图 3 的修正，连同覆盖率（M3）的逐域数值，安排在后续补充实验完成后一并完成；本轮以定性标注（high/reduced/collapsed）呈现，不作改动。"));
push(P("2. 第三组条件对照（同字段、类型化但无约束的紧凑 JSON 或列式记法）是否补做，决定“语义完备”能否从“胶囊包”中剥离。"));
push(P("3. 作者署名已按作者确认落实（作者顺序调整、共同一作取消、共同通讯作者 3 人、齐丽红之后新增 OneTech 的 TANG Yuhan），仅 TANG Yuhan 的作者贡献分工待作者确认。"));
push(P("4. 资助信息待作者补充。"));
push(P([R("以上（1）（2）为第一轮评审的核心遗留项，建议在投稿信与摘要中与本说明保持同一口径。", { bold: true })]));

const doc = new Document({
  styles: { default: { document: { run: { font: CN, size: 24 } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } }, children: L }],
});
Packer.toBuffer(doc).then(b => fs.writeFileSync('/home/user/workspace/8419287737383276045/11333415705306453716/work/out/修改说明.docx', b)).then(() => console.log('revisions docx written'));
