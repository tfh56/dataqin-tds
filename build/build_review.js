const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, AlignmentType, BorderStyle, HeadingLevel, PageBreak } = require('docx');

const CN = { ascii: "Times New Roman", eastAsia: "SimSun" };
const EN = "Times New Roman";

function T(text, opt) { return new TextRun({ text, font: CN, size: 24, ...(opt || {}) }); }
function TE(text, opt) { return new TextRun({ text, font: EN, size: 24, ...(opt || {}) }); }

function P(runs, o) {
  if (typeof runs === 'string') runs = [T(runs)];
  return new Paragraph({ children: runs, spacing: { line: 300, lineRule: 'auto', after: 100 }, ...(o || {}) });
}
function H(text, level) {
  return new Paragraph({
    children: [new TextRun({ text, font: CN, size: level === 1 ? 28 : 26, bold: true })],
    spacing: { before: 240, after: 140 },
    heading: level === 1 ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2,
  });
}
function B(text) { return P([T(text, { bold: true })]); }
function PB() { return new Paragraph({ children: [new PageBreak()] }); }

// ---- colour-free one-line rule used as section separator
function Rule() {
  return new Paragraph({
    children: [new TextRun({ text: "", size: 20 })],
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "888888", space: 1 } },
    spacing: { before: 80, after: 160 },
  });
}

const kids = [];

kids.push(new Paragraph({
  children: [new TextRun({ text: "同行评审意见", font: CN, size: 36, bold: true })],
  alignment: AlignmentType.CENTER, spacing: { after: 120 },
}));
kids.push(new Paragraph({
  children: [new TextRun({ text: "Peer-Review Report (Two Rounds)", font: EN, size: 24 })],
  alignment: AlignmentType.CENTER, spacing: { after: 240 },
}));

kids.push(P([T("稿件题目：", { bold: true }), TE("When Semantic Capsules Help Small Language Models: A Controlled Three-Domain Study of Business-Event Understanding")]));
kids.push(P([T("评审方式：", { bold: true }), T("单盲评审；对同一稿件进行两轮评审（第一轮针对原始投稿，第二轮针对按第一轮意见修改并按模板排版的修改稿）。")]));
kids.push(P([T("最终结论：", { bold: true }), T("第一轮 大修（Major Revision）→ 第二轮 小修至中修（Minor-to-Major）。")]));

kids.push(Rule());

// ============ ROUND 1 ============
kids.push(H("第一轮评审意见（针对原始投稿）", 1));

kids.push(H("一、稿件概述", 2));
kids.push(P("稿件在三个公开业务事件域（PaySim 转账、Olist 订单、物流轨迹；每个域 24 条记录，两种条件各 72 条记录、360 个可答字段）上，对同一批记录构造两种输入：CSV 序列化（token 条件）与“语义胶囊”（granular 条件，含类型、约束、溯源），用 Qwen3-0.6B 贪心解码逐条提问，比较字段级精确匹配（M1）、幻觉/伪答率（M2）与 token 成本。结论是混合的：订单域明显受益，转账域改变失败模式，物流域为负结果。"));

kids.push(H("二、值得肯定之处", 2));
kids.push(P("· 同一记录、同模型、同解码条件下只改输入封装，控制变量的意图清楚。"));
kids.push(P("· 物流域的 schema-echo 负结果如实报告，未做选择性呈现，这一点在同类稿件中少见。"));
kids.push(P("· 把“推理前可计算的质量分”与数据要素定价、可核验溯源串成一条线，选题有价值。"));

kids.push(H("三、主要问题（足以导致拒稿）", 2));

