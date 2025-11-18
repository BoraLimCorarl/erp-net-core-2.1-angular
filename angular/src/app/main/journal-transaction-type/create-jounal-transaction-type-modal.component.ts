import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';

import { CreateJournalTransactionTypeInput, JournalTransactionTypeAppserviceServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BsModalRef } from 'ngx-bootstrap';


@Component({
    selector: 'create-jounal-transaction-type',
    templateUrl: './create-jounal-transaction-type-modal.component.html',
})
export class CreateJounalTransactionTypeModalComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    isSubmitted: boolean = false;
    model: CreateJournalTransactionTypeInput = new CreateJournalTransactionTypeInput();
    @Input() isIssue: boolean;
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: JournalTransactionTypeAppserviceServiceProxy) {
        super(injector);
    }

    public ngOnInit() {
        this.initModel();
    }

    initModel() {
        this.model = new CreateJournalTransactionTypeInput();
        this.isSubmitted = false;
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.isDefault = false;
        this.model.isIssue = this.isIssue;
        this.model.inventoryTransactionType = this.isIssue ? 11 : 5;
        this._service.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(this.model);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }

    close(form: NgForm): void {
        this.bsModalRef.hide();
        this.reset(form);
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        
      
        if (form.valid) {
            this.save(form, bool);
        }
    }
 
    private reset(form: NgForm) {
        this.model = new CreateJournalTransactionTypeInput();  
       
        form.reset();
        this.initModel();
    }

}

