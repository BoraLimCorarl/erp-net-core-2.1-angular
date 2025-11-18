import { Component, ElementRef, EventEmitter, Injector, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { PromotionServiceProxy, GetPromotionListInput, GetPackagePromotionListDto } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'promotion-combo',
    template:
    `<ng-select
        name="{{name}}"
        [(ngModel)]="selectedModel"
        (ngModelChange)="selectedModelChange.emit($event)"
        [ngClass]="{'select-error': isValidate}"
        (change)="selectChange($event)"
        [items]="models"
        bindValue="id"
        [disabled]="disabled"
        bindLabel="promotionName">
    </ng-select>`
})
export class PromotionComboComponent extends AppComponentBase implements OnInit {

   
    models: GetPackagePromotionListDto[] = [];

    @Input() disabled: boolean;
    @Input() name: any;
    @Input() promotionType: any | undefined;
    @Input() isValidate: false;
    @Input() selectedModel: any | undefined;
    @Output() selectedModelChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() selectedItemChange: EventEmitter<any> = new EventEmitter<any>();
    filter: GetPromotionListInput = new GetPromotionListInput();

    constructor(
        private _promotionService: PromotionServiceProxy,
        injector: Injector) {
        super(injector);
    }

    ngOnInit(): void {
        this.filter.isActive = true;
        this.filter.promotionType = this.promotionType;
        this._promotionService.find(this.filter).subscribe(result => {
            this.models = result.items;
        });
    }
    selectChange(option: any) {      
        this.selectedItemChange.emit(option);    
    }
}
