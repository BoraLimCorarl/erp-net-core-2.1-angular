import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';

import { CreateJournalTransactionTypeInput, JournalTransactionTypeAppserviceServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BsModalRef } from 'ngx-bootstrap';
import { Guid } from 'guid-typescript';


@Component({
    selector: 'update-jounal-transaction-type',
    templateUrl: './update-jounal-transaction-type-modal.component.html',
})
export class UpdateJounalTransactionTypeModalComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    isSubmitted: boolean = false;
    model: CreateJournalTransactionTypeInput = new CreateJournalTransactionTypeInput();   
    @Input() isIssue: boolean;
    @Input() id: string;
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: JournalTransactionTypeAppserviceServiceProxy) {
        super(injector);
    }

    public ngOnInit() {
        this.initModel();
        this.getDetail();
    }

    initModel() {
        this.model = new CreateJournalTransactionTypeInput();
        this.isSubmitted = false;
        
    }

    getDetail() {
        this.loading = true;
        this._service.getDetail(this.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.model.id = result.id;
                this.model.name = result.name,
                this.model.active = result.active,
               // this.model.inventoryTransactionType = result.inventoryTransactionType == 5 ? 5 : 11,
                this.model.isIssue = result.isIssue,
                this.model.isDefault = result.isDefault       
            });
    }
    private save(form): void {
        this.saving = true;      
        this._service.update(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(this.model);              
                    this.close(form);              
            });
    }

    close(form: NgForm): void {
        this.bsModalRef.hide();
        this.reset(form);
    }

    onSubmit(form: NgForm) {
        this.isSubmitted = true;
        
      
        if (form.valid) {
            this.save(form);
        }
    }
 
    private reset(form: NgForm) {
        this.model = new CreateJournalTransactionTypeInput(); 
        form.reset();
        this.initModel();
    }

}

