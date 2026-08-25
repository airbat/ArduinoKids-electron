import * as Blockly from 'blockly/core';
import { DEFAULT_LOCALE } from '../i18n';
import { createAnalogChannelField, createDigitalPinField } from './pinFields';

// ── SÉCURITÉ : bornes pour raw_code et raw_expression ────────────────────────
// On limite la longueur et le jeu de caractères pour éviter :
// - Injection massive de code via un copier-coller involontaire
// - Caractères de contrôle ou exotiques qui casseraient le générateur
// - Multi-instructions cachées dans un raw_expression (qui attend UNE expression)
export const RAW_CODE_MAX_LENGTH = 200;
export const RAW_EXPRESSION_MAX_LENGTH = 120;
// Autorise ASCII imprimable + espaces courants (tab / espace).
// Refuse retours-chariot : le bloc raw_code/raw_expression doit rester mono-ligne.
const RAW_ALLOWED = /^[\u0020-\u007E\t]*$/;

function sanitizeRawValue(value, { maxLength, singleStatement }) {
  if (typeof value !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  let next = value.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '');
  next = next.replace(/\r?\n/g, ' ').trim();
  if (!RAW_ALLOWED.test(next)) {
    // Retire les caractères hors ASCII imprimable plutôt que de tout rejeter.
    next = next.replace(/[^\u0020-\u007E\t]/g, '');
  }
  if (next.length > maxLength) next = next.slice(0, maxLength);
  if (singleStatement) {
    // Pour raw_expression : pas de ';' (éviterait une injection du type `1; system("rm")`)
    next = next.replace(/;/g, '');
  }
  return next;
}

export function validateRawCode(value) {
  return sanitizeRawValue(value, { maxLength: RAW_CODE_MAX_LENGTH, singleStatement: false });
}

export function validateRawExpression(value) {
  return sanitizeRawValue(value, { maxLength: RAW_EXPRESSION_MAX_LENGTH, singleStatement: true });
}

// ── COULEURS PAR CATÉGORIE ──────────────────────────────────────────────────
const COLORS = {
  setup:    '#E74C3C',
  led:      '#F39C12',
  digital:  '#2ECC71',
  analog:   '#3498DB',
  control:  '#9B59B6',
  serial:   '#1ABC9C',
  time:     '#E67E22',
  robot:    '#8E44AD',
};

const TEXT = {
  fr: {
    program: '🤖 Programme Arduino',
    onStart: '⚙️ Au demarrage',
    inLoop: '🔄 En boucle',
  },
  en: {
    program: '🤖 Arduino Program',
    onStart: '⚙️ On start',
    inLoop: '🔄 In loop',
  },
  es: {
    program: '🤖 Programa Arduino',
    onStart: '⚙️ Al iniciar',
    inLoop: '🔄 En bucle',
  },
  de: {
    program: '🤖 Arduino-Programm',
    onStart: '⚙️ Beim Start',
    inLoop: '🔄 In Schleife',
  },
};

function l(locale, key) {
  return TEXT[locale]?.[key] || TEXT[DEFAULT_LOCALE][key];
}

