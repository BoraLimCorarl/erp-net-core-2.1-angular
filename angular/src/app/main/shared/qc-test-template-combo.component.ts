import { Component, EventEmitter, Injector, Input, OnInit, Output, ViewEncapsulation } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { GetQCTestTemplateListInput, QCTestTemplateServiceProxy } from '@shared/service-proxies/service-proxies';


@Component({
    selector: 'qc-test-template-combo',
    template: `
        <ng-select [items]="qcTestTemplateLists"
                   bindLabel="label"
                   [multiple]="isMultiple"
                   bindValue="value"
                   [(ngModel)]="selectedQCTestTemplate"
                   [ngClass]="{'select-error': isValidate}"
                   placeholder="{{l('SelectQCTestTemplate')}}"
                   (change)="selectedQCTestTemplateChange.emit(selectedQCTestTemplate)">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class QCTestTemplateComboComponent extends AppComponentBase implements OnInit {
    @Input() isMultiple: boolean = false;
    searchable: boolean = true;
    qcTestTemplateLists: Array<any>;
    filter: GetQCTestTemplateListInput;
    @Input() selectedQCTestTemplate: any;
    @Input() isValidate: boolean = false;
    @Output() selectedQCTestTemplateChange: EventEmitter<any> = new EventEmitter<any>();
    
    constructor(
        private _accountService: QCTestTemplateServiceProxy,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        let self = this;
        self.filter = new GetQCTestTemplateListInput();
        this.selectedQCTestTemplate = this.selectedQCTestTemplate ? this.selectedQCTestTemplate : undefined;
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
            this.qcTestTemplateLists = arrayList;
        });
    }
    
}

