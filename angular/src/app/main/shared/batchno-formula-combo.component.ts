import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { BatchNoFormulaServiceProxy, GetBatchNoFormulaListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize } from 'rxjs/operators';

@Component({
    selector: 'batchno-formula-combo',
    template: `
        <ng-select [items]="arrayList"
                   [(ngModel)]="selectedFormula"
                    required="{{required}}"
                    [attr.name]="name"
                    [loading]="loading"
                    [clearable]="clearable"
                    bindLabel="label"
                    bindValue="value"
                    [ngClass]="{'select-error': isValidate}"
                    [placeholder]="l('SelectFormula')"
                    (change)="updateSelected($event)">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class BatchNoFormulaComboComponent extends AppComponentBase implements OnInit {

    filter: GetBatchNoFormulaListInput;
    arrayList: Array<any>;
    @Input() required: boolean = false;
    @Input() selectFirst: boolean;
    @Input() selectedFormula: any;
    @Input() name: string;
    @Input() isValidate: boolean = false;
    @Output() selectedFormulaChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() getFormulaObjChange: EventEmitter<any> = new EventEmitter<any>();
    loading: boolean;
    @Input() clearable: boolean = false;
    constructor(
        private _service: BatchNoFormulaServiceProxy,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        this.loading = true;
        this.filter = new GetBatchNoFormulaListInput();
        this._service.find(this.filter).pipe(finalize(() => this.loading = false)).subscribe(result => {
            let arrayList = [];
            result.items.map(item => {
                arrayList.push({
                    label: item.name, 
                    value: item.id,
                    obj: item
                });
            });
            this.arrayList = arrayList;
            if (this.selectFirst && !this.selectedFormula && arrayList.length) {
                this.selectedFormula = arrayList[0].value;
                this.selectedFormulaChange.emit(this.selectedFormula);
            }
        });
    }
    
    updateSelected(option: any): void {
        this.selectedFormulaChange.emit(this.selectedFormula);
        this.getFormulaObjChange.emit(option);
    }
    
}

