#!/bin/bash
# Reproducible environment setup. Everything lands in ./pylibs inside the
# workspace so it survives container restarts; run it once (or again after a
# restart) and prefix every run with PYTHONPATH=./pylibs.
#
#   bash setup_env.sh
#   PYTHONPATH=./pylibs python3 run_experiment.py --model-dir models/Qwen3-0.6B ...
set -u

WS="$(cd "$(dirname "$0")" && pwd)"
PIP="pip install --target $WS/pylibs --break-system-packages --no-deps --no-compile --timeout 30 --retries 5"

echo "[1/3] torch (CPU wheel, PyTorch index)"
$PIP --index-url https://download.pytorch.org/whl/cpu "torch==2.6.0+cpu"

echo "[2/3] transformers stack"
$PIP --index-url https://pypi.tuna.tsinghua.edu.cn/simple \
    "transformers==4.56.2" "tokenizers==0.22.2" "huggingface_hub==0.36.2" \
    accelerate safetensors psutil sympy networkx mpmath

echo "[3/3] verify"
PYTHONPATH="$WS/pylibs" python3 -c "
import torch, transformers, tokenizers, huggingface_hub, accelerate, safetensors
print('torch', torch.__version__)
print('transformers', transformers.__version__)
print('tokenizers', tokenizers.__version__, '| hf_hub', huggingface_hub.__version__)
print('matmul:', (torch.ones(2, 2) @ torch.ones(2, 2)).sum().item())
"
echo "setup done"
