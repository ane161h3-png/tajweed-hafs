"""نص المسائل الشرعية يُنقل حرفياً: التقسيم على الأبواب والمسائل لا يغيّر حرفاً من نص الموقع."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

import build_masail as bm  # noqa: E402


def test_split_is_lossless():
    src = {c["id"]: c for c in json.loads(bm.SRC.read_text(encoding="utf-8"))["chapters"]}
    for data in bm.build().values():
        for c in data["chapters"]:
            assert bm.join_chapter(c) == src[c["id"]]["text"]


def test_masail_numbers_increase_and_files_match():
    seen = []
    for bab, data in bm.build().items():
        nums = [m["n"] for c in data["chapters"] for m in c["masail"]]
        assert nums == sorted(nums), bab
        assert nums, bab
        seen += nums
        built = json.loads((bm.OUT / f"{bab}.json").read_text(encoding="utf-8"))
        assert [m["n"] for c in built["chapters"] for m in c["masail"]] == nums
    assert len(seen) == len(set(seen))


def test_every_chapter_has_its_source_page():
    for data in bm.build().values():
        for c in data["chapters"]:
            assert c["url"] == f"https://www.sistani.org/arabic/book/13/{c['id']}/"
