import { Component, OnInit, Output, EventEmitter, Injector, ViewEncapsulation } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import { InvoiceTemplateServiceProxy, DefaultTemplateOutput } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'select-invoice-template',
    templateUrl: './select-invoice-template.component.html',
    styleUrls: ['./select-invoice-template.component.css'],
    encapsulation: ViewEncapsulation.None
})
export class SelectInvoiceTemplateComponent extends AppComponentBase implements OnInit {

    itemList: DefaultTemplateOutput[] = [];
    templateTypes: any[];
    selectedTemplateType: any;

    @Output() onUse: EventEmitter<DefaultTemplateOutput> = new EventEmitter<DefaultTemplateOutput>();
    @Output() onView: EventEmitter<DefaultTemplateOutput> = new EventEmitter<DefaultTemplateOutput>();

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: InvoiceTemplateServiceProxy
    ) {
        super(injector);
    }

    ngOnInit() {
        this.getTemplateTypes();
        this.getListsItem();
    }

    close() {
        this.bsModalRef.hide();
    }

    private getTemplateTypes() {
        this.templateTypes = [{ label: this.l('All'), value: -1 }, { label: this.l('Invoice'), value: 0 }, { label: this.l('SaleOrder'), value: 1 }];
    }

    onTemplateTypeChange(event?: any) {
        this.selectedTemplateType = event;
        this.getListsItem();
    }

    getListsItem(): void {
        this.primengTableHelper.showLoadingIndicator();        
        this._service.getDefaultTemplateList("", this.selectedTemplateType == -1 ? undefined : this.selectedTemplateType)
            .subscribe((result) => {
                this.itemList = result.items;

                this.primengTableHelper.totalRecordsCount = result.items.length;
                this.primengTableHelper.hideLoadingIndicator();

            });
    }


    viewTemplate(template: DefaultTemplateOutput) {
        this.onView.emit(template);
        this.close();
    }

    useTemplate(template: DefaultTemplateOutput) {
        this.onUse.emit(template);
        this.close();
    }
}
