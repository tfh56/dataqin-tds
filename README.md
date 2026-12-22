# Semantic Capsules for Small Language Models — 论文项目包

本仓库收录论文《When Semantic Capsules Help Small Language Models: A Controlled
Three-Domain Study of Business-Event Understanding》的定稿、图件、实验代码、
补充材料、评审与修改记录，以及全部生成脚本。

## 目录结构

```
manuscript/          论文定稿（docx 与 PDF）
figures/             正文插图与图形摘要的矢量版（SVG / PDF / ≥300 dpi PNG）
  make_figs.py       插图生成脚本
experiment/          三条件分解实验
  code/              生成、封装、推理、统计、绘图脚本
  results_primary/   主结果（未截断口径）
  results_cap96/     96 token 上限对照
  results_cap320/    320 token 上限对照
supporting_information/  随稿提交的补充材料 S1
docs/                评审意见、修改说明、投稿表项信息
build/               论文与文档的生成脚本（docx-js）
```

## 论文要点

- 比较两种输入封装：CSV token 与含类型、可执行约束与溯源的语义胶囊，模型为
  Qwen3-0.6B，三个开放商业事件域各 24 条记录。
- 结论按域分化：订单域净收益（精确匹配 60.0% → 85.0%），转账域是校准权衡
  （精确匹配下降但捏造率由 21.6% → 0.0%），物流域在宽松输出契约下崩塌。
- 三条件分解（T / TyU / C）把胶囊拆成类型化与可执行约束：转账域增益来自约束，
  订单域类型化有效而约束有损，物流域两者叠加为正。分解基于合成记录与单种子，
  结论为方向性。

## 复现实验

```bash
cd experiment
bash code/setup_env.sh
python3 code/run_experiment.py --records-per-domain 6 --max-new-tokens 96 \
        --contract pinned --dtype bf16
python3 code/analyze.py
```

## 生成论文与文档

```bash
cd build
node build_paper_v4.js            # 论文定稿
node build_reviews_v2.js          # 两轮评审与修改说明
node build_submission_info.js     # 投稿表项信息
```

## 说明

- 论文定稿为 A4、单栏、小四号 Times New Roman，符合国家预印本平台英文论文模板。
- 图件均为矢量源（SVG），另附 PDF 与 ≥300 dpi PNG；正文嵌入版为高分辨率。
- 数据为确定性合成记录，字段结构与约束语义同主实验一致，数值不是原始分布。
- 模型权重与第三方依赖（`pylibs/`、`models/`）未纳入本仓库，由 `setup_env.sh`
  与模型下载脚本按需获取。
