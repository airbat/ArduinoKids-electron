export const MAX_INO_SIZE = 256 * 1024;

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n\r]*/g, '');
}

function findMatchingBrace(input, openIndex) {
  let depth = 0;
  for (let i = openIndex; i < input.length; i += 1) {
    const ch = input[i];
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function extractFunctionBody(code, functionName) {
  const fnRegex = new RegExp(`void\\s+${functionName}\\s*\\(\\s*\\)\\s*\\{`, 'm');
  const match = fnRegex.exec(code);
  if (!match) return '';
  const startBrace = code.indexOf('{', match.index);
  if (startBrace < 0) return '';
  const endBrace = findMatchingBrace(code, startBrace);
  if (endBrace < 0) return '';
  return code.slice(startBrace + 1, endBrace);
}

function skipWhitespace(input, index) {
  let i = index;
  while (i < input.length && /\s/.test(input[i])) i += 1;
  return i;
}

function skipWhitespaceAndSemicolons(input, index) {
  let i = index;
  while (i < input.length && (/[\s;]/.test(input[i]))) i += 1;
  return i;
}

function readParenthesized(input, startIndex) {
  const open = input.indexOf('(', startIndex);
  if (open < 0) return null;
  let depth = 0;
  for (let i = open; i < input.length; i += 1) {
    const ch = input[i];
    if (ch === '(') depth += 1;
    else if (ch === ')') {
      depth -= 1;
      if (depth === 0) {
        return {
          content: input.slice(open + 1, i),
          openIndex: open,
          closeIndex: i,
        };
      }
    }
  }
  return null;
}

function readStatement(input, startIndex) {
  let i = startIndex;
  let parenDepth = 0;
  let inString = false;
  while (i < input.length) {
    const ch = input[i];
    if (ch === '"' && input[i - 1] !== '\\') inString = !inString;
    if (!inString) {
      if (ch === '(') parenDepth += 1;
      else if (ch === ')') parenDepth -= 1;
      else if (ch === ';' && parenDepth === 0) {
        return {
          statement: input.slice(startIndex, i).trim(),
          nextIndex: i + 1,
        };
      }
    }
    i += 1;
  }
  return {
    statement: input.slice(startIndex).trim(),
    nextIndex: input.length,
  };
}

function node(type, fields = {}) {
  return { type, fields, values: {}, statements: {}, next: null };
}

function parseNumber(raw, fallback = 0) {
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

/** Broche numérique ou analogique en mode numérique (0–53 ou A0–A15). */
function parseImportedPin(raw, fallback = '0') {
  const t = String(raw).trim();
  const am = t.match(/^A(\d+)$/i);
  if (am) {
    const n = parseInt(am[1], 10);
    if (n >= 0 && n <= 15) return `A${n}`;
  }
  if (/^\d+$/.test(t)) {
    const n = parseInt(t, 10);
    if (n >= 0 && n <= 53) return String(n);
  }
  return fallback;
}

/** Canal analogique analogRead (0–15 ou A0–A15). */
function parseImportedAnalogChannel(raw, fallback = '0') {
  const t = String(raw).trim();
  const am = t.match(/^A(\d+)$/i);
  if (am) {
    const n = parseInt(am[1], 10);
    if (n >= 0 && n <= 15) return `A${n}`;
  }
  if (/^\d+$/.test(t)) {
    const n = parseInt(t, 10);
    if (n >= 0 && n <= 15) return String(n);
  }
  return fallback;
}

function collectDeclaredSymbols(source) {
  const symbols = new Set();
  const declarationRegex = /\b(?:int|float|bool|String)\s+([A-Za-z_]\w*)\b/g;
  let match = declarationRegex.exec(source);
  while (match) {
    symbols.add(match[1]);
    match = declarationRegex.exec(source);
  }
  return symbols;
}

function parseValueExpression(rawExpr, context) {
  const expr = rawExpr.trim();
  if (!expr) return node('text_value', { TEXT: '' });

  if (/^".*"$/.test(expr)) {
    return node('text_value', { TEXT: expr.slice(1, -1) });
  }
  if (/^\d+(\.\d+)?$/.test(expr)) {
    return node('number_value', { NUM: Number(expr) });
  }
  let m = expr.match(/^analogRead\s*\(\s*(A\d+|\d+)\s*\)$/i);
  if (m) return node('analog_read', { PIN: parseImportedAnalogChannel(m[1]) });
  m = expr.match(/^digitalRead\s*\(\s*(A\d+|\d+)\s*\)$/i);
  if (m) return node('digital_read', { PIN: parseImportedPin(m[1]) });
  m = expr.match(/^readDistanceCm\s*\(\s*(A\d+|\d+)\s*,\s*(A\d+|\d+)\s*\)$/i);
  if (m) {
    return node('sensor_distance_cm', {
      TRIG: parseImportedPin(m[1], '9'),
      ECHO: parseImportedPin(m[2], '10'),
    });
  }
  m = expr.match(/^readDhtTemperature\s*\(\s*(A\d+|\d+)\s*,\s*"?(DHT11|DHT22)"?\s*\)$/i);
  if (m) return node('sensor_dht_read', { PIN: parseImportedPin(m[1], '2'), MODEL: m[2], METRIC: 'TEMP' });
  m = expr.match(/^readDhtHumidity\s*\(\s*(A\d+|\d+)\s*,\s*"?(DHT11|DHT22)"?\s*\)$/i);
  if (m) return node('sensor_dht_read', { PIN: parseImportedPin(m[1], '2'), MODEL: m[2], METRIC: 'HUM' });
  m = expr.match(/^readIrCommand\s*\(\s*(A\d+|\d+)\s*\)$/i);
  if (m) return node('sensor_ir_receiver_value', { PIN: parseImportedPin(m[1], '11') });
  m = expr.match(/^readNfcCardPresent\s*\(\s*(A\d+|\d+)\s*,\s*(A\d+|\d+)\s*\)$/i);
  if (m) {
    return node('sensor_nfc_present', {
      SS_PIN: parseImportedPin(m[1], '10'),
      RST_PIN: parseImportedPin(m[2], '9'),
    });
  }
  if (/^readMembraneKey\s*\(\s*\)$/.test(expr)) {
    return node('membrane_keypad_key');
  }
  m = expr.match(/^readLineTracker\s*\(\s*(A\d+|\d+)\s*\)$/i);
  if (m) return node('sensor_line_tracker', { SENSOR: 'CENTER', PIN: parseImportedPin(m[1], '2') });
  m = expr.match(/^readObstacleIR\s*\(\s*(A\d+|\d+)\s*\)$/i);
  if (m) return node('sensor_ir_obstacle', { PIN: parseImportedPin(m[1], '7') });
  m = expr.match(/^readWaterLevel\s*\(\s*(A\d+|\d+)\s*\)$/i);
  if (m) return node('sensor_water_level', { PIN: parseImportedAnalogChannel(m[1]) });
  m = expr.match(/^readPhotoResistor\s*\(\s*(A\d+|\d+)\s*\)$/i);
  if (m) return node('sensor_photo_resistor', { PIN: parseImportedAnalogChannel(m[1]) });
  m = expr.match(/^readJoystick([XY])\s*\(\s*(A\d+|\d+)\s*\)$/i);
  if (m) return node('joystick_axis', { AXIS: m[1], PIN: parseImportedAnalogChannel(m[2]) });
  m = expr.match(/^readJoystickButton\s*\(\s*(A\d+|\d+)\s*\)$/i);
  if (m) return node('joystick_button', { PIN: parseImportedPin(m[1], '2') });
  m = expr.match(/^[A-Za-z_]\w*$/);
  if (m && context.symbols.has(m[0])) return node('variable_get', { NAME: m[0] });
  if (expr.includes('?') && expr.includes(':')) {
    return node('raw_expression', { EXPR: expr });
  }
  if (/^[A-Za-z_]\w*\s*[-+/*<>=!&|]+\s*[\s\S]+$/.test(expr)) {
    return node('raw_expression', { EXPR: expr });
  }
  return node('text_value', { TEXT: expr });
}

function parseConditionToNode(rawCondition, context) {
  const condition = rawCondition.trim();
  let m = condition.match(
    /^\(?\s*readDistanceCm\s*\(\s*(A\d+|\d+)\s*,\s*(A\d+|\d+)\s*\)\s*<\s*(\d+)\s*\)?$/i,
  );
  if (m) {
    return node('sensor_distance_less_than', {
      TRIG: parseImportedPin(m[1], '9'),
      ECHO: parseImportedPin(m[2], '10'),
      THRESHOLD: parseNumber(m[3], 20),
    });
  }
  m = condition.match(/^\(?\s*digitalRead\s*\(\s*(A\d+|\d+)\s*\)\s*==\s*HIGH\s*\)?$/i);
  if (m) return node('button_pressed', { PIN: parseImportedPin(m[1], '2') });
  m = condition.match(/^\(?\s*digitalRead\s*\(\s*(A\d+|\d+)\s*\)\s*==\s*LOW\s*\)?$/i);
  if (m) return node('sensor_ir_obstacle', { PIN: parseImportedPin(m[1], '7') });
  m = condition.match(/^readNfcCardPresent\s*\(\s*(A\d+|\d+)\s*,\s*(A\d+|\d+)\s*\)$/i);
  if (m) {
    return node('sensor_nfc_present', {
      SS_PIN: parseImportedPin(m[1], '10'),
      RST_PIN: parseImportedPin(m[2], '9'),
    });
  }
  m = condition.match(/^\(?\s*digitalRead\s*\(\s*(A\d+|\d+)\s*\)\s*!=\s*LOW\s*\)?$/i);
  if (m) return node('button_pressed', { PIN: parseImportedPin(m[1], '2') });
  return parseValueExpression(condition || 'false', context);
}

function parseSimpleStatement(statement, context) {
  let m = statement.match(/^pinMode\s*\(\s*(A\d+|\d+)\s*,\s*(OUTPUT|INPUT)\s*\)$/i);
  if (m) return node('pin_mode', { PIN: parseImportedPin(m[1], '13'), MODE: m[2] });

  m = statement.match(/^(int|float|bool|String)\s+([A-Za-z_]\w*)\s*=\s*([\s\S]+)$/);
  if (m) {
    context.symbols.add(m[2]);
    return node('variable_declare', { TYPE: m[1], NAME: m[2], VALUE: m[3].trim() });
  }
  m = statement.match(/^(int|float|bool|String)\s+([A-Za-z_]\w*)$/);
  if (m) {
    context.symbols.add(m[2]);
    return node('variable_declare', { TYPE: m[1], NAME: m[2], VALUE: m[1] === 'String' ? '""' : '0' });
  }

  m = statement.match(/^([A-Za-z_]\w*)\s*=\s*([\s\S]+)$/);
  if (m) return node('variable_set', { NAME: m[1], VALUE: m[2].trim() });

  m = statement.match(/^([A-Za-z_]\w*)\s*([+\-*/%])=\s*([\s\S]+)$/);
  if (m) {
    return node('variable_set', { NAME: m[1], VALUE: `${m[1]} ${m[2]} (${m[3].trim()})` });
  }
  m = statement.match(/^([A-Za-z_]\w*)(\+\+|--)$/);
  if (m) {
    const op = m[2] === '++' ? '+' : '-';
    return node('variable_set', { NAME: m[1], VALUE: `${m[1]} ${op} 1` });
  }

  m = statement.match(/^digitalWrite\s*\(\s*LED_BUILTIN\s*,\s*(HIGH|LOW)\s*\)$/);
  if (m) return node('led_builtin', { STATE: m[1] });

  m = statement.match(/^digitalWrite\s*\(\s*(A\d+|\d+)\s*,\s*(HIGH|LOW)\s*\)$/i);
  if (m) return node('digital_write', { PIN: parseImportedPin(m[1], '13'), STATE: m[2] });

  m = statement.match(/^analogWrite\s*\(\s*(A\d+|\d+)\s*,\s*(\d+)\s*\)$/i);
  if (m) {
    return node('analog_write', {
      PIN: parseImportedPin(m[1], '9'),
      VALUE: parseNumber(m[2], 128),
    });
  }

  m = statement.match(/^delay\s*\(\s*(\d+)\s*\)$/);
  if (m) return node('wait_ms', { MS: parseNumber(m[1], 1000) });

  m = statement.match(/^writeServoAngle\s*\(\s*(A\d+|\d+)\s*,\s*(\d+)\s*\)$/i);
  if (m) {
    return node('servo_write', {
      PIN: parseImportedPin(m[1], '9'),
      ANGLE: parseNumber(m[2], 90),
    });
  }

  m = statement.match(/^tone\s*\(\s*(A\d+|\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i);
  if (m) return node('buzzer_tone', {
    PIN: parseImportedPin(m[1], '3'),
    FREQ: parseNumber(m[2], 880),
    DURATION: parseNumber(m[3], 200),
  });

  m = statement.match(/^noTone\s*\(\s*(A\d+|\d+)\s*\)$/i);
  if (m) return null;

  m = statement.match(/^Serial\.println\s*\(([\s\S]+)\)$/);
  if (m) {
    const serial = node('serial_print');
    serial.values.TEXT = parseValueExpression(m[1], context);
    return serial;
  }

  m = statement.match(
    /^digitalWrite\s*\(\s*(A\d+|\d+)\s*,\s*(LOW|HIGH)\s*\)\s*\/\*\s*relay\s*\*\//i,
  );
  if (m) return node('relay_set', { PIN: parseImportedPin(m[1], '7'), STATE: m[2] === 'LOW' ? 'ON' : 'OFF' });

  m = statement.match(/^setRelay\s*\(\s*(A\d+|\d+)\s*,\s*(true|false|HIGH|LOW|ON|OFF)\s*\)$/i);
  if (m) {
    const on = ['true', 'high', 'on'].includes(m[2].toLowerCase());
    return node('relay_set', { PIN: parseImportedPin(m[1], '7'), STATE: on ? 'ON' : 'OFF' });
  }

  m = statement.match(/^setRelayChannel\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(true|false|HIGH|LOW|ON|OFF)\s*\)$/i);
  if (m) {
    const on = ['true', 'high', 'on'].includes(m[3].toLowerCase());
    return node('relay_channel_set', {
      BASE_PIN: parseNumber(m[1], 4),
      CHANNEL: parseNumber(m[2], 1),
      STATE: on ? 'ON' : 'OFF',
    });
  }

  m = statement.match(/^setLaser\s*\(\s*(A\d+|\d+)\s*,\s*(true|false|HIGH|LOW|ON|OFF)\s*\)$/i);
  if (m) {
    const on = ['true', 'high', 'on'].includes(m[2].toLowerCase());
    return node('laser_emit', { PIN: parseImportedPin(m[1], '6'), STATE: on ? 'ON' : 'OFF' });
  }

  m = statement.match(
    /^setRgbColor\s*\(\s*(A\d+|\d+)\s*,\s*(A\d+|\d+)\s*,\s*(A\d+|\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i,
  );
  if (m) {
    return node('rgb_led_set_color', {
      PIN_R: parseImportedPin(m[1], '9'),
      PIN_G: parseImportedPin(m[2], '10'),
      PIN_B: parseImportedPin(m[3], '11'),
      R: parseNumber(m[4], 255),
      G: parseNumber(m[5], 0),
      B: parseNumber(m[6], 0),
    });
  }

  m = statement.match(/^setMotorPair\s*\(\s*(FORWARD|BACKWARD|STOP)\s*,\s*(FORWARD|BACKWARD|STOP)\s*,\s*(\d+)\s*\)$/i);
  if (m) {
    return node('motor_dc_pair', {
      LEFT_DIR: m[1].toUpperCase(),
      RIGHT_DIR: m[2].toUpperCase(),
      SPEED: parseNumber(m[3], 180),
    });
  }

  if (statement) {
    return node('raw_code', { CODE: statement });
  }
  return null;
}

function parseIfChainAt(input, index, context) {
  const condInfo = readParenthesized(input, index);
  if (!condInfo) return null;
  const afterCond = skipWhitespace(input, condInfo.closeIndex + 1);
  if (input[afterCond] !== '{') return null;
  const endBody = findMatchingBrace(input, afterCond);
  if (endBody < 0) return null;
  const body = input.slice(afterCond + 1, endBody);

  const afterBody = skipWhitespace(input, endBody + 1);
  if (!input.startsWith('else', afterBody)) {
    const ifBlock = node('if_then');
    ifBlock.values.CONDITION = parseConditionToNode(condInfo.content, context);
    ifBlock.statements.DO = parseSequence(body, context);
    return { block: ifBlock, nextIndex: endBody + 1 };
  }

  const elseStart = skipWhitespace(input, afterBody + 4);
  const ifElseBlock = node('if_then_else');
  ifElseBlock.values.CONDITION = parseConditionToNode(condInfo.content, context);
  ifElseBlock.statements.DO = parseSequence(body, context);

  if (input.startsWith('if', elseStart)) {
    const nested = parseIfChainAt(input, elseStart, context);
    if (nested) {
      ifElseBlock.statements.ELSE = [nested.block];
      return { block: ifElseBlock, nextIndex: nested.nextIndex };
    }
  }

  if (input[elseStart] === '{') {
    const elseEnd = findMatchingBrace(input, elseStart);
    if (elseEnd > -1) {
      const elseBody = input.slice(elseStart + 1, elseEnd);
      ifElseBlock.statements.ELSE = parseSequence(elseBody, context);
      return { block: ifElseBlock, nextIndex: elseEnd + 1 };
    }
  }

  return { block: ifElseBlock, nextIndex: elseStart };
}

function parseSequence(input, context) {
  const blocks = [];
  let i = 0;

  while (i < input.length) {
    i = skipWhitespaceAndSemicolons(input, i);
    if (i >= input.length) break;

    if (input.startsWith('if', i)) {
      const parsedIf = parseIfChainAt(input, i, context);
      if (!parsedIf) break;
      blocks.push(parsedIf.block);
      i = parsedIf.nextIndex;
      continue;
    }

    if (input.startsWith('for', i)) {
      const condInfo = readParenthesized(input, i);
      if (!condInfo) break;
      const timesMatch = condInfo.content.match(/<\s*(\d+)/);
      const times = timesMatch ? parseNumber(timesMatch[1], 3) : 3;
      const afterCond = skipWhitespace(input, condInfo.closeIndex + 1);
      if (input[afterCond] !== '{') {
        i = afterCond + 1;
        continue;
      }
      const endBody = findMatchingBrace(input, afterCond);
      if (endBody < 0) break;
      const body = input.slice(afterCond + 1, endBody);
      const parts = condInfo.content.split(';').map((part) => part.trim());
      if (parts.length === 3) {
        const loop = node('for_custom', {
          INIT: parts[0] || 'int i = 0',
          COND: parts[1] || `i < ${times}`,
          STEP: parts[2] || 'i++',
        });
        loop.statements.DO = parseSequence(body, context);
        blocks.push(loop);
      } else {
        const repeat = node('repeat_times', { TIMES: times });
        repeat.statements.DO = parseSequence(body, context);
        blocks.push(repeat);
      }
      i = endBody + 1;
      continue;
    }

    if (input.startsWith('do', i)) {
      const afterDo = skipWhitespace(input, i + 2);
      if (input[afterDo] !== '{') {
        i = afterDo + 1;
        continue;
      }
      const endBody = findMatchingBrace(input, afterDo);
      if (endBody < 0) break;
      const body = input.slice(afterDo + 1, endBody);
      const afterBody = skipWhitespace(input, endBody + 1);
      if (!input.startsWith('while', afterBody)) {
        const fallback = node('raw_code', { CODE: input.slice(i, endBody + 1) });
        blocks.push(fallback);
        i = endBody + 1;
        continue;
      }
      const condInfo = readParenthesized(input, afterBody);
      if (!condInfo) break;
      const whileBlock = node('while_do');
      whileBlock.values.CONDITION = parseConditionToNode(condInfo.content, context);
      whileBlock.statements.DO = parseSequence(body, context);
      blocks.push(whileBlock);
      i = condInfo.closeIndex + 1;
      continue;
    }

    if (input.startsWith('while', i)) {
      const condInfo = readParenthesized(input, i);
      if (!condInfo) break;
      const afterCond = skipWhitespace(input, condInfo.closeIndex + 1);
      if (input[afterCond] !== '{') {
        i = afterCond + 1;
        continue;
      }
      const endBody = findMatchingBrace(input, afterCond);
      if (endBody < 0) break;
      const body = input.slice(afterCond + 1, endBody);
      const whileBlock = node('while_do');
      whileBlock.values.CONDITION = parseConditionToNode(condInfo.content, context);
      whileBlock.statements.DO = parseSequence(body, context);
      blocks.push(whileBlock);
      i = endBody + 1;
      continue;
    }

    const { statement, nextIndex } = readStatement(input, i);
    const parsed = parseSimpleStatement(statement, context);
    if (parsed) blocks.push(parsed);
    i = nextIndex;
  }

  return blocks;
}

function chainBlocks(blocks) {
  for (let i = 0; i < blocks.length - 1; i += 1) {
    blocks[i].next = blocks[i + 1];
  }
  return blocks[0] || null;
}

function renderBlock(block) {
  if (!block) return '';
  const fields = Object.entries(block.fields || {})
    .map(([name, value]) => `<field name="${escapeXml(name)}">${escapeXml(value)}</field>`)
    .join('');

  const values = Object.entries(block.values || {})
    .map(([name, child]) => `<value name="${escapeXml(name)}">${renderBlock(child)}</value>`)
    .join('');

  const statements = Object.entries(block.statements || {})
    .map(([name, children]) => {
      const root = chainBlocks([...(children || [])]);
      return `<statement name="${escapeXml(name)}">${root ? renderBlock(root) : ''}</statement>`;
    })
    .join('');

  const next = block.next ? `<next>${renderBlock(block.next)}</next>` : '';
  return `<block type="${escapeXml(block.type)}">${fields}${values}${statements}${next}</block>`;
}

function collectBlocks(block, out = []) {
  if (!block) return out;
  out.push(block);
  Object.values(block.values || {}).forEach((child) => collectBlocks(child, out));
  Object.values(block.statements || {}).forEach((children) => {
    (children || []).forEach((child) => collectBlocks(child, out));
  });
  if (block.next) collectBlocks(block.next, out);
  return out;
}

function createImportReport(rootBlock) {
  const allBlocks = collectBlocks(rootBlock).filter((entry) => entry.type !== 'arduino_setup_loop');
  const rawBlocks = allBlocks.filter((entry) => entry.type === 'raw_code');
  const rawExpressions = allBlocks.filter((entry) => entry.type === 'raw_expression');
  const nativeBlocks = allBlocks.filter((entry) => entry.type !== 'raw_code' && entry.type !== 'raw_expression');

  return {
    totalBlocks: allBlocks.length,
    nativeBlocks: nativeBlocks.length,
    rawCodeBlocks: rawBlocks.length,
    rawExpressionBlocks: rawExpressions.length,
    rawCodeSamples: rawBlocks.map((entry) => entry.fields.CODE).filter(Boolean).slice(0, 10),
    rawExpressionSamples: rawExpressions.map((entry) => entry.fields.EXPR).filter(Boolean).slice(0, 10),
    nativeCoverage: allBlocks.length > 0 ? Math.round((nativeBlocks.length / allBlocks.length) * 100) : 100,
  };
}

export function inoToBlocklyImport(inoCode) {
  const raw = String(inoCode || '');
  if (raw.length > MAX_INO_SIZE) {
    throw new Error(
      `Fichier .ino trop volumineux (${raw.length} octets, max ${MAX_INO_SIZE}).`,
    );
  }
  const source = stripComments(raw);
  const context = { symbols: collectDeclaredSymbols(source) };
  const setup = parseSequence(extractFunctionBody(source, 'setup'), context);
  const loop = parseSequence(extractFunctionBody(source, 'loop'), context);

  const root = node('arduino_setup_loop');
  root.statements.SETUP = setup;
  root.statements.LOOP = loop;

  return {
    xml: `<xml xmlns="https://developers.google.com/blockly/xml">${renderBlock(root)}</xml>`,
    report: createImportReport(root),
  };
}

export function inoToBlocklyXml(inoCode) {
  return inoToBlocklyImport(inoCode).xml;
}

export function looksLikeIno(content) {
  if (!content || typeof content !== 'string') return false;
  return /void\s+setup\s*\(/.test(content) || /void\s+loop\s*\(/.test(content) || /#include\s*</.test(content);
}
