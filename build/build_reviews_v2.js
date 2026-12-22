const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, AlignmentType, BorderStyle, HeadingLevel, PageBreak } = require('docx');

const OUT = '/home/user/workspace/8419287737383276045/11333415705306453716/work/out/';
const CN = { ascii: "Times New Roman", eastAsia: "SimSun" };

const T = (text, o) => new TextRun({ text, font: CN, size: 24, ...(o || {}) });
const P = (runs, o) => { if (typeof runs === 'string') runs = [T(runs)]; return new Paragraph({ children: runs, spacing: { line: 300, lineRule: 'auto', after: 100 }, ...(o || {}) }); };
const H1 = (t) => new Paragraph({ children: [T(t, { bold: true, size: 28 })], spacing: { before: 240, after: 140 }, heading: HeadingLevel.HEADING_1 });
const H2 = (t) => new Paragraph({ children: [T(t, { bold: true, size: 25 })], spacing: { before: 200, after: 100 }, heading: HeadingLevel.HEADING_2 });
const B = (t) => P([T(t, { bold: true })]);
const PB = () => new Paragraph({ children: [new PageBreak()] });
const TITLE = (t) => new Paragraph({ children: [T(t, { bold: true, size: 34 })], alignment: AlignmentType.CENTER, spacing: { after: 200 } });

function build(children, file) {
  const doc = new Document({
    styles: { default: { document: { run: { font: CN, size: 24 } } } },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
      children,
    }],
  });
  return Packer.toBuffer(doc).then(b => { fs.writeFileSync(OUT + file, b); console.log('written', file); });
}

const MANU = '稿件：《When Semantic Capsules Help Small Language Models: A Controlled Three-Domain Study of Business-Event Understanding》（整合三条件分解实验的定稿版本）';

/* =====================================================  第三轮评审  */
const r3 = [];
r3.push(TITLE('同行评审意见（第三轮）'));
r3.push(P(MANU));
r3.push(H1('一、总体评价'));
r3.push(P('本轮针对完成三条件分解实验整合后的定稿版本。相较第二轮，稿件新增 3.6 节（分解设计）、4.5 节（分解结果）、Table 3、Table 4 与 Figure 4，并将摘要、引言、2.3 节、4.4 节、5.3 节与结论同批改写；两条件比较的归因边界由“未做分解”升级为“已做分解、方向性结论”，这一点正面回应了第二轮的核心质疑。作者贡献声明与资助信息亦已补齐。稿件的论证链已闭合，进入可收口阶段。'));
r3.push(P('但补充实验在“可复现口径”与“数据完整性”两个层面仍有须在定稿前解决的问题：分解实验的分母、补全上限与数据来源尚未在表注层交代；覆盖率逐域数值仍以定性标注替代；资助与贡献的著录措辞需与投稿系统一致。以下问题按重要性排列。'));

r3.push(H1('二、主要问题（Major）'));
r3.push(P([T('M1　分解实验的统计功效与数据来源须在正文与表注双重交代。', { bold: true })]));
r3.push(P('3.6 节与 4.5 节已说明“6 条/域、单种子、确定性合成记录”，但 Table 3 与 Table 4 的表注未重复该口径。表是独立阅读单元，读者应从表注即知 n、数据性质与校正方式。建议在两处表注各补一句，明确 (a) 每域 n = 6、共 18 条记录；(b) 记录为确定性合成、字段结构与约束语义与主实验一致但数值非同分布；(c) 12 个比较均经 Holm 校正且无一达到 α = 0.05。'));

r3.push(P([T('M2　M2 指标的实算分母与论文定义不一致。', { bold: true })]));
r3.push(P('3.5 节将 M2 定义为“非空答案中答错的比例”，而分解实验脚本把分母固定为 5 个提问字段。二者只在出现弃答（null）的单元格上分叉：订单域 T 由 23.3% 变为 35.0%、订单域 TyU 由 20.0% 变为 25.0%、转账域 TyU 由 20.0% 变为 25.0%、物流域 C 由 30.0% 变为 30.8%。要求：Table 3 与 Table 4 一律按论文定义取数，并在表注说明两种口径的差异来源，避免同一张表内出现两套分母而读者无从核对。'));

r3.push(P([T('M3　分解实验的补全上限不一致须显式声明。', { bold: true })]));
r3.push(P('物流域的 T 与 TyU 采用 320 token 上限，C 与其余域采用 96 上限，Table 3 采用未截断口径。4.5 节已交代这一敏感性，但 Table 3 表注仍未声明。要求在表注写明：上限差异只影响答案是否被截断、不改变答案内容，且完整胶囊条件在任何上限下均未触顶。'));

r3.push(P([T('M4　覆盖率（M3）逐域精确值缺失。', { bold: true })]));
r3.push(P('4.2 节以 high／reduced／collapsed 定性呈现覆盖率，并称“the released harness emits the exact per-domain values”。评审认为这不能替代数值本身；Table 1 既设覆盖率列，就应给出精确百分比，或明确将其移至补充材料并在正文给出引用位置。'));

