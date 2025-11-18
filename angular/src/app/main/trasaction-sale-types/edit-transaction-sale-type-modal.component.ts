import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { TransactionTypeAppSeviceServiceProxy, CreateTransactionTypeInput, UpdateTransactionTypeInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'edit-transaction-sale-type-modal',
    templateUrl: './edit-transaction-sale-type-modal.component.html',
    styleUrls: ['./transaction-sale-type.component.css']
})
export class EditTransactionSaleTypeModalComponent extends AppComponentBase implements OnInit{


    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editCustomerTypeModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    id: number;
    phoneNumberError: boolean = true;   
    isSubmitted: boolean = false;
    model: CreateTransactionTypeInput;
    modelEdit: UpdateTransactionTypeInput;
    constructor(
        injector: Injector,
        private _customerTypeService: TransactionTypeAppSeviceServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.modelEdit = new UpdateTransactionTypeInput();
        this.model = new CreateTransactionTypeInput();
    }

    public show(params: any) {
        this.active = true;
        this.id = params.id;
        this.model.transactionTypeName = params.transactionTypeName;    
        this.model.isPOS = params.isPOS;   
        this.modal.show();
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;

        this.modelEdit.transactionTypeName = this.model.transactionTypeName;
        this.modelEdit.isPOS = this.model.isPOS;
        this.modelEdit.id = this.id;
        this._customerTypeService.update(this.modelEdit)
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
        this.model = new CreateTransactionTypeInput();
        this.isSubmitted = false;
        this.parentLocation = false;
    }

}
