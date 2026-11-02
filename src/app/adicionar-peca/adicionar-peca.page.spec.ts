import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdicionarPecaPage } from './adicionar-peca.page';

describe('AdicionarPecaPage', () => {
  let component: AdicionarPecaPage;
  let fixture: ComponentFixture<AdicionarPecaPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AdicionarPecaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});