import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { AccountTypeServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';


@Component({
    selector: 'sub-account-type-combo',
    template: `
        <ng-select [items]="models"
                   bindLabel="label"
                   [multiple]="isMultiple"
                   bindValue="value"
                   [(ngModel)]="selectedModel"
                   [ngClass]="{'select-error': isValidate}"
                   placeholder="{{l('SelectSubAccountType')}}"
                   (change)="selectedModelChange.emit(selectedModel)">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class SubAccountTypeComboComponent extends AppComponentBase implements OnInit {
    @Input() isMultiple: boolean = false;
    searchable: boolean = true;
    models: Array<any>;
    @Input() selectedModel: any;
    @Input() isValidate: boolean = false;   
    @Output() selectedModelChange: EventEmitter<any> = new EventEmitter<any>();

    _accountType: any;
    @Input()
    get accountType(): any { return this._accountType; }
    set accountType(value: any) { this._accountType = value; if(value) this.getList(); }
    
    constructor(
        private _accountService: AccountTypeServiceProxy,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        //this.getList();
    }

    private getList(): void {
        this._accountService.getSubAccountTypes(this.accountType).subscribe(result => {
            let arrayList = [];
            result.items.map(item => {
                arrayList.push({
                    label: this.l(item.name),
                    value: item.value
                });
            });
            this.models = arrayList;
        });
    }
    
}

