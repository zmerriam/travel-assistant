"""Write generated results into the repo README between marker comments, so it stays in sync with outputs."""
import config as C

README = C.ROOT / "README.md"


def update(section, body):
    start, end = f"<!-- {section}:START -->", f"<!-- {section}:END -->"
    if not README.exists():
        return
    text = README.read_text(encoding="utf-8")
    if start not in text or end not in text:
        print(f"README has no {section} markers; skipped README update.")
        return
    head, rest = text.split(start, 1)
    _, tail = rest.split(end, 1)
    README.write_text(f"{head}{start}\n{body.strip()}\n{end}{tail}", encoding="utf-8")
    print(f"Updated the {section} section of README.md")