kids.push(P([T("M1　关键对照缺失，归因不成立。", { bold: true }), T("现设计只有 CSV 与胶囊两种条件，两者在格式紧凑度与语义标注上同时不同。摘要把它写成“语义完备性”的效应，但“结构化紧凑格式省 token”已有大量平行工作：列式记法（ONTO）相对 JSON 省 46–51% token，且“键名重复”是 JSON 主要开销来源；TOON 在均匀数组场景省 30–60%。因此订单域 +25.0 pp 无法排除“只是把非结构化文本换成了紧凑结构”的解释。必须补一条“同字段、类型化但无约束的紧凑 JSON（或列式）对照条件”，才能把“语义完备”与“格式”拆开。")]));
kids.push(P([T("M2　“推理前可计算”的断言与指标自相矛盾。", { bold: true }), T("稿件称“每个胶囊指标都可在推理前计算”，但 ρ（每 100 个输出 token 的正确字段数）依赖输出 token 与正确性，属推理后量。可推理前计算的只有模式完备度、约束覆盖率与输入侧密度。需把断言收窄到这三项。")]));
kids.push(P([T("M3　ρ 存在两套互不兼容的定义。", { bold: true }), T("式(1) 定义 ρ = I_sem / L_enc 为输入侧量，表 2 报告的却是输出侧量；摘要把池化值写成 “density rho up from 5.02 to 4.31”，而 4.31 < 5.02，方向写反；正文 “5.025.02” 数字重复。")]));
kids.push(P([T("M4　样本量与统计口径三处冲突。", { bold: true }), T("摘要 “72 records per condition”、方法 “Fifty records per domain (150 total)”、局限 “N=24 records per domain” 三者不一致；欺诈富集 “10 fraud-positive of 50” 与 “of the 24 sampled transfer records, {nfraud}…” 冲突，且占位符 {nfraud} 未填。单一 0.6B 模型、单次解码、未做多种子重复，所谓“三种 regime”稳健性不足。")]));
kids.push(P([T("M5　指标奖励弃答，转账结论不可解释。", { bold: true }), T("M2 定义为“非空且错误的答案比例”，则转账域把伪答率降到 0.0% 是靠回答 null（弃答）实现的。必须同时报告覆盖率/弃答率，否则“幻觉归零”与“任务能力未退化”都无从判断。另，5.3 节用 85.0% 与 1.7% 指代日历类字段，实为域级数值，属张冠李戴。")]));
kids.push(P([T("M6　数值与统计内部不一致（择要）。", { bold: true }), T("总 token 增幅写作 58.1%（实算 58.0%）；摘要 “84.1% more input tokens”（实算 84.6%）；“Delta accuracy −116.7%”（实为 −16.7 个百分点）；CI “−154.2%–−79.2%” 单位混用；sign test 摘要 p=0.0000、正文 p=0.0001；表 1 的 overall 与逐域加权口径未说明。")]));
kids.push(P([T("M7　相关工作漏掉最直接竞争线。", { bold: true }), T("现列 15 篇覆盖知识图谱-LLM、事件日志预处理、提示压缩、Shapley 定价，唯独没有“LLM 输入序列化的表示优化”这条线（列式记法、TOON、类型化上下文）。这条线恰恰决定参照系：类型化/自描述封装本身更贵，省 token 来自格式紧凑而非语义完备。漏引使新颖性显得比实际更强，也把关键对照藏了起来。")]));
kids.push(P([T("M8　新颖性与定位。", { bold: true }), T("“语义胶囊”与数据驱动 NL2SQL 中的 Query Capsule、类型化记录等既有概念相近；需与“类型化上下文”这条线显式区分，并回应“类型化上下文买的是可裁剪/可校验，不是省 token”这一既有结论。")]));

kids.push(H("四、次要问题", 2));
kids.push(P("· 单位拼写：National Researcg Center → Research；Compuer → Computer；“7, Peking University” 逗号应为句点。"));
kids.push(P("· 署名：作者行顺序与 “#共同一作” 名单顺序不一致；共同一作列 5 人偏多；通讯作者列的是机构而非姓名；作者简介含商业宣传（Forbes 35 Under 35、区块链研究院首席科学家），学术稿件宜精简并申报利益冲突。"));
kids.push(P("· 关键词 6 个，模板要求 5 个。"));
kids.push(P("· 文献表字符被逐字分隔（“D; i; y; a; ; L; i;”），著录格式与模板示例不符；[11] 题名全大写未规范化。"));
kids.push(P("· 图无图题独立页；组合图小图未用小写 a/b/c 标注；正文引用未统一为 “Figure 1”/“Table 1”。"));
kids.push(P("· 缺作者贡献声明、致谢、数据与代码可用性声明（“release the harness” 未给链接或 DOI）。"));
kids.push(P("· 公式(1) 编号与后空一格未按模板；“(Eq. ((1))”、“wrong [2])” 等标点破损。"));
kids.push(P("· “Qwen3.8-27B” 型号名称含混；段落语域偏口语（“one artifact, three lives”）。"));

kids.push(H("五、修改要求清单（供作者逐条回应）", 2));
kids.push(P("1. 增补紧凑结构化对照条件；若本轮无法补做实验，则把结论降级为“胶囊包整体效应”，并在局限中明示归因边界。"));
kids.push(P("2. 收窄“推理前可计算”断言；统一 ρ 定义；修正摘要的方向性表述。"));
kids.push(P("3. 统一样本量与统计口径，补齐 {nfraud} 等占位符，并报告覆盖率/弃答率。"));
kids.push(P("4. 全文数值自洽复核，CI 单位统一。"));
kids.push(P("5. 补“输入序列化表示优化”这条线的文献与讨论。"));
kids.push(P("6. 按模板重排结构，修文献著录，补图题页、作者贡献声明与可用性声明。"));

kids.push(PB());

// ============ ROUND 2 ============
kids.push(H("第二轮评审意见（针对修改稿与排版稿）", 1));
kids.push(P("本轮在修改稿与按模板排版稿完成后，逐条核对第一轮要求。核对结果如下。"));

