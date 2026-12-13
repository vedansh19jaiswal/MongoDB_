"""Rebuild the synthetic data, clean it, prepare query specs, and run offline queries.
Usage from repository root: python scripts/run_all.py [seed]
"""
import subprocess, sys, os, hashlib, glob
H = os.path.dirname(os.path.abspath(__file__))
os.chdir(H)
seed = sys.argv[1:2]
for step in ("01_generate_raw.py", "02_clean_validate.py", "03_queries_spec.py", "04_run_queries.py"):
    print(f"\n=== {step} ===")
    subprocess.run([sys.executable, step] + (seed if step.startswith("01") else []), check=True,
                   stdout=None if step.startswith("01") else subprocess.DEVNULL)
D = os.path.join(H, "..", "data")
with open(os.path.join(D, "CHECKSUMS.sha256"), "w") as f:
    for p in sorted(glob.glob(os.path.join(D, "*.json"))):
        f.write(f"{hashlib.sha256(open(p, 'rb').read()).hexdigest()}  {os.path.basename(p)}\n")
print("\nDone. Checksums written to data/CHECKSUMS.sha256")
