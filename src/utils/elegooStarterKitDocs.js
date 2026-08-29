/**
 * Documentation officielle « The Most Complete Starter Kit for UNO » V1.0 / V2.0.
 * Fichiers : public/docs/elegoo-starter-kit-v1/ et …-v2/ (© Elegoo, hors licence GPL).
 */
import { starterKitDocCatalog as C } from './elegooStarterKitDocCatalog.js';

function docUrl(version, fileName) {
  const base = import.meta.env.BASE_URL ?? './';
  const root = base.endsWith('/') ? base : `${base}/`;
  return `${root}docs/elegoo-starter-kit-${version}/${fileName}`;
}

function toExamples(version, items, imageUrl, imageCredit) {
  return items.map((item) => ({
    id: item.id,
    name: item.name,
    description: item.description,
    imageUrl,
    imageCredit,
    docUrl: docUrl(version, item.file),
  }));
}

function child(id, labelKey, crumbKey, examples) {
  return {
    id,
    labelKey,
    segmentKeys: [crumbKey],
    examples,
  };
}

export function buildStarterV1DocsCategory({ IMG, creditElegoo }) {
  const thumb = IMG.arduinoUno;
  const examples = (items) => toExamples('v1', items, thumb, creditElegoo);
  return {
    id: 'elegoo-starter-v1-docs',
    labelKey: 'examples.docs',
    segmentKeys: ['examples.crumb.docs'],
    children: [
      child('elegoo-starter-v1-docs-manuals', 'examples.docsManuals', 'examples.crumb.manuals', examples(C.v1Manuals)),
      child('elegoo-starter-v1-docs-faq', 'examples.docsFaq', 'examples.crumb.faq', examples(C.v1Faq)),
      child('elegoo-starter-v1-docs-datasheets', 'examples.docsDatasheets', 'examples.crumb.datasheets', examples(C.v1Datasheets)),
    ],
  };
}

export function buildStarterV2DocsCategory({ IMG, creditElegoo }) {
  const thumb = IMG.arduinoUno;
  const examples = (items) => toExamples('v2', items, thumb, creditElegoo);
  return {
    id: 'elegoo-starter-v2-docs',
    labelKey: 'examples.docs',
    segmentKeys: ['examples.crumb.docs'],
    children: [
      child('elegoo-starter-v2-docs-part1', 'examples.starter.part1', 'examples.crumb.part1', examples(C.v2Part1)),
      child('elegoo-starter-v2-docs-part2', 'examples.starter.part2', 'examples.crumb.part2', examples(C.v2Part2)),
      child('elegoo-starter-v2-docs-part3', 'examples.starter.part3', 'examples.crumb.part3', examples(C.v2Part3)),
      child('elegoo-starter-v2-docs-part4', 'examples.starter.part4', 'examples.crumb.part4', examples(C.v2Part4)),
      child('elegoo-starter-v2-docs-faq', 'examples.docsFaq', 'examples.crumb.faq', examples(C.v2Faq)),
      child('elegoo-starter-v2-docs-datasheets', 'examples.docsDatasheets', 'examples.crumb.datasheets', examples(C.v2Datasheets)),
    ],
  };
}