export function registerArduinoBlocks(locale = DEFAULT_LOCALE) {
  Blockly.Blocks['arduino_setup_loop'] = {
  init() {
    this.setColour(COLORS.setup);
    this.appendDummyInput().appendField(l(locale, 'program'));
    this.appendStatementInput('SETUP')
      .setCheck(null)
      .appendField(l(locale, 'onStart'));
    this.appendStatementInput('LOOP')
      .setCheck(null)
      .appendField(l(locale, 'inLoop'));
    this.setTooltip('Le programme principal Arduino');
    this.setDeletable(false);
  },
};

// ── BLOC : LED INTÉGRÉE ─────────────────────────────────────────────────────
Blockly.Blocks['led_builtin'] = {
  init() {
    this.setColour(COLORS.led);
    this.appendDummyInput()
      .appendField('💡 LED intégrée')
      .appendField(new Blockly.FieldDropdown([
        ['allumée 🟡', 'HIGH'],
        ['éteinte ⚫', 'LOW'],
      ]), 'STATE');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Allume ou éteint la LED intégrée de la carte Arduino');
  },
};

// ── BLOC : ATTENDRE ──────────────────────────────────────────────────────────
Blockly.Blocks['wait_ms'] = {
  init() {
    this.setColour(COLORS.time);
    this.appendDummyInput()
      .appendField('⏱️ Attendre')
      .appendField(new Blockly.FieldNumber(1000, 0, 60000, 1), 'MS')
      .appendField('millisecondes');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Fait une pause (1000 ms = 1 seconde)');
  },
};

// ── BLOC : BROCHE NUMÉRIQUE ─────────────────────────────────────────────────
Blockly.Blocks['digital_write'] = {
  init() {
    this.setColour(COLORS.digital);
    this.appendDummyInput()
      .appendField('🔌 Broche')
      .appendField(createDigitalPinField('13'), 'PIN')
      .appendField('→')
      .appendField(new Blockly.FieldDropdown([
        ['HAUTE (5V) ⚡', 'HIGH'],
        ['BASSE (0V) 🔵', 'LOW'],
      ]), 'STATE');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Envoie un signal sur une broche numérique');
  },
};

// ── BLOC : CONFIGURER BROCHE ─────────────────────────────────────────────────
Blockly.Blocks['pin_mode'] = {
  init() {
    this.setColour(COLORS.digital);
    this.appendDummyInput()
      .appendField('🔧 Configurer broche')
      .appendField(createDigitalPinField('13'), 'PIN')
      .appendField('en')
      .appendField(new Blockly.FieldDropdown([
        ['SORTIE 📤', 'OUTPUT'],
        ['ENTRÉE 📥', 'INPUT'],
      ]), 'MODE');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Configure si une broche est une entrée ou une sortie');
  },
};

// ── BLOC : LIRE BROCHE NUMÉRIQUE ────────────────────────────────────────────
Blockly.Blocks['digital_read'] = {
  init() {
    this.setColour(COLORS.digital);
    this.appendDummyInput()
      .appendField('📖 Lire broche')
      .appendField(createDigitalPinField('2'), 'PIN');
    this.setOutput(true, 'Boolean');
    this.setTooltip('Lit la valeur (HIGH/LOW) d\'une broche numérique');
  },
};

// ── BLOC : ÉCRITURE ANALOGIQUE (PWM) ────────────────────────────────────────
Blockly.Blocks['analog_write'] = {
  init() {
    this.setColour(COLORS.analog);
    this.appendDummyInput()
      .appendField('〰️ Broche PWM')
      .appendField(createDigitalPinField('9'), 'PIN')
      .appendField('→')
      .appendField(new Blockly.FieldNumber(128, 0, 255, 1), 'VALUE');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Envoie un signal analogique (0-255) sur une broche PWM');
  },
};

// ── BLOC : LIRE BROCHE ANALOGIQUE ───────────────────────────────────────────
Blockly.Blocks['analog_read'] = {
  init() {
    this.setColour(COLORS.analog);
    this.appendDummyInput()
      .appendField('📊 Lire analogique')
      .appendField(createAnalogChannelField('0'), 'PIN');
    this.setOutput(true, 'Number');
    this.setTooltip('Lit la valeur (0-1023) d\'un capteur sur une broche analogique');
  },
};

// ── BLOC : AFFICHER SUR MONITEUR SÉRIE ──────────────────────────────────────
Blockly.Blocks['serial_print'] = {
  init() {
    this.setColour(COLORS.serial);
    this.appendValueInput('TEXT')
      .setCheck(null)
      .appendField('📺 Afficher');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Envoie un message vers le moniteur série');
  },
};

// ── BLOC : RÉPÉTER N FOIS ────────────────────────────────────────────────────
Blockly.Blocks['repeat_times'] = {
  init() {
    this.setColour(COLORS.control);
    this.appendDummyInput()
      .appendField('🔁 Répéter')
      .appendField(new Blockly.FieldNumber(10, 1, 1000, 1), 'TIMES')
      .appendField('fois');
    this.appendStatementInput('DO').setCheck(null).appendField('faire');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Répète les actions un certain nombre de fois');
  },
};

// ── BLOC : SI … ALORS ───────────────────────────────────────────────────────
Blockly.Blocks['if_then'] = {
  init() {
    this.setColour(COLORS.control);
    this.appendValueInput('CONDITION')
      .setCheck('Boolean')
      .appendField('❓ Si');
    this.appendStatementInput('DO').setCheck(null).appendField('alors');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Exécute les actions seulement si la condition est vraie');
  },
};

Blockly.Blocks['if_then_else'] = {
  init() {
    this.setColour(COLORS.control);
    this.appendValueInput('CONDITION')
      .setCheck('Boolean')
      .appendField('❓ Si');
    this.appendStatementInput('DO').setCheck(null).appendField('alors');
    this.appendStatementInput('ELSE').setCheck(null).appendField('sinon');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Si condition vraie alors ... sinon ...');
  },
};

Blockly.Blocks['while_do'] = {
  init() {
    this.setColour(COLORS.control);
    this.appendValueInput('CONDITION')
      .setCheck('Boolean')
      .appendField('🔄 Tant que');
    this.appendStatementInput('DO').setCheck(null).appendField('faire');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
  },
};

Blockly.Blocks['for_custom'] = {
  init() {
    this.setColour(COLORS.control);
    this.appendDummyInput()
      .appendField('🔁 For')
      .appendField(new Blockly.FieldTextInput('int i = 0'), 'INIT')
      .appendField(';')
      .appendField(new Blockly.FieldTextInput('i < 10'), 'COND')
      .appendField(';')
      .appendField(new Blockly.FieldTextInput('i++'), 'STEP');
    this.appendStatementInput('DO').setCheck(null).appendField('faire');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
  },
};

Blockly.Blocks['variable_declare'] = {
  init() {
    this.setColour('#607d8b');
    this.appendDummyInput()
      .appendField('🧮 Declarer')
      .appendField(new Blockly.FieldDropdown([
        ['int', 'int'],
        ['float', 'float'],
        ['bool', 'bool'],
        ['String', 'String'],
      ]), 'TYPE')
      .appendField(new Blockly.FieldTextInput('x'), 'NAME')
      .appendField('=')
      .appendField(new Blockly.FieldTextInput('0'), 'VALUE');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
  },
};

Blockly.Blocks['variable_set'] = {
  init() {
    this.setColour('#607d8b');
    this.appendDummyInput()
      .appendField('🧮 Affecter')
      .appendField(new Blockly.FieldTextInput('x'), 'NAME')
      .appendField('=')
      .appendField(new Blockly.FieldTextInput('0'), 'VALUE');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
  },
};

Blockly.Blocks['variable_get'] = {
  init() {
    this.setColour('#607d8b');
    this.appendDummyInput()
      .appendField('🧮 Variable')
      .appendField(new Blockly.FieldTextInput('x'), 'NAME');
    this.setOutput(true, null);
  },
};

// ── BLOC : TEXTE ─────────────────────────────────────────────────────────────
Blockly.Blocks['text_value'] = {
  init() {
    this.setColour('#888888');
    this.appendDummyInput()
      .appendField('"')
      .appendField(new Blockly.FieldTextInput('Bonjour !'), 'TEXT')
      .appendField('"');
    this.setOutput(true, 'String');
    this.setTooltip('Un texte à afficher');
  },
};

// ── BLOC : NOMBRE ────────────────────────────────────────────────────────────
Blockly.Blocks['number_value'] = {
  init() {
    this.setColour('#888888');
    this.appendDummyInput()
      .appendField('🔢')
      .appendField(new Blockly.FieldNumber(42), 'NUM');
    this.setOutput(true, 'Number');
    this.setTooltip('Un nombre');
  },
};

Blockly.Blocks['raw_code'] = {
  init() {
    this.setColour('#6b7280');
    this.appendDummyInput()
      .appendField('🧩 Code brut')
      .appendField(
        new Blockly.FieldTextInput('/* instruction non convertie */', validateRawCode),
        'CODE',
      );
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip(
      `Instruction importee non reconnue, conservee telle quelle (max ${RAW_CODE_MAX_LENGTH} caracteres, mono-ligne)`,
    );
  },
};

Blockly.Blocks['raw_expression'] = {
  init() {
    this.setColour('#9ca3af');
    this.appendDummyInput()
      .appendField('Expr')
      .appendField(
        new Blockly.FieldTextInput('true', validateRawExpression),
        'EXPR',
      );
    this.setOutput(true, null);
    this.setTooltip(
      `Expression importee non reconnue (max ${RAW_EXPRESSION_MAX_LENGTH} caracteres, une seule expression)`,
    );
  },
};

// ── BLOC : BOUTON PRESSÉ ─────────────────────────────────────────────────────
Blockly.Blocks['button_pressed'] = {
  init() {
    this.setColour(COLORS.digital);
    this.appendDummyInput()
      .appendField('🔘 Bouton sur broche')
      .appendField(createDigitalPinField('2'), 'PIN')
      .appendField('pressé ?');
    this.setOutput(true, 'Boolean');
    this.setTooltip('Retourne VRAI si le bouton est appuyé');
  },
};

Blockly.Blocks['sensor_light'] = {
  init() {
    this.setColour(COLORS.analog);
    this.appendDummyInput()
      .appendField('💡 Lumiere broche')
      .appendField(createAnalogChannelField('0'), 'PIN');
    this.setOutput(true, 'Number');
    this.setTooltip('Lit une valeur de luminosite sur une broche analogique');
  },
};

Blockly.Blocks['sensor_temperature_c'] = {
  init() {
    this.setColour(COLORS.analog);
    this.appendDummyInput()
      .appendField('🌡️ Temperature (C) broche')
      .appendField(createAnalogChannelField('0'), 'PIN')
      .appendField(new Blockly.FieldDropdown([
        ['LM35', 'LM35'],
        ['TMP36', 'TMP36'],
      ]), 'MODEL');
    this.setOutput(true, 'Number');
    this.setTooltip('Convertit une lecture analogique en degres Celsius');
  },
};

Blockly.Blocks['sensor_distance_cm'] = {
  init() {
    this.setColour(COLORS.digital);
    this.appendDummyInput()
      .appendField('📏 Distance cm trig')
      .appendField(createDigitalPinField('9'), 'TRIG')
      .appendField('echo')
      .appendField(createDigitalPinField('10'), 'ECHO');
    this.setOutput(true, 'Number');
    this.setTooltip('Mesure la distance d un capteur HC-SR04');
  },
};

Blockly.Blocks['sensor_distance_less_than'] = {
  init() {
    this.setColour(COLORS.digital);
    this.appendDummyInput()
      .appendField('📏 Distance trig')
      .appendField(createDigitalPinField('9'), 'TRIG')
      .appendField('echo')
      .appendField(createDigitalPinField('10'), 'ECHO')
      .appendField('<')
      .appendField(new Blockly.FieldNumber(20, 1, 400, 1), 'THRESHOLD')
      .appendField('cm ?');
    this.setOutput(true, 'Boolean');
    this.setTooltip('Retourne vrai si le capteur ultrason detecte un obstacle proche');
  },
};

Blockly.Blocks['sensor_line_tracker'] = {
  init() {
    this.setColour(COLORS.digital);
    this.appendDummyInput()
      .appendField('🛤️ Suiveur ligne')
      .appendField(new Blockly.FieldDropdown([
        ['gauche', 'LEFT'],
        ['milieu', 'CENTER'],
        ['droite', 'RIGHT'],
      ]), 'SENSOR')
      .appendField('sur broche')
      .appendField(createDigitalPinField('2'), 'PIN');
    this.setOutput(true, 'Boolean');
    this.setTooltip('Retourne vrai si le capteur detecte la ligne (noir)');
  },
};

Blockly.Blocks['sensor_ir_obstacle'] = {
  init() {
    this.setColour(COLORS.digital);
    this.appendDummyInput()
      .appendField('🚧 Obstacle IR sur broche')
      .appendField(createDigitalPinField('7'), 'PIN')
      .appendField('detecte ?');
    this.setOutput(true, 'Boolean');
    this.setTooltip('Retourne vrai si un obstacle est detecte');
  },
};

Blockly.Blocks['sensor_tilt_switch'] = {
  init() {
    this.setColour(COLORS.digital);
    this.appendDummyInput()
      .appendField('🫨 Tilt switch broche')
      .appendField(createDigitalPinField('4'), 'PIN')
      .appendField('actif ?');
    this.setOutput(true, 'Boolean');
  },
};

Blockly.Blocks['sensor_shock'] = {
  init() {
    this.setColour(COLORS.digital);
    this.appendDummyInput()
      .appendField('💥 Capteur choc broche')
      .appendField(createDigitalPinField('5'), 'PIN')
      .appendField('detecte ?');
    this.setOutput(true, 'Boolean');
  },
};

Blockly.Blocks['sensor_photo_resistor'] = {
  init() {
    this.setColour(COLORS.analog);
    this.appendDummyInput()
      .appendField('🌞 Photoresistance broche')
      .appendField(createAnalogChannelField('0'), 'PIN');
    this.setOutput(true, 'Number');
  },
};

Blockly.Blocks['sensor_water_level'] = {
  init() {
    this.setColour(COLORS.analog);
    this.appendDummyInput()
      .appendField('💧 Niveau eau broche')
      .appendField(createAnalogChannelField('0'), 'PIN');
    this.setOutput(true, 'Number');
  },
};

Blockly.Blocks['sensor_dht_read'] = {
  init() {
    this.setColour(COLORS.analog);
    this.appendDummyInput()
      .appendField('🌡️💧 DHT')
      .appendField(new Blockly.FieldDropdown([['DHT11', 'DHT11'], ['DHT22', 'DHT22']]), 'MODEL')
      .appendField('broche')
      .appendField(createDigitalPinField('2'), 'PIN')
      .appendField(new Blockly.FieldDropdown([['temperature', 'TEMP'], ['humidite', 'HUM']]), 'METRIC');
    this.setOutput(true, 'Number');
  },
};

Blockly.Blocks['sensor_ir_receiver_value'] = {
  init() {
    this.setColour(COLORS.digital);
    this.appendDummyInput()
      .appendField('📡 IR Receiver broche')
      .appendField(createDigitalPinField('11'), 'PIN')
      .appendField('code');
    this.setOutput(true, 'Number');
  },
};

Blockly.Blocks['sensor_nfc_present'] = {
  init() {
    this.setColour(COLORS.digital);
    this.appendDummyInput()
      .appendField('📶 NFC present ? SS')
      .appendField(createDigitalPinField('10'), 'SS_PIN')
      .appendField('RST')
      .appendField(createDigitalPinField('9'), 'RST_PIN');
    this.setOutput(true, 'Boolean');
  },
};

Blockly.Blocks['relay_set'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🔁 Relais broche')
      .appendField(createDigitalPinField('7'), 'PIN')
      .appendField(new Blockly.FieldDropdown([['ON', 'ON'], ['OFF', 'OFF']]), 'STATE');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
  },
};

