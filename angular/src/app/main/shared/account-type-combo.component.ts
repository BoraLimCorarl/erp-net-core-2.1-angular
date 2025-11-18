import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { AccountTypeServiceProxy, GetAccountTypeListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';


@Component({
    selector: 'account-type-combo',
    template: `
        <ng-select [items]="accountTypeLists"
                   bindLabel="label"
                   [multiple]="isMultiple"
                   bindValue="value"
                   [(ngModel)]="selectedAccountType"
                   [ngClass]="{'select-error': isValidate}"
                   placeholder="{{l('SelectAccountType')}}"
                   (change)="selectedAccountTypeChange.emit(selectedAccountType)">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class AccountTypeComboComponent extends AppComponentBase implements OnInit {
    @Input() isMultiple: boolean = false;
    searchable: boolean = true;
    accountTypeLists: Array<any>;
    filter: GetAccountTypeListInput;
    @Input() selectedAccountType: any;
    @Input() isValidate: boolean = false;
    @Output() selectedAccountTypeChange: EventEmitter<any> = new EventEmitter<any>();
    
    constructor(
        private _accountService: AccountTypeServiceProxy,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        let self = this;
        self.filter = new GetAccountTypeListInput();
        this.selectedAccountType = this.selectedAccountType ? this.selectedAccountType : undefined;
        this.getList();
    }

    private getList(): void {
        this._accountService.find(this.filter).subscribe(result => {
            let arrayList = [];
            result.items.map(item => {
                arrayList.push({
                    label: item.accountTypeName,
                    value: item.id.toString()
                });
            });
            this.accountTypeLists = arrayList;
        });
    }
    
}

