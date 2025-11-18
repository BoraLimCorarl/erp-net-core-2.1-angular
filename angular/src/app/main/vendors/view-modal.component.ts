import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { VendorServiceProxy, VendorDetailOutput, CAddress as Address } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import {  NgForm } from '@angular/forms';
import { CustomValidators } from 'ng2-validation';
import { Title } from '@angular/platform-browser';
@Component({
    selector: 'view-vendor-modal',
    templateUrl: './view-modal.component.html',
    styleUrls: ['./vendors.component.css'],
})
export class ViewVendorModalComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('viewVendorModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    
    active: boolean = false;
    saving: boolean = false;
    loading: boolean;
    isSubmitted: boolean = false;
    model: VendorDetailOutput;
    activeTap = 1;
    constructor(
        injector: Injector,
        private _vendorService: VendorServiceProxy, private titleService: Title
    ) {
        super(injector);
        this.titleService.setTitle(this.l("Vendors") + this.corarlApp);
    }

    public ngOnInit() {
        this.model = new VendorDetailOutput();
       
        this.model.contactPersons = [];
        this.model.billingAddress = new Address();// need to initialize it from class address other wise it will error frontend
        this.model.shippingAddress = new Address();// need to initialize it from class address other wise it will error frontend
    }
    
    public show(id: string) {
        this.active = true;
        this.modal.show();
        this.loading = true;
        this._vendorService.getDetail(id).subscribe((result) => {
            this.model = result;
            this.loading = false;
        });
    }
    
    public onShown(): void {
        //@todo
    }
    
    private close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }

    private reset(form: NgForm) {
        form.reset();
    }
    
}

