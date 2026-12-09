# Third-party notices

## esp32sim

AnalogKit's Firmware Runtime view embeds the browser application from [mikroverk/esp32sim](https://github.com/mikroverk/esp32sim), an open-source ESP32 emulator written in Rust and compiled to WebAssembly.

- Upstream source: https://github.com/mikroverk/esp32sim
- Browser app: https://mikroverk.github.io/esp32sim/run.html?wasm&plain
- Referenced upstream commit: `8dcd53af5cbbe26397c8e7565c76733463dbd0bf`
- Licence: MIT
- Integration type: external browser iframe; AnalogKit does not bundle, modify, or self-host the emulator's WASM binary or its firmware assets.

The upstream project states that its browser machine runs in a Web Worker and reads firmware from the visitor's local files. Refer to the upstream repository and licence for current feature coverage, release notes, and full copyright notices.

### MIT licence

Copyright (c) 2026 Joakim Eriksson (@joakimeriksson), Alice (@aliceisjustplaying) and Mattia Fiumara (@mfiumara)

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
