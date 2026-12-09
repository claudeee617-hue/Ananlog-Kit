# AnalogKit

A dependency-free Python toolkit for common analog-electronics and power-electronics design calculations.

**Project status:** Alpha  
**License:** MIT  
**Python:** 3.9+

## What it covers

- MOSFET and BJT bias-point calculations
- Buck, boost, and inverting buck-boost converter sizing
- Op-amp gain and resistor selection
- RC, RL, LC, and RLC filter calculations
- E-series component selection
- SI-unit parsing and formatting
- Python API and command-line interface

## Get the source

The complete source package, documentation, examples, CI workflows, and tests are included in [analogkit.zip](./analogkit.zip). Download and extract it, then run:

```bash
cd analogkit
python -m pip install -e ".[dev]"
python -m pytest -q
```

Example CLI command:

```bash
analogkit buck --vin 12 --vout 5 --iout 2 --fsw 500k
```

## Important engineering note

AnalogKit implements simplified hand-analysis models for learning and preliminary design checks. It is not a SPICE simulator and does not replace datasheet verification, thermal analysis, stability analysis, hardware validation, or an independent engineering review. Do not use its results as the sole basis for safety-critical or production power-electronics designs.

## Contributing

Please read `CONTRIBUTING.md` inside the source archive before opening a pull request. Bug reports and feature requests are welcome through GitHub Issues.

## License

This project is released under the MIT License. See [LICENSE](./LICENSE).
