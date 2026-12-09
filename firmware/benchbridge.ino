/*
 * AnalogKit BenchBridge — ESP32 USB serial output bridge
 * Protocol: OUT,<led 0|1>,<buzzer 0|1>,<relay 0|1>\n
 *
 * This is a minimal companion for the AnalogKit IoT Lab browser demo.
 * It only drives the three low-voltage logic outputs listed below.
 * It does NOT execute Arduino sketches or simulate connected sensors.
 *
 * ESP32 GPIO is 3.3V logic. Use suitable driver transistors/modules for
 * loads. Never connect motors, mains, or 5V logic directly to ESP32 pins.
 */
#include <Arduino.h>

static constexpr uint8_t LED_PIN = 2;
static constexpr uint8_t BUZZER_PIN = 25;
static constexpr uint8_t RELAY_IN_PIN = 26;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(RELAY_IN_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
  digitalWrite(BUZZER_PIN, LOW);
  digitalWrite(RELAY_IN_PIN, LOW);
  Serial.println("READY,AnalogKitBenchBridge,1");
}

void loop() {
  static char line[80];
  static size_t used = 0;

  while (Serial.available() > 0) {
    const char c = static_cast<char>(Serial.read());
    if (c == '\r') continue;
    if (c == '\n') {
      line[used] = '\0';
      int led = 0, buzzer = 0, relay = 0;
      if (sscanf(line, "OUT,%d,%d,%d", &led, &buzzer, &relay) == 3) {
        digitalWrite(LED_PIN, led ? HIGH : LOW);
        digitalWrite(BUZZER_PIN, buzzer ? HIGH : LOW);
        digitalWrite(RELAY_IN_PIN, relay ? HIGH : LOW);
        Serial.printf("ACK,%d,%d,%d\n", !!led, !!buzzer, !!relay);
      } else if (strcmp(line, "PING") == 0) {
        Serial.println("PONG,AnalogKitBenchBridge,1");
      } else if (used > 0) {
        Serial.println("ERR,UNKNOWN_COMMAND");
      }
      used = 0;
    } else if (used < sizeof(line) - 1) {
      line[used++] = c;
    } else {
      used = 0;
      Serial.println("ERR,LINE_TOO_LONG");
    }
  }
}
