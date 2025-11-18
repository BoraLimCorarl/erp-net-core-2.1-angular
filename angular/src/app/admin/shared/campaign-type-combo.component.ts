import { Component, ElementRef, EventEmitter, Injector, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'campaign-type-combo',
    template:
    `<ng-select
        name="{{name}}"
        [(ngModel)]="selectedModel"
        (ngModelChange)="selectedModelChange.emit($event)"
        [ngClass]="{'select-error': isValidate}"
        [items]="models"
        bindValue="id"
        [placeholder]="placeholder"
        [multiple]="isMultiple"
        bindLabel="name">
    </ng-select>`
})
export class CampaignTypeComboComponent extends AppComponentBase implements OnInit {

   
    models: any[] = [];
    @Input() placeholder: string = this.l('NotSelect');
    @Input() isMultiple: boolean;
    @Input() name: any;
    @Input() isValidate: false;
    @Input() selectedModel: any;
    @Output() selectedModelChange: EventEmitter<any> = new EventEmitter<any>();

    constructor(
        injector: Injector) {
        super(injector);
    }

    ngOnInit(): void {
        this.models = [
            { id: 0, name: this.l('NewRegister') },
            { id: 1, name: this.l('Upgrade') },
        ];
    }
}