Blockly.Blocks['relay_channel_set'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🔁 Module relais base')
      .appendField(new Blockly.FieldNumber(4, 0, 53, 1), 'BASE_PIN')
      .appendField('canal')
      .appendField(new Blockly.FieldNumber(1, 1, 8, 1), 'CHANNEL')
      .appendField(new Blockly.FieldDropdown([['ON', 'ON'], ['OFF', 'OFF']]), 'STATE');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
  },
};

Blockly.Blocks['laser_emit'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🔴 Laser broche')
      .appendField(createDigitalPinField('6'), 'PIN')
      .appendField(new Blockly.FieldDropdown([['ON', 'ON'], ['OFF', 'OFF']]), 'STATE');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
  },
};

Blockly.Blocks['joystick_axis'] = {
  init() {
    this.setColour(COLORS.analog);
    this.appendDummyInput()
      .appendField('🕹️ Joystick')
      .appendField(new Blockly.FieldDropdown([['X', 'X'], ['Y', 'Y']]), 'AXIS')
      .appendField('broche')
      .appendField(createAnalogChannelField('0'), 'PIN');
    this.setOutput(true, 'Number');
  },
};

Blockly.Blocks['joystick_button'] = {
  init() {
    this.setColour(COLORS.digital);
    this.appendDummyInput()
      .appendField('🕹️ Bouton joystick broche')
      .appendField(createDigitalPinField('2'), 'PIN')
      .appendField('presse ?');
    this.setOutput(true, 'Boolean');
  },
};