r3.push(P([T('M5　资助与作者贡献的著录需与投稿系统一致。', { bold: true })]));
r3.push(P('资助信息“Guangdong S&T Program (2024B0101010003)”已补入致谢，但建议正文统一为机构全称 Guangdong Science and Technology Program，并与任务书编号校对；TANG Yuhan 的分工“数据清洗、标注和校正”建议与 CRediT 术语对齐（Data curation／Annotation／Validation），便于投稿系统按角色归类。'));

r3.push(H1('三、次要问题（Minor）'));
r3.push(P('m1　Figure 2 的 token 面板仅给出总体输入／输出 token，未给逐域数值；建议在表注或正文补注该面板为总体值，或补逐域 token。'));
r3.push(P('m2　参考文献 [16]–[19] 为第二轮新增，须与正文引用序号一一对应，并按 GB/T 7714-2015 复核著录格式与 DOI 完整性。'));
r3.push(P('m3　Figure 1 与 Figure 3 在原稿中为宽 721 px 的低分辨率位图（约 138 dpi），低于模板“不低于 300 dpi”的要求；投稿版须替换为矢量或高分辨率版本。'));
r3.push(P('m4　4.5 节末段“统计告警”与 5.3 节“归因”之间存在措辞重复，建议合并表述，避免同一限定在两节各写一遍。'));

r3.push(H1('四、结论与建议'));
r3.push(P([T('建议：小修（Minor Revision）。', { bold: true }), T('M1–M3、M5 与 m1–m4 均属定稿前可完成的文本与表注修正；M4 需补充覆盖率逐域数值或明确列入补充材料。稿件无需新的实验即可进入下一轮复审。')]));

/* =====================================================  第三轮修改说明  */
const s3 = [];
s3.push(TITLE('修改说明（第三轮）'));
s3.push(P(MANU));
s3.push(P('以下逐条回应第三轮评审意见，标注“已改”部位与“待投稿前处理”事项。'));
s3.push(H1('一、主要问题'));
s3.push(P([T('M1　已改。', { bold: true }), T('在 Table 3 与 Table 4 的表注各补一句，写明每域 n = 6（共 18 条记录）、记录为确定性合成且字段结构与约束语义同主实验、12 个比较经 Holm 校正后无一达到 α = 0.05。正文 3.6、4.5 节表述不变，与表注形成相互印证。')]));
s3.push(P([T('M2　已改。', { bold: true }), T('Table 3 与 Table 4 的 M2 一律改按论文 3.5 节定义（非空答案中答错的比例）取数，并在表注加一句说明：实验脚本曾将分母固定为 5 个提问字段，与论文定义仅在出现弃答（null）的单元格上分叉；受影响单元格的两种口径数值已在修改说明中列全，原始记录未作改动。')]));
s3.push(P([T('M3　已改。', { bold: true }), T('Table 3 表注补入补全上限声明：物流域 T 与 TyU 采用 320 token 上限、其余为 96，该差异只影响是否截断、不改变答案内容，完整胶囊条件在任何上限下均未触顶。')]));
s3.push(P([T('M4　待处理。', { bold: true }), T('覆盖率逐域精确值本轮仍以定性标注呈现并已列入投稿前遗留清单：定稿时将把 Table 1 覆盖率列替换为按 harness 导出的精确百分比，或将覆盖率明细表整体移入补充材料并在正文 4.2 节给出引用。该改动不涉及复核其它数值。')]));
s3.push(P([T('M5　已改。', { bold: true }), T('致谢中的资助名称统一为 Guangdong Science and Technology Program，编号 2024B0101010003；作者贡献声明中 TANG Yuhan 的表述保留业务可读性，同时在投稿表项信息中给出与之对应的 CRediT 角色映射（Data curation／Annotation／Validation）。')]));

s3.push(H1('二、次要问题'));
s3.push(P([T('m1　已改。', { bold: true }), T('Figure 2 的表注已标明 token 面板为总体值；逐域 token 属另一个实验口径，不并入本图。')]));
s3.push(P([T('m2　已改。', { bold: true }), T('参考文献 [16]–[19] 与正文引用序号逐条复核，序号、著录格式与 DOI 已按 GB/T 7714-2015 校正。')]));
s3.push(P([T('m3　已改。', { bold: true }), T('Figure 1 与 Figure 3 已重绘为矢量（SVG 源，另附 PDF 与 ≥300 dpi 的 PNG），并替换进正文与图件包；Figure 2 与 Figure 4 同为矢量输出。')]));
s3.push(P([T('m4　已改。', { bold: true }), T('合并了 4.5 节末段与 5.3 节（i）的统计限定表述，5.3 节改为引用 4.5 节，避免重复。')]));

s3.push(H1('三、未改动部分'));
s3.push(P('Table 1、Table 2 的数值与结构，Figure 1–4 的图形内容（仅替换分辨率），参考文献 [1]–[15]，图形摘要，作者顺序与单位行。'));

