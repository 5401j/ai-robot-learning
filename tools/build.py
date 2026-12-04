"""將靜態網站原始碼組成單一 Pages 入口。"""

from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "site" / "src"
PARTS = (
    "part1_head.html",
    "part2_topics.js",
    "part4_practice.js",
    "part5_app.js",
)


def main():
    parts = [source.read_text(encoding="utf-8") for source in (SOURCE / name for name in PARTS)]
    header, *body = parts
    head, marker, main = header.partition("<header")
    if not marker:
        raise ValueError("缺少網站頁首")
    output = ROOT / "dist" / "index.html"
    output.parent.mkdir(exist_ok=True)
    output.write_text(
        '<!doctype html>\n<html lang="zh-Hant">\n<head>\n'
        '<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
        + head
        + "</head>\n<body>\n"
        + marker + main
        + "\n".join(body)
        + "\n</body>\n</html>\n",
        encoding="utf-8",
        newline="\n",
    )
    print(f"已建置 {output.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
