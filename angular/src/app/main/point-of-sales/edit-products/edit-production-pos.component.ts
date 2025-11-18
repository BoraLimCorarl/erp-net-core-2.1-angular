import { Component, Injector, Input, ViewChild, HostListener, OnInit, AfterContentChecked, ChangeDetectorRef, Output, EventEmitter, ElementRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ItemServiceProxy, EntityDtoOfGuid, GetItemTypeListInput, GetItemListInputFind, PurchaseOrderItemDetailOut, ItemDetailOutput, CreateOrUpdateInvoiceItemInput,  } from '@shared/service-proxies/service-proxies';
import { FilterOption } from '@app/main/shared/filter-saction.component';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';
import { strict } from 'assert';
import { ModalDirective } from 'ngx-bootstrap';
import { NgForm } from '@angular/forms';

@Component({
    selector: 'edit-production-pos',
    templateUrl: './edit-production-pos.component.html',
    styleUrls: ['./edit-production-pos.component.css'],
    animations: [appModuleAnimation()]
})
    
export class EditPopupPointOfSaleComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editItemPurchaseModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    canSeePrint  : boolean = false;
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: CreateOrUpdateInvoiceItemInput;
    sidebar: number;
    posCurrency : string;
    isSaleReturn : boolean = false;
    constructor(injector: Injector) {
        super(injector);
    }

    ngOnInit() {
        this.model = new CreateOrUpdateInvoiceItemInput();
        this.posCurrency =  this.appSession.tenant != null ? this.appSession.tenant.posCurrency.code: null;
    }

    public show(params: CreateOrUpdateInvoiceItemInput, canSeePrice?) {
        this.canSeePrint = canSeePrice;
        this.active = true;
        this.model = params;
        this.modal.show();
    }

    public onShown(): void {
        //@todo for init form
    }

    close(form: NgForm): void {       
        this.active = false;
        this.modal.hide();
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.modalSave.emit(this.model);
            this.close(form);
        }

    }

}



