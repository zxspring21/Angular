/**
 * Debounce 指令 - 用於搜尋等輸入，避免每個 keyup 都打 API
 * 面試重點：RxJS subject + debounceTime，進階可搭配 distinctUntilChanged、switchMap
 */
import {
  Directive,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  OnInit,
  OnDestroy,
  Output,
} from '@angular/core';
import { fromEvent, Subscription } from 'rxjs';
import { debounceTime, map } from 'rxjs/operators';

@Directive({
  selector: '[appDebounce]',
  standalone: true,
})
export class DebounceDirective implements OnInit, OnDestroy {
  /** 防抖延遲（ms），預設 300 */
  @Input() appDebounce = 300;
  @Output() debounced = new EventEmitter<string>();

  private el = inject(ElementRef<HTMLInputElement | HTMLTextAreaElement>);
  private sub: Subscription | null = null;

  ngOnInit(): void {
    const el = this.el.nativeElement;
    if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) {
      this.sub = fromEvent(el, 'input')
        .pipe(
          debounceTime(this.appDebounce),
          map(() => (el as HTMLInputElement).value?.trim() ?? '')
        )
        .subscribe((value) => this.debounced.emit(value));
    }
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
