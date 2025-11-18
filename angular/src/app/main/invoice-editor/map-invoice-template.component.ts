import { Component, OnInit, Output, EventEmitter, Injector, ViewEncapsulation } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { LazyLoadEvent } from 'primeng/api';
import { InvoiceTemplateServiceProxy, DefaultTemplateOutput, InvoiceTemplateDto, InvoiceTemplateMapDto } from '@shared/service-proxies/service-proxies';
import { finalize } from '../../../../node_modules/rxjs/operators';

@Component({
    selector: 'map-invoice-template',
    templateUrl: './map-invoice-template.component.html',
    styleUrls: ['./map-invoice-template.component.css'],
    encapsulation: ViewEncapsulation.None
})
export class MapInvoiceTemplateComponent extends AppComponentBase implements OnInit {

    selectedTemplate: InvoiceTemplateDto;
    model: InvoiceTemplateMapDto;

    @Output() onSave: EventEmitter<InvoiceTemplateMapDto> = new EventEmitter<InvoiceTemplateMapDto>();

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: InvoiceTemplateServiceProxy
    ) {
        super(injector);
    }

    ngOnInit() {

    }

    close() {
        this.bsModalRef.hide();
    }

    save() {
        if (this.selectedTemplate == null || this.selectedTemplate.id === undefined) {
            this.message.error(this.l("PleaseSelect", this.l("Template")));
            return;
        }

        this.model.templateId = this.selectedTemplate.id; this.model.templateType

        this.primengTableHelper.isLoading = true;
        this._service.mapTemplate(this.model)
            .pipe(finalize(() => { this.primengTableHelper.isLoading = false; }))
            .subscribe(result => {
                this.notify.success(this.l("SavedSuccessfully"));                
                this.onSave.emit(this.model);
                this.close();
            });

    }
}
