import { Component, Injector, Input, ViewChild, HostListener, OnInit, AfterContentChecked, ChangeDetectorRef, Output, EventEmitter, ElementRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ItemServiceProxy, EntityDtoOfGuid, GetItemTypeListInput, GetItemListInputFind, PurchaseOrderItemDetailOut, ItemDetailOutput, CreateOrUpdateInvoiceItemInput, CustomerSummaryDetailOutput, } from '@shared/service-proxies/service-proxies';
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
import { CustomerComboComponent } from '../../shared/customer-combo.component';

@Component({
    selector: 'select-customer',
    templateUrl: './select-customer.component.html',
    styleUrls: ['./select-customer.component.css'],
    animations: [appModuleAnimation()]
})

export class SelectCustomerComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('selectCustomerModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    canSeePrint: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    sidebar: number;
    posCurrency: string;
    customerObj: CustomerSummaryDetailOutput;
    customerId: number;

    @ViewChild('selectCustomer') selectCustomerCombo: CustomerComboComponent;
    constructor(injector: Injector) {
        super(injector);
    }

    ngOnInit() {
        this.customerObj = new CustomerSummaryDetailOutput();
    }

    public show() {
        this.active = true;        
        this.modal.show();
    }

    public onShown(): void {
        //@todo for init form
    }

    close(form: NgForm): void {
        this.customerId = null;
        this.active = false;
        this.modal.hide();
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid && this.customerObj != null && this.customerObj.id != null && this.customerObj.accountId != null) {
            this.modalSave.emit(this.customerObj);
            this.close(form);
        }

    }
    getCustomerObjChange(params: any) {
        if (!params) { return };
        this.customerId = params.obj.id;
        this.customerObj.id = String(this.customerId);
        this.customerObj.accountId = params.obj.accountId;
        this.customerObj.customerName = params.obj.customerName;
        this.customerObj.customerCode = params.obj.customerCode;
        this.customerObj.isWalkIn = params.obj.isWalkIn;
        this.customerObj.customerTypeId = params.obj.customerTypeId;
    }

    onLocationChange(locationId) {
        this.selectCustomerCombo.locations = locationId ? [locationId] : [];
        this.selectCustomerCombo.changed("");
    }
}