Blockly.Blocks['membrane_keypad_key'] = {
  init() {
    this.setColour(COLORS.digital);
    this.appendDummyInput()
      .appendField('⌨️ Touche keypad membrane')
      .appendField('(R1=9 R2=8 R3=7 R4=6 C1=5 C2=4 C3=3 C4=2)');
    this.setOutput(true, 'String');
  },
};

Blockly.Blocks['motor_dc_pair'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🚗 Moteurs L298N')
      .appendField('gauche')
      .appendField(new Blockly.FieldDropdown([
        ['avance', 'FORWARD'],
        ['recule', 'BACKWARD'],
        ['stop', 'STOP'],
      ]), 'LEFT_DIR')
      .appendField('droite')
      .appendField(new Blockly.FieldDropdown([
        ['avance', 'FORWARD'],
        ['recule', 'BACKWARD'],
        ['stop', 'STOP'],
      ]), 'RIGHT_DIR');
    this.appendDummyInput()
      .appendField('vitesse')
      .appendField(new Blockly.FieldNumber(180, 0, 255, 1), 'SPEED');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Moteurs L298N — broches Elegoo Smart Robot Car V3 : ENA 5, ENB 6, IN1 7, IN2 8, IN3 9, IN4 11');
  },
};

Blockly.Blocks['elegoo_l1_speed_control_setup'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🚗 Init speed_control (L298N)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme setup() de speed_control.ino : ENA 5, ENB 6, IN1–IN4 7/8/9/11');
  },
};

