/**
 * 推薦區塊 - 示範 httpResource（Angular 19.2+ 實驗性）
 * 面試重點：以 signal 驅動 URL，資源隨依賴更新、自動取消前次請求；適合 Trip.com 等級的「依參數取單一資源」
 */
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';

/** JSONPlaceholder 回傳的 user 形狀（實務上可用 Zod/Valibot 在 httpResource parse 驗證） */
interface JsonPlaceholderUser {
  id: number;
  name: string;
  email: string;
}

@Component({
  selector: 'app-recommendation-resource',
  standalone: true,
  template: `
    <section class="recommendation" aria-label="推薦">
      <h2>推薦（httpResource 示範）</h2>
      @if (userResource.isLoading()) {
        <p>載入中…</p>
      } @else if (userResource.error()) {
        <p>載入失敗</p>
      } @else if (userResource.hasValue()) {
        <p>今日推薦聯絡人：<strong>{{ typedUser().name }}</strong>（{{ typedUser().email }}）</p>
        <button type="button" (click)="next()">下一筆</button>
      }
    </section>
  `,
  styles: [`
    .recommendation { margin-top: 1.5rem; padding: 1rem; background: #f0f7ff; border-radius: 8px; }
    .recommendation button { margin-top: 0.5rem; padding: 0.25rem 0.75rem; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecommendationResourceComponent {
  userId = signal(1);
  userResource = httpResource(() => `https://jsonplaceholder.typicode.com/users/${this.userId()}`);

  /** 型別安全的取值（httpResource 預設 value 為 unknown，實務可用 parse 驗證） */
  typedUser(): JsonPlaceholderUser {
    return this.userResource.value() as JsonPlaceholderUser;
  }

  next(): void {
    this.userId.update((id) => (id >= 10 ? 1 : id + 1));
  }
}
