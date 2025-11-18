import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { TransactionTypeAppSeviceServiceProxy, CreateTransactionTypeInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';


@Component({
    selector: 'create-transaction-type-modal',
    templateUrl: './create-transaction-sale-type-modal.component.html',
    styleUrls: ['./transaction-sale-type.component.css']
})
export class CreateTransactionSaletypeModalComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createCustomerTypeModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreateTransactionTypeInput;
   
    constructor(
        injector: Injector,
        private _customertypeService: TransactionTypeAppSeviceServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.model = new CreateTransactionTypeInput();
    }
    
    public show() {
        this.active = true;
        this.modal.show();
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;       
        this._customertypeService.create(this.model)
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

    private close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }

    private onSubmit(form: NgForm, bool: boolean) {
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

