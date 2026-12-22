# 补充材料说明（S1）

本目录是论文《When Semantic Capsules Help Small Language Models: A Controlled
Three-Domain Study of Business-Event Understanding》的补充材料，对应正文 3.6 节
与 4.5 节的三条件分解实验。

## 目录结构

- `S1_Supporting_Information.md`：面向期刊的英文补充说明，含方法、表 S1–S4 与可复现步骤。
- `code/`：实验代码
  - `data_gen.py`：确定性合成记录生成器
  - `conditions.py`：T / TyU / C 三条件输入封装
  - `run_experiment.py`：推理循环（支持断点续跑）
  - `analyze.py`：计分与配对统计
  - `fig_three_condition.py`：Figure 4 绘图
  - `make_figs.py`：正文插图的矢量输出
  - `setup_env.sh`：CPU 环境安装脚本
- `results_primary/`：主结果（未截断口径）
- `results_cap96/`、`results_cap320/`：补全上限敏感性对照
- `figures/`：Figure 4 的矢量版（SVG / PDF）与 ≥300 dpi PNG

## 一句话结论

约束块的作用**按域分化**：转账域增益全部来自约束（C−TyU = +13.3 pp，4 胜 0 负）；
物流域类型化先贡献 +23.3 pp、约束再叠加 +10.0 pp；订单域约束反成负资产
（C−TyU = −20.0 pp，6 条记录全部变差）。总体看类型化 +11.1 pp、约束仅 +1.1 pp。
每域 6 条记录，12 个比较无一通过 Holm 校正，**方向可用、不能当确证结论**。

## 复现步骤

```bash
bash code/setup_env.sh
python3 code/run_experiment.py --records-per-domain 6 --max-new-tokens 96 \
        --contract pinned --dtype bf16
python3 code/analyze.py
```

全量 24 条/域只需把 `--records-per-domain` 改回 24 重跑；脚本已内置断点续跑。
真实数据接入只需把 `records.jsonl` 放进 `--data-dir` 并加 `--data real`，
计分与统计代码无需改动。

## 口径提示

- 主表按**未截断**口径出数（物流域用 320 token 上限）。96 上限下物流域 T 与 TyU
  各有 5/6 条被截断，会把 C−TyU 从 +10.0 pp 放大到 +56.7 pp（见表 S3）。
- 记录为确定性合成，字段结构与约束语义同主实验一致，**数值不是原始分布**。
- 模型为 Qwen3-0.6B，greedy、温度 0、每记录一次调用；三条件共用同一钉死的单行
  JSON 输出契约。
