# -*- coding: utf-8 -*-
"""进度同步：
1) 扫描 notes/ 中实际存在的 .md，回写 _总清单与进度.md 表格状态列（✅ 已完成 / ⬜ 待整理）；
2) 更新总体数据中「已生成笔记 / 剩余待整理」两行计数；
3) 重建 .work/queue.tsv：待整理文件，按行号降序（最新一期在前）。
用法：uv run --no-project python sync_progress.py
"""
import os, re

BASE = r"E:/NOTE/notebook/_thematic_/双尾彗星"
NOTES = os.path.join(BASE, "notes")
PROG = os.path.join(NOTES, "_总清单与进度.md")
QUEUE = os.path.join(BASE, ".work", "queue.tsv")

done_names = set()
for fn in os.listdir(NOTES):
    if fn.endswith(".md") and not fn.startswith("_"):
        done_names.add(fn[:-3] + ".srt")  # 笔记名 <-> 源字幕名

with open(PROG, "r", encoding="utf-8") as f:
    md = f.read()

row_re = re.compile(r"^(\| (\d+) \| [^|]+ \| [^|]+ \| [^|]+ \| )([^|]+)( \| `([^`]+)` \|)\s*$", re.M)
total_rows = len(row_re.findall(md))
pending = []
def sub(m):
    global pending
    head, idx, _, tail, fn = m.group(1), int(m.group(2)), m.group(3), m.group(4), m.group(5)
    if fn in done_names:
        status = "✅ 已完成"
    else:
        status = "⬜ 待整理"
        pending.append((idx, fn))
    return f"{head}{status}{tail}"

md = row_re.sub(sub, md)

def fix_count(label, value):
    return f"| {label} | {value} |"
done_n = total_rows - len(pending)
md = re.sub(r"^\| 已生成笔记 \| \d+ \|$", lambda m: fix_count("已生成笔记", done_n), md, flags=re.M)
md = re.sub(r"^\| 剩余待整理 \| \d+ \|$", lambda m: fix_count("剩余待整理", len(pending)), md, flags=re.M)

with open(PROG, "w", encoding="utf-8", newline="\n") as f:
    f.write(md)

pending.sort(key=lambda x: -x[0])  # 最新一期在前
with open(QUEUE, "w", encoding="utf-8", newline="\n") as f:
    for _, fn in pending:
        f.write(fn + "\n")

print(f"done={done_n} pending={len(pending)} queue_updated={QUEUE}")
