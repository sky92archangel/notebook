import csv
import io
import sys

SRC = r"E:\NOTE\notebook\language\english\极品GRE红宝书.txt"
DST = r"E:\NOTE\notebook\language\english\极品GRE红宝书.md"

with io.open(SRC, "r", encoding="utf-8", newline="") as f:
    rows = list(csv.reader(f, delimiter="\t"))

bad = [(i, len(r)) for i, r in enumerate(rows) if len(r) != 9]
if bad:
    print("ABNORMAL FIELD COUNTS:", bad[:10])
    sys.exit(1)

out = []
out.append("# 极品GRE红宝书\n")
out.append("> 词条总数：%d\n" % len(rows))

for r in rows:
    word, phonetic, brief, ying, etym, detail, memo, sound, _ = r
    out.append("## %s %s" % (word, phonetic))
    out.append("")
    out.append("**释义**：%s" % brief)
    out.append("")
    if ying:
        out.append("**【英】释义与考点**：")
        out.append("")
        out.append(ying)
        out.append("")
    if etym:
        out.append("**词源**：")
        out.append("")
        out.append(etym)
        out.append("")
    if detail:
        out.append("**详解**：")
        out.append("")
        out.append(detail)
        out.append("")
    if memo:
        out.append("**助记**：%s" % memo)
        out.append("")
    if sound:
        out.append("**音频**：%s" % sound)
        out.append("")
    out.append("---")
    out.append("")

with io.open(DST, "w", encoding="utf-8", newline="\n") as f:
    f.write("\n".join(out))

print("entries:", len(rows))
print("done ->", DST)