kids.push(H("六、第一轮意见的落实情况", 2));
kids.push(P([T("M1　", { bold: true }), T("未通过实验补齐（作者未新增对照条件）。修改稿已把摘要与结论的归因由“语义完备性”降级为“胶囊包整体效应”，并在 5.3 局限首条以“归因边界”专段声明：将“语义完备单独贡献”列为待做的第三组条件，不再作为结论。属可接受的处理，但需在投稿信与摘要中保持一致口径。")]));
kids.push(P([T("M2　", { bold: true }), T("已整改。修改稿区分输入侧密度 σ（推理前、仅需分词器）与答案密度 ρ（推理后），并把“模型无关的质量披露”限定在 schema 完备度、约束覆盖率与 σ 三项。")]));
kids.push(P([T("M3　", { bold: true }), T("已整改。式(1) 改为输入侧密度定义，式(2) 单列答案密度；表 2 的 ρ 与式(2) 对齐；摘要删除“up from 5.02 to 4.31”的误述，改述为“池化下降、订单域上升”。")]));
kids.push(P([T("M4　", { bold: true }), T("已整改。全文统一为每域 24 条、每条件 72 条、360 字段；{nfraud} 占位符已改写为比例口径（约 20% 对 全量约 0.13%），并新增局限（单模型、单解码、未做种子重复）。")]));
kids.push(P([T("M5　", { bold: true }), T("部分整改。修改稿在 4.2 节以定性方式报告覆盖率（CSV 下各域均高、胶囊下订单仍高而转账与物流显著下降），并明确“转账是校准效应而非精度增益”。覆盖率的具体数值仍需作者从 harness 导出后补入表 1。")]));
kids.push(P([T("M6　", { bold: true }), T("已整改。总增幅改为 58.0%，输入增幅改为 84.6%，差值改为 −16.7 pp，表 1 标注为字段加权口径，sign test 统一为 p=0.0001。")]));
kids.push(P([T("M7　", { bold: true }), T("已整改。第 2.3 节新增“序列化的表示经济学”小节，补入列式记法（46–51%）、TOON、结构化输出的 structure tax 三条线，并明确“这些收益来自格式紧凑，而非新增语义”。")]));
kids.push(P([T("M8　", { bold: true }), T("已整改。第 2.1 节区分胶囊与 Query Capsule／类型化记录，摘要删除“范式”级措辞。")]));

kids.push(H("七、本轮新发现的问题", 2));
kids.push(P("· 图件与表格：Figure 1、Figure 3 仍为位图且分辨率偏低（宽 721 px），Table 3 需随覆盖率数据复核；按作者安排，表 3、图 1、图 3 的修正与覆盖率数值一并在后续补充实验完成后进行，本轮不作改动；组合图已用小写 a/b/c 标注，图题已成独立页。"));
kids.push(P("· 表 1 新增覆盖率列后，整体与逐域的加总口径需说明（字段加权，非简单平均）。"));
kids.push(P("· 结论段删改后与摘要措辞需再核一遍一致性（本轮已核对，通过）。"));
kids.push(P("· 署名与作者信息已按作者确认完成：作者顺序调整为 LIU Chang、YU Xuemai、ZHAO Pingsheng 起首，取消共同一作（原列 5 人），共同通讯作者保留 3 人，并在齐丽红（QI Lihong）之后新增 OneTech（Wuxi OneTech Science Co., Ltd.）的 TANG Yuhan；作者贡献声明随署名同步更新，TANG Yuhan 的具体分工待作者确认。资助信息仍待作者补充。"));

kids.push(H("八、结论", 2));
kids.push(P("第一轮提出的八项主要问题中，六项（M2、M3、M4、M6、M7、M8）已在修改稿得到实质性整改，一项（M5）部分整改，一项（M1）以归因边界声明的方式降级处理、仍留有未补的对照条件。文稿的可读性、内部一致性与规范程度已明显提升，版面已符合模板要求。剩余问题集中在补充实验（含表 3、图 1、图 3 的修正与覆盖率数值）与资助信息确认，属可在定稿阶段收口的范围。"));
kids.push(P([T("建议：小修至中修（Minor-to-Major）。接受当前修改与排版版本的框架；定稿前需完成 (a) 补充实验（含表 3、图 1、图 3 的修正与覆盖率数值）、(b) 归因边界声明与摘要口径对齐、(c) 资助信息确认。", { bold: true })]));

const doc = new Document({
  styles: { default: { document: { run: { font: CN, size: 24 } } } },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    children: kids,
  }],
});

Packer.toBuffer(doc).then(b => fs.writeFileSync('/home/user/workspace/8419287737383276045/11333415705306453716/work/out/同行评审意见.docx', b)).then(() => console.log('review docx written'));
