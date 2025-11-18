import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { PaymentMethodBaseServiceProxy, CreatePaymentMethodBaseInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';


@Component({
    selector: 'createPaymentMethodBaseModal',
    templateUrl: './create-payment-method-base-modal.component.html',
})
export class CreatePaymentMethodBaseModalComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreatePaymentMethodBaseInput;

    iconList = [
        { label: 'cash', value: 'icon-cash-payment' },
        { label: 'discount', value: 'icon-discount' }
    ];


    constructor(
        injector: Injector,
        private _paymentMethodService: PaymentMethodBaseServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.model = new CreatePaymentMethodBaseInput();
    }
    
    public show() {
        this.active = true;
        this.modal.show();
    }

    public onShown(): void {
      
    }
    private save(form, bool: boolean): void {
        this.saving = true;
        this._paymentMethodService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }

    close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new CreatePaymentMethodBaseInput();
        this.isSubmitted = false;
        this.parentLocation = false;
    }
    
}