Blockly.Blocks['elegoo_l1_speed_control_loop'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🚗 Boucle speed_control (PWM 0→255→0)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme loop() de speed_control.ino : accélère en avant puis recule en ralentissant');
  },
};

Blockly.Blocks['elegoo_l298n_left_step'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🛞 Roue gauche L298N')
      .appendField(new Blockly.FieldDropdown([
        ['avance (IN1=1 IN2=0)', 'FWD'],
        ['arrêt IN bas', 'STOP_LL'],
        ['recule', 'BACK'],
        ['arrêt IN hauts', 'STOP_HH'],
      ]), 'STATE');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Une étape moteur gauche — comme left_wheel_rotation.ino (ENA 5, IN1 7, IN2 8)');
  },
};

Blockly.Blocks['elegoo_l298n_right_step'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🛞 Roue droite L298N')
      .appendField(new Blockly.FieldDropdown([
        ['avance (IN3=0 IN4=1)', 'FWD'],
        ['arrêt IN bas', 'STOP_LL'],
        ['recule', 'BACK'],
        ['arrêt IN hauts', 'STOP_HH'],
      ]), 'STATE');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Une étape moteur droite — comme right_wheel_rotation.ino (ENB 6, IN3 9, IN4 11)');
  },
};

Blockly.Blocks['elegoo_serial_begin_9600'] = {
  init() {
    this.setColour(COLORS.serial);
    this.appendDummyInput()
      .appendField('📡 Serial.begin(9600)')
      .appendField('(Bluetooth / USB)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Ouvre le port série à 9600 bauds — module HC-05 relié à RX/TX de la carte');
  },
};

