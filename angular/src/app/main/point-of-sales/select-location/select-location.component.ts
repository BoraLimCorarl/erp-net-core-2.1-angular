import { Component, Injector, Input, ViewChild, HostListener, OnInit, AfterContentChecked, ChangeDetectorRef, Output, EventEmitter, ElementRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ItemServiceProxy, EntityDtoOfGuid, GetItemTypeListInput, GetItemListInputFind, PurchaseOrderItemDetailOut, ItemDetailOutput, CreateOrUpdateInvoiceItemInput, CustomerSummaryDetailOutput, LocationDto, CreateLocationInput, } from '@shared/service-proxies/service-proxies';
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
import { createLoweredSymbol } from '@angular/compiler';

@Component({
    selector: 'select-location',
    templateUrl: './select-location.component.html',
    animations: [appModuleAnimation()]
})

export class SelectLocationComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('selectLocationModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    canSeePrint: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    sidebar: number;
    posCurrency: string;
  
    locationId: string;
    locations :Array<LocationDto>;
    model : LocationDto;
    constructor(injector: Injector) {
        super(injector);
    }

    ngOnInit() {
    // this.locations = [];
     this.model = new LocationDto();
    
    }

    public show(locationId :number) {
        this.locations = this.appSession.tenant.userLocations;
        this.active = true;
       // this.locationId = String(locationId);
       
        this.modal.show();
    }

    public onShown(): void {
        //@todo for init form
    }

    close(form: NgForm): void {
        this.model.id = null;
        this.locationId = null;
        this.active = false;
        this.reset(form);
        this.modal.hide();
    }
    private reset(form: NgForm) {
        form.reset();
        this.locations = [];
        this.isSubmitted = false;
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        this.model.id = Number(this.locationId);
        if (form.valid  && this.locationId != null) {
            this.modalSave.emit(this.model);
            this.close(form);
        }

    }
    getCustomerObjChange(params: any) {
        if (!params) { return };
        this.model.locationName = params.locationName;
        this.locationId = params.id;
       
    }

}

