/**
 * Angular 應用程式進入點
 * bootstrapApplication 使用獨立元件 (standalone) 啟動，無需 NgModule
 */
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));
