/** Keeps together what belongs together: a number and its unit ("54 × 90 mm"), and the two halves of "Wi-Fi". */
export const whole = (text: string) => text.replace(/(\d) (×|mm|cm|GB|TB|W|V|MB|MT|watts?)\b/g, '$1\u00a0$2').replace(/(\d) ×/g, '$1\u00a0×').replace(/× /g, '×\u00a0').replace(/Wi-Fi/g, 'Wi-\u2060Fi')