Blockly.Blocks['elegoo_bt_lesson2_blink_loop'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('📶 LED Bluetooth (touche « a »)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme bluetooth_blink.ino : si un caractère arrive, lecture et bascule LED 13 si c’est « a »');
  },
};

Blockly.Blocks['elegoo_bt_lesson2_car_setup'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🚙 Init voiture Bluetooth');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme setup() de bluetooth_car.ino : broches L298N + LED 13 + moteurs arrêtés');
  },
};

Blockly.Blocks['elegoo_bt_lesson2_car_loop'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🚙 Commandes Bluetooth (f b l r s a)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme bluetooth_car.ino : f avant, b arrière, l gauche, r droite, s stop, a LED 13');
  },
};

Blockly.Blocks['elegoo_ir_lesson3_blink_setup'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('📡 Init LED infrarouge (broche 12)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme setup() de infrared_Blink.ino : LED 13, Serial 9600, récepteur IR sur 12');
  },
};

Blockly.Blocks['elegoo_ir_lesson3_blink_loop'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('📡 LED télécommande IR (touche 1)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme infrared_Blink.ino : code touche 1 → bascule LED 13 (nécessite IRremote 2.x du kit)');
  },
};

Blockly.Blocks['elegoo_ir_lesson3_car_setup'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🚗 Init voiture infrarouge (récepteur 12)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme setup() de Infrared_remote_control_car.ino : L298N + arrêt + irrecv.enableIRIn()');
  },
};

