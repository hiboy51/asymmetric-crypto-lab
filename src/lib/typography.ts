/**
 * Keeps a number and its Chinese measure word on the same line. A plain space
 * is a valid break opportunity in CJK text, so "2048 位" can otherwise split
 * into "2048" and "位"; a no-break space removes that opportunity.
 */
const NUMBER_UNIT = /([0-9])[ \u00A0]?([位年次把个只天秒分月日人层倍步])/g;

export function keepNumberUnit(text: string): string {
  return text.replace(NUMBER_UNIT, '$1\u00A0$2');
}
