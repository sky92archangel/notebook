# -*- coding: utf-8 -*-
"""预处理：把 source/*.srt 剥离 SRT 元数据（序号行、时间戳行、空行、样式标签），
输出纯文本转录到 .work/plain/<同名>.txt（幂等：已存在且源文件未更新则跳过）。"""
import os, re, sys, unicodedata

SRC = r"E:/NOTE/notebook/_thematic_/双尾彗星/source"
OUT = r"E:/NOTE/notebook/_thematic_/双尾彗星/.work/plain"
os.makedirs(OUT, exist_ok=True)

TS = re.compile(r"^\s*\d{1,2}:\d{2}:\d{2}[,.]\d{1,3}\s*-->")
TAG = re.compile(r"<[^<>]{1,20}>")  # SRT 样式标签，如 <i> </c>
NUM = re.compile(r"^\s*\d{1,4}\s*$")

def strip_one(path):
    with open(path, "r", encoding="utf-8", errors="replace") as f:
        raw = f.read()
    lines = []
    prev = None
    for ln in raw.splitlines():
        s = ln.strip()
        if not s or NUM.match(s) or TS.match(s):
            continue
        s = TAG.sub("", s).strip()
        if not s:
            continue
        # 去掉与上一行完全相同的重复 cue（SRT 常见重复），但保留首行
        if s == prev:
            continue
        lines.append(s)
        prev = s
    text = "\n".join(lines) + "\n"
    return text

done = skip = 0
for fn in sorted(os.listdir(SRC)):
    if not fn.endswith(".srt"):
        continue
    src = os.path.join(SRC, fn)
    dst = os.path.join(OUT, fn[:-4] + ".txt")
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
        skip += 1
        continue
    with open(dst, "w", encoding="utf-8", newline="\n") as f:
        f.write(strip_one(src))
    done += 1
print(f"stripped={done} skipped(existing)={skip}")
