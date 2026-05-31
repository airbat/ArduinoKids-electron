import { useEffect, useRef, useCallback } from 'react';
import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import { getToolboxConfig } from '../blocks/toolbox';
import { registerArduinoBlocks } from '../blocks/arduinoBlocks';
import { registerGenerators } from '../blocks/generators';
import { arduinoGenerator } from '../blocks/generator';
import { assertSafeBlocklyXml } from '../blocks/xmlGuard';
import { getBlocklyMediaUrl } from '../utils/blocklyMediaUrl';
import { applyBlocklyUiTooltips } from '../utils/blocklyUiTooltips';

registerGenerators();

/** Thème Zelos avec menu latéral lisible (fond sombre + texte clair). */
const ARDUINOKIDS_BLOCKLY_THEME = Blockly.Theme.defineTheme('arduinokids_zelos', {
  name: 'arduinokids_zelos',
  base: Blockly.Themes.Zelos,
  componentStyles: {
    toolboxBackgroundColour: '#2a3d52',
    toolboxForegroundColour: '#f0f5fb',
    flyoutBackgroundColour: '#f4f6f9',
    flyoutForegroundColour: '#1a2535',
  },
});

const DEBOUNCE_MS = 80;

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export default function BlocklyEditor({
  onCodeChange,
  xmlToLoad,
  workspaceResetKey = 0,
  onWorkspaceReady,
  onWorkspaceXmlChange,
  locale = 'fr',
}) {
  const divRef = useRef(null);
  const workspaceRef = useRef(null);

  const onCodeChangeRef = useRef(onCodeChange);
  const onWorkspaceXmlChangeRef = useRef(onWorkspaceXmlChange);
  useEffect(() => { onCodeChangeRef.current = onCodeChange; }, [onCodeChange]);
  useEffect(() => { onWorkspaceXmlChangeRef.current = onWorkspaceXmlChange; }, [onWorkspaceXmlChange]);

  const generateCode = useCallback((ws) => {
    try {
      const gen = arduinoGenerator.workspaceToCode(ws);
      onCodeChangeRef.current(gen || '// Ajoute des blocs pour voir le code !');
      if (onWorkspaceXmlChangeRef.current) {
        const xmlDom = Blockly.Xml.workspaceToDom(ws);
        const xmlText = Blockly.Xml.domToText(xmlDom);
        onWorkspaceXmlChangeRef.current(xmlText);
      }
    } catch (e) {
      onCodeChangeRef.current(`// Erreur de génération: ${e.message}`);
    }
  }, []);

  useEffect(() => {
    if (!divRef.current) return;

    registerArduinoBlocks('fr');

    const ws = Blockly.inject(divRef.current, {
      toolbox: getToolboxConfig('fr'),
      media: getBlocklyMediaUrl(),
      scrollbars: true,
      trashcan: true,
      zoom: { controls: true, wheel: true, startScale: 0.9 },
      grid: { spacing: 20, length: 3, colour: '#ccc', snap: true },
      theme: ARDUINOKIDS_BLOCKLY_THEME,
      renderer: 'zelos',
    });
    workspaceRef.current = ws;

    const debouncedGenerate = debounce(() => generateCode(ws), DEBOUNCE_MS);
    const handler = (event) => {
      if (event.isUiEvent || event.type === Blockly.Events.VIEWPORT_CHANGE) return;
      debouncedGenerate();
    };
    ws.addChangeListener(handler);

    if (onWorkspaceReady) onWorkspaceReady(ws);

    applyBlocklyUiTooltips(divRef.current, locale);

    const observer = new ResizeObserver(() => Blockly.svgResize(ws));
    observer.observe(divRef.current);

    return () => {
      ws.removeChangeListener(handler);
      observer.disconnect();
      ws.dispose();
      workspaceRef.current = null;
    };
  }, [generateCode, onWorkspaceReady]);

  useEffect(() => {
    const ws = workspaceRef.current;
    if (!ws) return;
    registerArduinoBlocks(locale);
    ws.updateToolbox(getToolboxConfig(locale));
    applyBlocklyUiTooltips(divRef.current, locale);
  }, [locale]);

  useEffect(() => {
    const ws = workspaceRef.current;
    if (!ws || !xmlToLoad) return;
    try {
      assertSafeBlocklyXml(xmlToLoad);
      ws.clear();
      const dom = Blockly.utils.xml.textToDom(xmlToLoad);
      Blockly.Xml.domToWorkspace(dom, ws);
      generateCode(ws);
    } catch (e) {
      console.error('XML load error:', e);
    }
  }, [xmlToLoad, workspaceResetKey, generateCode]);

  return (
    <div
      ref={divRef}
      role="application"
      aria-label="Éditeur de blocs Arduino"
      style={{ width: '100%', height: '100%', minHeight: '400px' }}
    />
  );
}
