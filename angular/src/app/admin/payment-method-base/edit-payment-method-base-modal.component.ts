import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { PaymentMethodBaseServiceProxy, CreatePaymentMethodBaseInput, PaymentMethodBaseDetailOutput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'editPaymentMethodBaseModal',
    templateUrl: './edit-payment-method-base-modal.component.html',
})
export class EditPaymentMethodBaseModalComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('updateModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    id: number;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    modelEdit: CreatePaymentMethodBaseInput;
    model: PaymentMethodBaseDetailOutput;
    accountobj: any;
    iconList: any[] = [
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
        this.modelEdit = new CreatePaymentMethodBaseInput();
        this.model = new PaymentMethodBaseDetailOutput();
    }

    public show(params: PaymentMethodBaseDetailOutput) {
        this.active = true;
        this.model = params;
        this.modal.show();
    }

   
    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.id = this.model.id;
        this.modelEdit.name = this.model.name;
        this.modelEdit.icon = this.model.icon;
        this.modelEdit.isDefault = this.model.isDefault;
        this._paymentMethodService.update(this.modelEdit)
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
        this.modelEdit = new CreatePaymentMethodBaseInput();
        this.isSubmitted = false;
    }

}
