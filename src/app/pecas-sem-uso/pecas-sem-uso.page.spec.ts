import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PecasSemUsoPage } from './pecas-sem-uso.page';

describe('PecasSemUsoPage', () => {
  let component: PecasSemUsoPage;
  let fixture: ComponentFixture<PecasSemUsoPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PecasSemUsoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
