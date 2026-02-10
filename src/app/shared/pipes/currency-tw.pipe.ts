/**
 * 自訂 Pipe - 台幣格式
 * 面試重點：Pipe 用於模板中轉換顯示，pure pipe 可被 tree-shake；進階可做 async pipe 或 i18n
 */
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'currencyTw', standalone: true })
export class CurrencyTwPipe implements PipeTransform {
  transform(value: number): string {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'TWD',
      minimumFractionDigits: 0,
    }).format(value);
  }
}
