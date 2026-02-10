/**
 * Vitest 測試環境設定（Trip.com 等級：現代化單元測試）
 * 初始化 Angular TestBed 與 Zone.js，供元件/服務單測使用
 */
import 'zone.js';
import 'zone.js/testing';
import { getTestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting,
} from '@angular/platform-browser-dynamic/testing';

getTestBed().initTestEnvironment(
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting()
);
