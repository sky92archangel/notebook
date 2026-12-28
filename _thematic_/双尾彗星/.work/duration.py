# -*- coding: utf-8 -*-
"""为每个 source/*.srt 计算总时长（最后一个 cue 的结束时间），输出 .work/meta.tsv：
basename<TAB>HH:MM:SS<TAB>approx_minutes
"""
import os, re

SRC = r"E:/NOTE/notebook/_thematic_/双尾彗星/source"
OUT = r"E:/NOTE/notebook/_thematic_/双尾彗星/.work/meta.tsv"
TS = re.compile(r"(\d{1,2}):(\d{2}):(\d{2})[,.](\d{1,3})\s*-->")

rows = []
for fn in sorted(os.listdir(SRC)):
    if not fn.endswith(".srt"):
        continue
    last = None
    with open(os.path.join(SRC, fn), "r", encoding="utf-8", errors="replace") as f:
        for ln in f:
            m = TS.match(ln)
            if m:
                h, mnt, s = int(m.group(1)), int(m.group(2)), int(m.group(3))
                last = h * 3600 + mnt * 60 + s
    if last is None:
        continue
    mm = last // 60
    hh, rem = divmod(mm, 60)
    rows.append(f"{fn[:-4]}\t{hh:02d}:{rem:02d}:{last%60:02d}\t{last//60}")

with open(OUT, "w", encoding="utf-8", newline="\n") as f:
    f.write("\n".join(rows) + "\n")
print(f"meta rows={len(rows)}")
