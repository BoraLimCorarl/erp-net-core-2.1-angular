import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { CustomerServiceProxy, CustomerDetailOutput, CAddress as Address } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { CustomValidators } from 'ng2-validation';
import { Title } from '@angular/platform-browser';
@Component({    
  selector: 'view-customer-modal',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.css']
})
export class DetailComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('viewCustomerModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    activeTap = 1;
    active: boolean = false;
    saving: boolean = false;
    loading: boolean;
    isSubmitted: boolean = false;
    model: CustomerDetailOutput;

    constructor(
        injector: Injector,
        private _customerService: CustomerServiceProxy, private titleService: Title
    ) {
        super(injector);
        this.titleService.setTitle(this.l("Customers") + this.corarlApp);
    }

    ngOnInit() {
        this.model = new CustomerDetailOutput();
        this.model.customerContactPersons = [];
        this.model.billingAddress = new Address();// need to initialize it from class address other wise it will error frontend
        this.model.shippingAddress = new Address();// need to initialize it from class address other wise it will error frontend
    }

    public show(id: string) {
        this.active = true;
        this.modal.show();
        this.loading = true;
        this._customerService.getDetail(id).subscribe((result) => {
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
