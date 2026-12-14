"""Rebuild into data/ without overwriting any submitted snapshot."""
import json
import subprocess
import sys
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parent
for step in ["01_generate_raw.py", "02_clean_validate.py"]:
    subprocess.run([sys.executable, str(here / step)], check=True)

for entity in ["customers", "products", "orders"]:
    for stage in ["raw", "clean"]:
        name = f"{entity}_{stage}.json"
        rebuilt = json.loads((root / "data" / name).read_text())
        original = json.loads((root / name).read_text())
        if rebuilt != original:
            raise ValueError(f"Snapshot mismatch: {name}")
        print(name, len(original), "records matched")