Blockly.Blocks['elegoo_ir_lesson3_car_loop'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🚗 Pilotage infrarouge (↑↓←→ stop)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme Infrared_remote_control_car.ino : codes télécommande Elegoo, timeout 500 ms → stop()');
  },
};

Blockly.Blocks['elegoo_l4_servo_debug_setup'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🔧 Init test servo (broche 3)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme Servo_debug.ino : attach 3 (700–2400 µs) et position 90°');
  },
};

Blockly.Blocks['elegoo_l4_servo_debug_loop'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🔧 Boucle test servo (vide)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme loop() de Servo_debug.ino : vide ; complète avec tes blocs pour essayer le servo');
  },
};

Blockly.Blocks['elegoo_l4_obstacle_car_setup'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🛡️ Init évitement obstacles');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme setup() d’Obstacle_Avoidance_Car.ino : servo 3, ultrason A5/A4, L298N');
  },
};

Blockly.Blocks['elegoo_l4_obstacle_car_loop'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🛡️ Évitement obstacles (servo + SR04)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme Obstacle_Avoidance_Car.ino : obstacle ≤40 cm → mesure gauche/droite puis choix de direction');
  },
};

Blockly.Blocks['elegoo_l5_line_track_setup'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('➿ Init suivi de ligne');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme setup() de Line_tracking_car.ino : Serial 9600, entrées 10 (R), 4 (M), 2 (L)');
  },
};

Blockly.Blocks['elegoo_l5_line_track_loop'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('➿ Boucle suivi de ligne');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme Line_tracking_car.ino : ligne au centre → avance ; à droite/gauche → correction + attente capteur');
  },
};

Blockly.Blocks['elegoo_l6_rocker_setup'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🎮 Init Rocker multi-fonctions');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme setup() de Rocker_Control.ino : servo 3, IR 12, SR04 A4/A5, L298N, capteurs ligne 10/4/2');
  },
};

Blockly.Blocks['elegoo_l6_rocker_loop'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🎮 Boucle Rocker (BT + IR + modes)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme loop() de Rocker_Control.ino : modes ligne (1), évitement (2), flèches BT/IR, f b l r s');
  },
};

Blockly.Blocks['elegoo_l6_smartcar_core_setup'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('📱 Init SmartCar_Core (appli JSON)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Comme setup() de SmartCar_Core : servo 3, IR 12, SR04 A4/A5, L298N, capteurs ligne');
  },
};

