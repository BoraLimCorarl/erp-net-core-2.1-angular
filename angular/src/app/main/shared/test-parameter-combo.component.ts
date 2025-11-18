import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { TestParameterServiceProxy, GetTestParameterListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';


@Component({
    selector: 'test-parameter-combo',
    template: `
        <ng-select [items]="testParameterLists"
                   [appendTo]="appendTo"
                   bindLabel="label"
                   [multiple]="isMultiple"
                   bindValue="value"
                   [(ngModel)]="selectedTestParameter"
                   [ngClass]="{'select-error': isValidate}"
                   placeholder="{{l('SelectTestParameter')}}"
                   (change)="selectedTestParameterChange.emit(selectedTestParameter)">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class TestParameterComboComponent extends AppComponentBase implements OnInit {
    @Input() isMultiple: boolean = false;
    @Input() appendTo: string = undefined;
    searchable: boolean = true;
    testParameterLists: Array<any>;
    filter: GetTestParameterListInput;
    @Input() selectedTestParameter: any;
    @Input() isValidate: boolean = false;
    @Output() selectedTestParameterChange: EventEmitter<any> = new EventEmitter<any>();
    
    constructor(
        private _accountService: TestParameterServiceProxy,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        let self = this;
        self.filter = new GetTestParameterListInput();
        this.selectedTestParameter = this.selectedTestParameter ? this.selectedTestParameter : undefined;
        this.getList();
    }

    private getList(): void {
        this._accountService.find(this.filter).subscribe(result => {
            let arrayList = [];
            result.items.map(item => {
                arrayList.push({
                    label: item.name,
                    value: item.id
                });
            });
            this.testParameterLists = arrayList;
        });
    }
    
}

