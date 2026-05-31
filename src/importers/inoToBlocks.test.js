import { describe, expect, it } from 'vitest';
import { MAX_INO_SIZE, inoToBlocklyImport, inoToBlocklyXml, looksLikeIno } from './inoToBlocks';

describe('inoToBlocklyXml', () => {
  it('detecte un sketch ino', () => {
    const source = `
      void setup() { pinMode(13, OUTPUT); }
      void loop() { digitalWrite(13, HIGH); delay(1000); }
    `;
    expect(looksLikeIno(source)).toBe(true);
  });

  it('convertit setup/loop et instructions de base', () => {
    const source = `
      void setup() {
        pinMode(13, OUTPUT);
      }
      void loop() {
        digitalWrite(13, HIGH);
        delay(500);
        Serial.println("Hello");
      }
    `;
    const xml = inoToBlocklyXml(source);
    expect(xml).toContain('type="arduino_setup_loop"');
    expect(xml).toContain('type="pin_mode"');
    expect(xml).toContain('type="digital_write"');
    expect(xml).toContain('type="wait_ms"');
    expect(xml).toContain('type="serial_print"');
  });

  it('convertit if et for en blocs controle', () => {
    const source = `
      void setup() {}
      void loop() {
        if ((readDistanceCm(9, 10) < 15)) {
          digitalWrite(13, HIGH);
        }
        for (int i = 0; i < 3; i++) {
          delay(100);
        }
      }
    `;
    const xml = inoToBlocklyXml(source);
    expect(xml).toContain('type="if_then"');
    expect(xml).toContain('type="sensor_distance_less_than"');
    expect(xml).toContain('type="for_custom"');
  });

  it('gere if/else et while', () => {
    const source = `
      void setup() {}
      void loop() {
        if (digitalRead(2) == HIGH) {
          digitalWrite(13, HIGH);
        } else {
          digitalWrite(13, LOW);
        }
        while (digitalRead(3) == LOW) {
          delay(50);
        }
      }
    `;
    const xml = inoToBlocklyXml(source);
    expect(xml).toContain('type="if_then_else"');
    expect(xml).toContain('type="while_do"');
  });

  it('gere les chaines else if', () => {
    const source = `
      void setup() {}
      void loop() {
        if (digitalRead(2) == HIGH) {
          digitalWrite(13, HIGH);
        } else if (digitalRead(3) == HIGH) {
          digitalWrite(13, LOW);
        } else {
          delay(10);
        }
        delay(20);
      }
    `;
    const xml = inoToBlocklyXml(source);
    expect(xml).toContain('type="if_then_else"');
    expect((xml.match(/type="if_then_else"/g) || []).length).toBeGreaterThanOrEqual(2);
    expect(xml).toContain('<field name="MS">20</field>');
  });

  it('convertit declarations et affectations de variables', () => {
    const source = `
      void setup() {
        int distance = 0;
        float ratio = 1.5;
      }
      void loop() {
        distance = analogRead(A0);
      }
    `;
    const xml = inoToBlocklyXml(source);
    expect(xml).toContain('type="variable_declare"');
    expect(xml).toContain('<field name="NAME">distance</field>');
    expect(xml).toContain('type="variable_set"');
  });

  it('gere assignations composees et incrementations', () => {
    const source = `
      void setup() {
        int score = 0;
      }
      void loop() {
        score += 2;
        score--;
      }
    `;
    const xml = inoToBlocklyXml(source);
    expect(xml).toContain('type="variable_set"');
    expect(xml).toContain('score + (2)');
    expect(xml).toContain('score - 1');
  });

  it('mappe des appels API Elegoo vers des blocs natifs', () => {
    const source = `
      void setup() {}
      void loop() {
        setRelay(7, ON);
        setLaser(6, true);
        setRgbColor(9, 10, 11, 10, 20, 30);
        setMotorPair(FORWARD, BACKWARD, 160);
      }
    `;
    const xml = inoToBlocklyXml(source);
    expect(xml).toContain('type="relay_set"');
    expect(xml).toContain('type="laser_emit"');
    expect(xml).toContain('type="rgb_led_set_color"');
    expect(xml).toContain('type="motor_dc_pair"');
  });

  it('conserve le code inconnu via raw_code', () => {
    const source = `
      void setup() {}
      void loop() {
        customFunction(42, "abc");
      }
    `;
    const xml = inoToBlocklyXml(source);
    expect(xml).toContain('type="raw_code"');
    expect(xml).toContain('customFunction(42, &quot;abc&quot;)');
  });

  it('convertit do while en while_do', () => {
    const source = `
      void setup() {}
      void loop() {
        do {
          delay(5);
        } while (digitalRead(2) == HIGH);
      }
    `;
    const xml = inoToBlocklyXml(source);
    expect(xml).toContain('type="while_do"');
    expect(xml).toContain('<field name="MS">5</field>');
  });

  it('genere un rapport d import avec code brut', () => {
    const source = `
      void setup() {}
      void loop() {
        customFunction(1);
        int x = 0;
        x += 2;
      }
    `;
    const result = inoToBlocklyImport(source);
    expect(result.report.totalBlocks).toBeGreaterThan(0);
    expect(result.report.nativeBlocks).toBeGreaterThan(0);
    expect(result.report.rawCodeBlocks).toBeGreaterThan(0);
    expect(result.report.rawCodeSamples[0]).toContain('customFunction');
  });

  it('rejette un .ino au-dessus de MAX_INO_SIZE', () => {
    const padding = 'a'.repeat(MAX_INO_SIZE + 1);
    expect(() => inoToBlocklyImport(padding)).toThrow(/volumineux/);
  });

  it('ne boucle pas sur un sketch sans setup/loop', () => {
    const result = inoToBlocklyImport('int a = 0;\nint b = a;\n');
    expect(result.xml).toContain('arduino_setup_loop');
  });

  it('tolere des commentaires en fin de ligne dans le corps', () => {
    const source = `
      void setup() { pinMode(13, OUTPUT); // init
      }
      void loop() {
        digitalWrite(13, HIGH); /* on */
        delay(200);
      }
    `;
    const xml = inoToBlocklyXml(source);
    expect(xml).toContain('type="digital_write"');
    expect(xml).toContain('type="wait_ms"');
  });

  it('ne plante pas sur accolades déséquilibrées', () => {
    const source = 'void setup() { if (x) { pinMode(1, OUTPUT);\nvoid loop() { delay(100); }';
    expect(() => inoToBlocklyImport(source)).not.toThrow();
  });

  it('ne plante pas sur chaînes contenant /* ou //', () => {
    const source = `
      void setup() {}
      void loop() {
        Serial.println("a /* b */ c // d");
      }
    `;
    expect(() => inoToBlocklyImport(source)).not.toThrow();
  });
});
