# Contributing to AnalogKit

Students, educators, engineers and hobbyists are welcome.

## Development setup

The current repository stores the complete Python package in `analogkit.zip`. Extract it, then work from the extracted `analogkit` directory:

```bash
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
python -m pip install -e ".[dev]"
pytest -q
ruff check .
ruff format --check .
```

## Contribution guidelines

1. Cite the source of every new equation (textbook, datasheet or application note).
2. Add tests with independently checked hand calculations; where practical, verify KVL, KCL or energy balance.
3. Include assumptions, units, boundary conditions and a minimal reproduction.
4. Keep the runtime core dependency-free unless an optional dependency is justified.
5. Keep pull requests focused and update `CHANGELOG.md` under `Unreleased`.

Do not claim accuracy or performance without reproducible evidence. Follow the project [Code of Conduct](CODE_OF_CONDUCT.md).
