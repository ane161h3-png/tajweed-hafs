"""يقسّم نص «المسائل المنتخبة» للسيد السيستاني (دام ظله) على أبواب قسم «المسائل الشرعية»،
ويكتب كل باب ملف JSON في frontend/src/features/masail/data/ (يُضمَّن في البرنامج فيعمل دون إنترنت).

التشغيل:  python scripts/build_masail.py

المصدر: source-data/masail/muntakhaba.json، نُقل من صفحات الكتاب في الموقع الرسمي لمكتب سماحته
(https://www.sistani.org/arabic/book/13/) صفحةً صفحة، ولكل فصل رابط صفحته.
لا يُعدَّل النص بحرف: يُقسَّم على السطور كما في الموقع، ويُفصل رقم المسألة عن نصها فقط
(«(مسألة 35): …» ← n=35 ونص المسألة). اختبار tests/test_masail.py يتحقق أن إعادة التجميع
تعطي نص الموقع نفسه.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "source-data" / "masail" / "muntakhaba.json"
OUT = ROOT / "frontend" / "src" / "features" / "masail" / "data"

# أبواب القسم (كما في sections.js) وفصول الكتاب التي تقع فيها، بترتيب الكتاب
BABS = {
    "taqlid": [522],
    "tahara": list(range(524, 563)),
    "salat": list(range(563, 598)),
    "sawm": [598, 599, 600, 601, 4201, 602, 603, 604],
    "hajj": [605],
    "zakat": list(range(606, 615)),
    "khums": list(range(615, 618)),
    "muamalat": list(range(619, 651)),
    "atima": [682, 683],
}

MAS = re.compile(r"^\(مسألة\s*(\d+)\)\s*:\s*")

# أخطاء ترقيم ظاهرة في الموقع (الفصل، الرقم المكتوب) ← الرقم الصحيح بحسب تسلسل المسائل.
# يبقى النص كما هو، ويُحفظ الرقم المكتوب في printed ليظهر للقارئ.
NUMBER_FIXES = {
    (585, 258): 358,  # سجود السهو: بين المسألتين 357 و359
}


def split_chapter(ch: dict) -> dict:
    """فقرات تمهيدية ثم مسائل؛ كل سطر بعد المسألة يتبعها حتى المسألة التالية."""
    intro: list[str] = []
    masail: list[dict] = []
    for line in ch["text"].split("\n"):
        m = MAS.match(line)
        if m:
            n = int(m.group(1))
            item = {"n": NUMBER_FIXES.get((ch["id"], n), n), "head": line[: m.end()], "lines": [line[m.end():]]}
            if item["n"] != n:
                item["printed"] = n
            masail.append(item)
        elif masail:
            masail[-1]["lines"].append(line)
        else:
            intro.append(line)
    title = ch["title"].split("»")[-1].strip()
    return {"id": ch["id"], "title": title, "url": ch["url"], "intro": intro, "masail": masail}


def join_chapter(c: dict) -> str:
    """عكس split_chapter: يعيد نص الموقع حرفاً بحرف (للاختبار)."""
    lines = list(c["intro"])
    for m in c["masail"]:
        lines.append(m["head"] + m["lines"][0])
        lines.extend(m["lines"][1:])
    return "\n".join(lines)


def build() -> dict[str, dict]:
    src = json.loads(SRC.read_text(encoding="utf-8"))
    chapters = {c["id"]: c for c in src["chapters"]}
    out = {}
    for bab, ids in BABS.items():
        out[bab] = {
            "book": src["book"],
            "author": src["author"],
            "source": src["source"],
            "fetched": src["fetched"],
            "chapters": [split_chapter(chapters[i]) for i in ids],
        }
    return out


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for bab, data in build().items():
        # head يُحذف من الملف المضمَّن (الرقم في n)؛ يبقى في الاختبار عبر build()
        slim = {**data, "chapters": [{**c, "masail": [{k: v for k, v in m.items() if k != "head"} for m in c["masail"]]} for c in data["chapters"]]}
        (OUT / f"{bab}.json").write_text(json.dumps(slim, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        n = sum(len(c["masail"]) for c in data["chapters"])
        print(f"{bab}: {len(data['chapters'])} فصلاً، {n} مسألة")


if __name__ == "__main__":
    main()
