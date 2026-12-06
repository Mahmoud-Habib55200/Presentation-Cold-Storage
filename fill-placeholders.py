#!/usr/bin/env python3
"""تعبئة المتغيرات {{...}} في صفحات الموقع من ملف placeholders.txt

الاستخدام:
    python3 fill-placeholders.py            # يستبدل ويكتب الملفات
    python3 fill-placeholders.py --dry-run  # يقولك إيه اللي هيتغير من غير ما يكتب
"""

import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent
CONFIG = ROOT / "placeholders.txt"
SKIP_DIRS = {".git"}


def read_values():
    values = {}
    for raw in CONFIG.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip()
        if val:
            values[key] = val
    return values


def html_files():
    for path in ROOT.rglob("*.html"):
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        yield path


def main():
    dry = "--dry-run" in sys.argv
    if not CONFIG.exists():
        print("مفيش ملف placeholders.txt")
        return 1

    values = read_values()
    if not values:
        print("placeholders.txt فاضي — اكتب القيم الأول بعد علامة =")
        return 1

    touched = 0
    for path in html_files():
        text = path.read_text(encoding="utf-8")
        new = text
        for key, val in values.items():
            new = new.replace("{{%s}}" % key, val)
        if new != text:
            touched += 1
            rel = path.relative_to(ROOT)
            print(("هيتعدل: " if dry else "اتعدل: ") + str(rel))
            if not dry:
                path.write_text(new, encoding="utf-8")

    leftover = {}
    for path in html_files():
        text = path.read_text(encoding="utf-8")
        for token in ("PHONE_DISPLAY", "PHONE_E164", "WHATSAPP_NUMBER",
                      "LEGAL_NAME", "COMMERCIAL_REGISTRY", "COMPANY_ADDRESS",
                      "JURISDICTION"):
            if "{{%s}}" % token in text:
                leftover[token] = leftover.get(token, 0) + 1

    print("\nملفات اتعدلت: %d" % touched)
    if leftover:
        print("لسه فاضي:")
        for token, count in sorted(leftover.items()):
            print("  {{%s}} — %d مرة" % (token, count))
    else:
        print("تمام — كل المتغيرات اتعبّت.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