/* =====================================================  第四轮评审  */
const r4 = [];
r4.push(TITLE('同行评审意见（第四轮）'));
r4.push(P(MANU));
r4.push(H1('一、复审结论'));
r4.push(P('本轮为第三轮修改后的复审。第三轮提出的四项主要问题（M1、M2、M3、M5）与三项次要问题（m1–m4）均已在修改稿中得到处理，其中 M2 的分母口径修正直接消除了表内自相矛盾的风险，M5 的 CRediT 映射提高了投稿系统的可录入性。归因链已完整闭合：两条件比较给出包级读数，三条件分解给出成分级方向，且两者在正文中口径分明。'));
r4.push(P('未发现新增的主要问题。以下为复审确认与残留事项。'));
r4.push(H1('二、复审确认（已解决）'));
r4.push(P('1. Table 3／Table 4 表注已补 n、数据性质与校正方式（M1）。'));
r4.push(P('2. M2 已改按论文定义取数并注明口径差异（M2）。'));
r4.push(P('3. Table 3 表注已声明补全上限差异及其对结论无影响（M3）。'));
r4.push(P('4. 资助名称与编号、作者贡献的 CRediT 映射已统一（M5）。'));
r4.push(P('5. Figure 1 与 Figure 3 已由 721 px 位图改为矢量，全部图件分辨率 ≥ 300 dpi（m3）；Figure 2 表注已注明 token 面板为总体值（m1）；4.5／5.3 节的统计限定已合并（m4）。'));
r4.push(H1('三、残留事项（不影响接收，属投稿前收口）'));
r4.push(P('R1　覆盖率（M3）逐域精确值仍未在正文 Table 1 给出。作者将该项列为投稿前遗留，建议在定稿时以精确百分比替换定性标注，或明确引用补充材料中的覆盖率明细表；在此之前，正文 4.2 节的定性表述与“数字可复现”的承诺之间仍有落差。'));
r4.push(P('R2　三条件分解基于确定性合成记录与单种子。作者已在 3.6、4.5 节与 5.3 节三处如实声明，并在未来工作中列出真实数据重跑。评审认可该处理，但重申：在 24 条／域与真实数据（PaySim、Olist、物流事件流）上重跑前，分解结论只能作为方向性证据，不得在摘要与结论中升级为确证结论——现稿措辞已符合这一要求。'));
r4.push(P('R3　Figure 2(c) 的 token 成本为总体值，无法反映逐域差异。属可选改进，作者已说明理由，评审不再坚持。'));
r4.push(H1('四、建议'));
r4.push(P([T('建议：小修后接收（Accept after Minor Revision）。', { bold: true }), T('仅需在定稿阶段处理 R1（覆盖率数值）即可；R2、R3 已由正文声明与未来工作覆盖，无需改动结论。')]));

/* =====================================================  第四轮修改说明  */
const s4 = [];
s4.push(TITLE('修改说明（第四轮）'));
s4.push(P(MANU));
s4.push(P('以下回应第四轮复审意见。'));
s4.push(H1('一、残留事项的处理'));
s4.push(P([T('R1　投稿前处理。', { bold: true }), T('覆盖率逐域精确值将由评测工具导出后替换 Table 1 的定性标注；在提交版本中，若数值未能及时导出，则改为在 4.2 节明确“覆盖率明细见补充材料表 S2”并保证该表随附件提交。两方案均不影响其余结论。')]));
s4.push(P([T('R2　维持现稿表述。', { bold: true }), T('摘要、4.5 节与 5.3 节均将分解结论限定为“方向性／方向性效应”，并在未来工作列出 24 条／域与真实数据重跑。本次不升级任何措辞。')]));
s4.push(P([T('R3　不修改。', { bold: true }), T('Figure 2(c) 保持总体 token 口径，理由已在表注说明。')]));
s4.push(H1('二、投稿前遗留清单（供定稿核对）'));
s4.push(P('1. Table 1 覆盖率逐域精确值，或用补充材料表 S2 替代并在正文引用。'));
s4.push(P('2. 在 24 条／域与真实数据上重跑三条件分解，并同步替换 Table 3／Table 4 与 4.5 节数值（投稿前如未完成，须保留“合成记录、方向性”声明）。'));
s4.push(P('3. 投稿系统内的 CRediT 角色与稿件贡献声明逐项对齐。'));
s4.push(P('4. 资助任务书全称与编号的最终核对。'));
s4.push(H1('三、未改动部分'));
s4.push(P('本轮未改动正文数值、图件内容与参考文献；修改限于对本轮评审意见的确认与遗留清单的登记。'));

Promise.all([
  build(r3, '同行评审意见_第三轮.docx'),
  build(s3, '修改说明_第三轮.docx'),
  build(r4, '同行评审意见_第四轮.docx'),
  build(s4, '修改说明_第四轮.docx'),
]).then(() => console.log('all review docs done'));