Blockly.Blocks['elegoo_l6_smartcar_core_loop'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('📱 Boucle SmartCar_Core (JSON + IR + modes)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Firmware appli Elegoo BLE TOOL : commandes JSON {N,D1,…} et modes ligne / évitement');
  },
};

function starterPair(typeSetup, typeLoop, labelSetup, labelLoop) {
  Blockly.Blocks[typeSetup] = {
    init() {
      this.setColour(COLORS.robot);
      this.appendDummyInput().appendField(labelSetup);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
    },
  };
  Blockly.Blocks[typeLoop] = {
    init() {
      this.setColour(COLORS.robot);
      this.appendDummyInput().appendField(labelLoop);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
    },
  };
}

starterPair('starter_max7219_setup', 'starter_max7219_loop', '🔲 Init MAX7219', '🔲 Boucle MAX7219');
starterPair('starter_mpu6050_setup', 'starter_mpu6050_loop', '📐 Init MPU-6050', '📐 Lecture MPU-6050');
starterPair('starter_rtc_setup', 'starter_rtc_loop', '🕒 Init DS3231', '🕒 Heure DS3231');
starterPair('starter_lcd_setup', 'starter_lcd_loop', '🖥️ Init LCD 16x2', '🖥️ Hello LCD');
starterPair('starter_thermometer_setup', 'starter_thermometer_loop', '🌡️ Init thermo LCD', '🌡️ Température LCD');
starterPair('starter_hc595_led_setup', 'starter_hc595_led_loop', '💡 Init 74HC595', '💡 Défilement LED 595');
starterPair('starter_seg595_setup', 'starter_seg595_loop', '🔢 Init 7-seg 595', '🔢 Compte 0–9');
starterPair('starter_four_digit_setup', 'starter_four_digit_loop', '🔢 Init 4 digits', '🔢 Affiche 1234');
starterPair('starter_stepper_setup', 'starter_stepper_loop', '⚙️ Init pas à pas', '⚙️ Un tour pas à pas');
starterPair('starter_stepper_ir_setup', 'starter_stepper_ir_loop', '⚙️ Init pas à pas + IR', '⚙️ Pas à pas télécommande');
starterPair('starter_encoder_setup', 'starter_encoder_loop', '⚙️ Init encodeur', '⚙️ Pas à pas encodeur');

Blockly.Blocks['servo_write'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🦾 Servo broche')
      .appendField(createDigitalPinField('9'), 'PIN')
      .appendField('angle')
      .appendField(new Blockly.FieldNumber(90, 0, 180, 1), 'ANGLE');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Positionne un servo (0 a 180 degres)');
  },
};

Blockly.Blocks['buzzer_tone'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🔊 Buzzer broche')
      .appendField(createDigitalPinField('3'), 'PIN')
      .appendField('frequence')
      .appendField(new Blockly.FieldNumber(880, 31, 8000, 1), 'FREQ')
      .appendField('Hz');
    this.appendDummyInput()
      .appendField('duree')
      .appendField(new Blockly.FieldNumber(200, 1, 5000, 1), 'DURATION')
      .appendField('ms');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Joue une note sur un buzzer passif');
  },
};

Blockly.Blocks['rgb_led_set_color'] = {
  init() {
    this.setColour(COLORS.robot);
    this.appendDummyInput()
      .appendField('🌈 LED RGB R')
      .appendField(createDigitalPinField('9'), 'PIN_R')
      .appendField('G')
      .appendField(createDigitalPinField('10'), 'PIN_G')
      .appendField('B')
      .appendField(createDigitalPinField('11'), 'PIN_B');
    this.appendDummyInput()
      .appendField('couleur R')
      .appendField(new Blockly.FieldNumber(255, 0, 255, 1), 'R')
      .appendField('G')
      .appendField(new Blockly.FieldNumber(0, 0, 255, 1), 'G')
      .appendField('B')
      .appendField(new Blockly.FieldNumber(0, 0, 255, 1), 'B');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Regle la couleur d une LED RGB (broches PWM recommandees)');
  },
};
}
